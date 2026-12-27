---
name: verify-page
description: Применяй для приёмки страницы WordPress, проверки Blade, навигации Swup, SEO и установочного ZIP темы.
argument-hint: "[URL или ID страницы, например sp-post]"
triggers:
  - user
  - model
allowed-tools:
  - read
  - edit
  - grep
  - glob
  - exec
---

# Приёмка страницы темы

Проверяй реальный URL на отдельном WordPress, не порт Vite. Определи страницу
по запросу или изменённым шаблонам. Примени `/html-methodology`,
`/scss-methodology`, при наличии поведения — `/javascript-methodology`.

## Проверка исходников

- PHP-шаблон передаёт `pageId` в `View::render()`. Представление из
  `src/views/pages/` расширяет `app`, пути `@include` существуют. Каркас,
  хуки и `main` не дублируются. Проверь ID секций и комментарии после `</div>`.
- Текст и атрибуты экранированы, у CMS-контента есть `data-editor`.
  Необязательные поля не создают пустой разметки, есть проверка доступности SCF.
- Используются семантические ссылки и кнопки с доступными именами. Проверь
  `alt`, размеры, спрайт `package.svg` и URL файлов на вложенных страницах.
- SCSS подключён в агрегаторе, локальные правила под ID секции, классы
  совпадают. Проверь токены, `mq()`, `minmax(0, 1fr)`, `gap`, `aspect-ratio`.
- Контроллер проверяет корень при `update(root)`, освобождает обработчики
  и наблюдатели, не монтируется дважды. Контракты — в `DOCS.MD`.

## Линтеры и сборка

Из корня темы в PowerShell запускай соответствующие проверки. В режиме
ревью без правок используй `yarn lint:style` и `yarn lint` без автоисправления.

```powershell
npx stylelint "src/scss/**/*.scss" --fix
npx eslint "src/js/**/*.js" --fix
yarn lint
yarn lint:style
composer validate --strict
Get-ChildItem -Path .\*.php, .\src\php\*.php, .\node_scripts\*.php |
  ForEach-Object {
    php -l $_.FullName
    if ($LASTEXITCODE) { throw $_.FullName }
  }
yarn build
```

Проверь `public/assets/manifest.json`: у `src/js/app.js` есть `file` и `css`.
Синтаксис Blade проверяй реальным рендером, а не только `php -l`.

## Браузер и SEO

1. Укажи `WP_URL` и доступные маршруты `WP_TEST_*` по `docs/testing.md`.
   Останови Vite, используй готовые ассеты. Запусти `yarn test:wp` в Chrome.
2. Без JS проверь главную в обоих режимах, страницу, архив, запись, поиск,
   пустую выдачу и HTTP 404. На тестовом сайте `noindex` допустим.
   С Yoast проверь, что canonical, крошки и `BreadcrumbList` не дублируются.
   Без Yoast и SCF не должно быть ошибок или пустых заглушек.
3. Как гость сравни прямой вход с переходом Swup: главная → запись →
   назад и вперёд. Сверь `head`, JSON-LD, классы `body` и фокус.
   Панель администратора и предпросмотр намеренно отключают Swup.
4. На 375 и 1440 px проверь ширину, переносы, консоль, сеть, клавиатуру,
   меню, модалки, lazy loading и интерактив страницы. Повтори переходы:
   нет лишних обработчиков и Vue-экземпляров. Проверь reduced motion.

## Поставка и результат

Для поставки запусти `yarn build:wp` и `yarn test:package`. В `dist/<slug>.zip`
должен быть один каталог `<slug>/` с шаблонами, `style.css`, `vendor/autoload.php`
и сборкой. Исключи `.env`, `hot`, примеры, исходники JS/SCSS, тесты, кеш и БД.
Проверь установку на отдельном WordPress без Junction.

Укажи успешные проверки, ошибки с местом и непроверенные сценарии отдельно.
Не меняй клиентский сайт или плагины ради проверки.
