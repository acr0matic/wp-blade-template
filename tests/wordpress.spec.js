import { existsSync } from 'node:fs';
import { expect, test } from '@playwright/test';

if (existsSync('.env')) process.loadEnvFile();
if (!process.env.WP_URL) throw new Error('Укажите WP_URL отдельного тестового сайта WordPress.');

const baseURL = process.env.WP_URL.replace(/\/?$/, '/');
const query = 'wp-test-74209 & пример';
const searchPath = `?s=${encodeURIComponent(query)}`;

test.use({ baseURL, channel: 'chrome' });

async function expectDocument(page) {
  const main = page.getByRole('main');
  await expect(main).toHaveCount(1);
  await expect(main.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.locator('head title')).toHaveCount(1);
  await expect(page).not.toHaveTitle('');
  expect(await page.locator('link[rel=canonical]').count()).toBeLessThanOrEqual(1);
  expect(await page.locator('.g-breadcrumbs').count()).toBeLessThanOrEqual(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
}

test.describe('Серверный HTML', () => {
  test.use({ javaScriptEnabled: false });

  test('главная и вложенные страницы доступны без JavaScript', async ({ page }) => {
    const routes = [
      ['./', 'cp-home'],
      [process.env.WP_TEST_PAGE, 'cp-page'],
      [process.env.WP_TEST_POST, 'sp-post'],
      [process.env.WP_TEST_ARCHIVE, 'ap-post'],
    ];
    for (const [path, pageId] of routes) {
      if (!path) continue;
      await test.step(path, async () => {
        const response = await page.goto(path);
        expect(response.status()).toBe(200);
        await expectDocument(page);
        await expect(page.getByRole('main')).toHaveId(pageId);
        await expect(page.locator('header .header__skip')).toHaveAttribute('href', `#${pageId}`);
        await expect(page.locator('body')).toHaveCSS('display', 'flex');
      });
    }
  });

  test('неизвестная запись отдаёт HTTP 404 и предлагает поиск', async ({ page }) => {
    const response = await page.goto('?p=2147483647');
    expect(response.status()).toBe(404);
    await expectDocument(page);
    await expect(page.getByRole('main').getByRole('searchbox')).toBeVisible();
    await page.getByRole('main').getByRole('link').click();
    await expect(page.getByRole('main')).toHaveId('cp-home');
  });

  test('без запроса поиск показывает форму, а не все записи сайта', async ({ page }) => {
    const response = await page.goto('?s=');
    expect(response.status()).toBe(200);
    const main = page.getByRole('main');
    const form = main.getByRole('search');
    await expect(form.getByRole('searchbox')).toHaveValue('');
    await expect(main.getByRole('article')).toHaveCount(0);
    await expect(main.getByRole('heading', { level: 1 })).not.toHaveText(/:\s*$/);

    if (process.env.WP_TEST_SEARCH) {
      await form.getByRole('searchbox').fill(process.env.WP_TEST_SEARCH);
      await form.getByRole('button').click();
      await expect(main.getByRole('article').first().getByRole('link')).toBeVisible();
    }
  });

  test('при пустой выдаче можно уточнить запрос без JavaScript', async ({ page }) => {
    const response = await page.goto(searchPath);
    expect(response.status()).toBe(200);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toContainText(query);
    const form = main.getByRole('search');
    const field = form.getByRole('searchbox');
    await expect(field).toHaveValue(query);
    await field.fill('другой запрос');
    await form.getByRole('button').click();
    await expect(main.getByRole('heading', { level: 1 })).toContainText('другой запрос');
  });
});

for (const width of [375, 1440]) {
  test(`Swup: главная, назад и вперёд на ширине ${width}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width, height: 850 });
    await page.goto(searchPath);
    const main = page.getByRole('main');
    await expect(main).toHaveId('mp-search');
    await expectDocument(page);
    const title = await page.title();
    const app = await page.evaluateHandle(() => window.App);
    expect(await app.evaluate(instance => Boolean(instance?.get('navigation')))).toBe(true);
    await page.locator('#header [rel~="home"]').click();
    await expect(main).toHaveId('cp-home');
    await expect(main).toBeFocused();
    await expect(page).not.toHaveTitle(title);
    await expectDocument(page);
    await page.goBack();
    await expect(main).toHaveId('mp-search');
    await expect(main.getByRole('searchbox')).toHaveValue(query);
    await expect(page).toHaveTitle(title);
    await page.goForward();
    await expect(main).toHaveId('cp-home');
    await expect(main).toBeFocused();
    expect(await app.evaluate(instance => instance === window.App)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('клавиатура: пропуск шапки и закрытие назначенного меню на телефоне', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 810 });
  await page.goto('./');
  const skip = page.locator('#header .header__skip');
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();

  const menu = page.locator('#header-menu');
  const toggle = page.locator('[data-menu-toggle]');
  if (await menu.count() === 0) {
    await expect(toggle).toHaveCount(0);
    return;
  }
  await expect(menu).toBeHidden();
  await toggle.press('Enter');
  await expect(menu).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(toggle).toBeFocused();
  await page.setViewportSize({ width: 1440, height: 850 });
  await expect(menu).toBeVisible();
  await expect(toggle).toBeHidden();
});

test('повторная обработка фрагмента не ломает раскрытие и нативные поля', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('main').evaluate(main => {
    main.insertAdjacentHTML('beforeend', `
      <select aria-label="Обычное поле"><option>Первый</option><option>Второй</option></select>
      <details class="c-accordion">
        <summary class="c-accordion__header">Подробности</summary>
        <div class="c-accordion__body"><p>Текст ответа</p></div>
      </details>`);
    window.App.update(main);
    window.App.update(main);
    window.App.accordion.open(main.lastElementChild);
  });
  const text = page.getByText('Текст ответа', { exact: true });
  await expect(text).toBeVisible();
  await page.getByText('Подробности', { exact: true }).click();
  await expect(text).toBeHidden();
  await page.getByRole('combobox', { name: 'Обычное поле' }).selectOption({ label: 'Второй' });
});

test('Tab пропускает ссылку в закрывающемся аккордеоне', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('main').evaluate(main => {
    main.insertAdjacentHTML('beforeend', `
      <details class="c-accordion" open>
        <summary class="c-accordion__header">Раздел со ссылкой</summary>
        <div class="c-accordion__body"><a href="#header">Перейти к шапке</a></div>
      </details>
      <button type="button">Следующий раздел</button>`);
    window.App.update(main);
  });
  const summary = page.getByText('Раздел со ссылкой', { exact: true });
  await summary.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Следующий раздел' })).toBeFocused();
  await summary.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Перейти к шапке' })).toBeFocused();
});

test('фокус переходит внутрь модалки при открытии и возвращается по Escape', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('main').evaluate(main => {
    main.insertAdjacentHTML('beforeend', `
      <button type="button" data-modal-open="test">Открыть диалог</button>
      <div class="modal" data-modal="test" role="dialog" aria-label="Проверка фокуса" aria-hidden="true" inert>
        <div class="modal__overlay">
          <div class="modal__container">
            <button type="button" data-modal-close>Закрыть</button>
            <input type="text" aria-label="Строка">
          </div>
        </div>
      </div>`);
  });
  const trigger = page.getByRole('button', { name: 'Открыть диалог' });
  const dialog = page.getByRole('dialog', { name: 'Проверка фокуса' });
  await trigger.click();
  await expect(dialog.getByRole('button')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('textbox')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});
