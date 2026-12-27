---
name: javascript-methodology
description: Применяй для JavaScript, Vue, Swup, жизненного цикла компонентов, GSAP, lazy loading и API window.App в теме WordPress.
argument-hint: "[файл или область]"
triggers:
  - user
  - model
---

# JavaScript-методология проекта

Применяй правила к JS и Vue в `src/js/`. Для публичных контрактов сверяйся
с `DOCS.MD`, для проверки страницы — с `/verify-page`.

## Размещение модулей

- `src/js/app.js` — вход Vite: стили библиотек, SCSS и `global/init`.
- `global/navigation.js` — переходы Swup и `@swup/head-plugin`.
- `component/ui|input|form` — контроллеры интерфейса, полей и форм.
- `component/vue.js` — загрузка `component/vue/*.vue` по `data-vue`.
- `layout/page/{page-id}.js` — поведение конкретной страницы.
- `layout/section/`, `layout/block/`, `layout/modal/` — поведение сущности.
- `utils/` — небольшие утилиты без собственной разметки.
- `animation/` и зависимость `gsap` добавляй при первом использовании.

## Lifecycle и регистрация

Переиспользуемые компоненты реализуют единый lifecycle:

- `init()` — первичная инициализация;
- `update(root)` — очистка удалённых узлов и обработка новой разметки;
- `destroy()` — снятие listeners, observers и очистка состояния.

Регистрируй экземпляр один раз через `app.register()` в `src/js/global/init.js`.
Экспортируй классы по умолчанию, описывай методы в JSDoc по-русски.
Не путай внутренний реестр с публичным фасадом `window.App`.

## Повторный вход на страницу

`DOMContentLoaded` наступает один раз. При переходах Swup меняет `#header`,
`main.page__body` и `#footer`, после чего вызывает обновление реестра.
Ищи корень в `update()`, не на уровне модуля. Пример метода контроллера:

```js
update(root = document) {
  if (this.page && !this.page.isConnected) this.destroy();
  const page = document.querySelector('#sp-post');
  if (!page || !(root.contains(page) || page.contains(root))) return;
  this.page = page;
  this.bindControls(page);
}
```

Ограничь поиск контролов страницей или секцией. При повторном `bindControls`
не дублируй обработчики. После `destroy()` экземпляр должен уметь снова
подключиться к новой разметке, в том числе при возврате назад.

## Vue и Swup

- Для локального интерактива достаточно `data-vue="step-counter"` и
  `src/js/component/vue/step-counter.vue`. Остальные `data-*` передаются
  как строки. Соглашения по props и обновлению — в `DOCS.MD`.
- Не заменяй заголовки, ссылки и редактируемый текст клиентским рендером.
  Содержимое страницы приходит из Blade. Новые точки Vue не требуют ручного
  `createApp` в шаблоне или второго реестра.
- До замены контейнеров снимаются их Vue-приложения. В `onUnmounted` освободи
  ресурсы компонента. Не привязывай отложенный импорт к удалённому узлу.
- Классы `body` и метаданные принадлежат текущему документу.
  Не кешируй их в хранилищах браузера. Для полной загрузки ставь
  `data-no-swup`, не подменяй ссылку обработчиком `click`.
- В предпросмотре и при видимой панели администратора Swup отключён.
  Для отключения на всём сайте есть фильтр `wp_blade_swup_enabled`.

## DOM-контракты и очистка

- Поведение привязывай к `data-*`, состояния отражай классами `is-*`.
- Используй существующие публичные контракты `window.App`, если они подходят.
- Обработчики и наблюдатели снимай в `destroy()`. Для группы обработчиков
  предпочитай `AbortController` с новым `signal` при повторной привязке.
- После AJAX-вставки вызывай `window.App.update(root)` или событие `app:update`.
  У `vanilla-lazyload` свой API: он принимает список элементов, не корень.
- Не перехватывай все формы и поля WordPress. У масок есть `.form-custom`,
  у улучшенного выбора — `select[data-select]`, у ограничения числа —
  `input[type="number"][data-number]`.
- Не оставляй отладочные `console.log`. Сохраняй публичный API.

## Шапка

`Header` в `src/js/layout/header.js` пишет высоту `#header` в
`--header-height` на `:root` при запуске, `resize` и обновлении.
Отступы под фиксированной шапкой бери из этой переменной.

## Анимации

Устанавливай GSAP через `yarn add gsap` при первом сценарии.

- Обрабатывай `data-animation="тип"` через `querySelectorAll` и `for...of`.
- Для ScrollTrigger сохраняй `toggleActions: 'play none none reverse'`
  и `ease: 'power2.out'`, если дизайн не требует другого.
- `data-animation="text-reveal"` ставь на блочную обёртку текста. Для ссылки
  с иконкой анимируй `.section__action`, а не саму ссылку.
- У `data-editor` разделяй прямых потомков, не ставь атрибут на внутренний `p`.
- Учитывай `prefers-reduced-motion` для новых анимационных сценариев.

## Lazy loading

Используй один из двух контрактов и не смешивай их:

- `.lazy` + `.lazy__item` + `data-src` — изображения с прелоадером;
- `.lazy-simple` — простые фоновые элементы без прелоадера.

Для большого hero-фона допустим `.lazy__item--blur`. Для карточек
и контентных изображений этот модификатор не используй.

## Проверка

После изменений запускай:

```powershell
npx eslint "src/js/**/*.js" --fix
yarn lint
yarn build
```

Проверь прямой вход, переход с другой страницы и возврат назад. Для WordPress
используй `yarn test:wp` по инструкции в `README.md`.

## Чек-лист

- [ ] Файл лежит в каталоге, соответствующем сущности.
- [ ] Есть guard для page-модуля и scoped-поиск DOM.
- [ ] Компонент имеет нужные `init`/`update`/`destroy` и зарегистрирован.
- [ ] Поведение использует `data-*`, состояния — `is-*`.
- [ ] Listeners/observers очищаются, публичный API не сломан.
- [ ] GSAP, lazy loading и reduced motion соответствуют проектным контрактам.
- [ ] ESLint запущен с `--fix`.
