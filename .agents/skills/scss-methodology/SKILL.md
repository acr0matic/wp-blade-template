---
name: scss-methodology
description: Применяй для SCSS темы WordPress, БЭМ, токенов, адаптива, Grid/Flex и стилей библиотек.
argument-hint: "[файл или область]"
triggers:
  - user
  - model
---

# SCSS-методология проекта

Применяй правила к `src/scss/**/*.scss`. Для создания страницы используй
`/new-page`, для проверки — `/verify-page`.

## Перед изменением

1. Прочитай две ближайшие реализации, их Blade-разметку,
   `src/scss/settings/_vars.scss`, `src/scss/main.scss` и нужный агрегатор.
2. Выбери уровень: каркас, общий фрагмент, компонент или секция страницы.
3. Расширяй существующий компонент модификатором, если он подходит.

## Подключение

Точка входа Vite `src/js/app.js` импортирует `src/scss/main.scss`.
Сохраняй порядок `@import` и глобальный доступ к переменным и миксинам.

- Стили страницы — `layout/pages/{type}/{slug}/_{section}.scss`, тип и слаг
  как в `src/views/pages/`. Подключай в `layout/pages/{type}/_main.scss`.
- Общие стили — `layout/components/_main.scss` и `layout/partials/_main.scss`.
  Глобальный каркас подключается из `src/scss/main.scss`.
- В `url()` для статических ассетов темы используй алиас Vite `@assets`.

## Область видимости и BEM

- Page-стили размещай под ID секции: `#cp-home-hero { .hero { ... } }`.
- `&__element` пиши внутри блока, `&-suffix` используй для составных имён.
- Вложенность — до двух уровней. Не используй `.block__body__title`.
- `g-*` — каркас, `b-*` — общий блок, `c-*` — интерактив, `m-*` — микроэлемент.
- Карточки — `card-{type}`, элементы сохраняют префикс: `.card-news__title`.
- Базовые атомы (`.button`, `.input`, `.link`, `.icon`, `.image`, `.container`,
  `.section`) остаются без префикса.
- Для состояний JS используй `is-*`, поведение привязывай к `data-*`.
- Общие роли — `.section__header`, `.section__title`, `.section__text`,
  `.section__action`. Не дублируй их локальными классами.
- Типовой фон и ритм секции оформляй `.section--bg` и `.section--white`.

## Переменные и токены

- Акцент — `var(--color-accent)` на `:root`, база — `$link-color`.
  Проверь контраст текста и кнопок после замены акцента. Для текста второго
  плана, границ и подложек есть `--color-muted`, `--color-line`, `--color-surface`.
- Постоянные цвета задавай через `$palette-*`, `$color-text__*`,
  `$link-color` и `$link-hover-color`. Для длительности бери `$transition-time`.
- Типографика: `--font-title-large|medium|small`,
  `--font-text-large|big|regular|small`, `--line-height-large|medium|small`,
  `$font-default` из `settings/_fonts.scss` и `$weight-*`.
- Для анимации указывай конкретные свойства, `$transition-time` и
  `var(--ease-out)`. Проверь повторный ввод и `prefers-reduced-motion`.
- Значения отступов бери из макета: общей шкалы в проекте нет.
- Не дублируй `$container-max-widths`, `$container-wide-width` и
  `$container-padding` из `settings/_container.scss`.
- Слои: `$z-index-header`, `$z-index-overlay`, `$z-index-menu`,
  `$z-index-modal` из `abstracts/variables/_z-index.scss`.
- Высоту секции формируют контент и `padding`, не `height` и не `min-height`.
  Исключение — `min-height: 2lh` для выравнивания заголовков карточек.
- В новых стилях не используй `letter-spacing` и `clamp()`.

## Адаптив и layout

- Responsive-правила описывай через `@include mq(...)`.
- Медиазапрос ставь первым внутри селектора, перед базовыми свойствами:

```scss
.card {
  @include mq($until: tablet) {
    flex-direction: column;
  }

  display: flex;
}
```

- Не объединяй независимые селекторы в общий `@include mq`.
- Для карточечных Grid-треков используй `minmax(0, 1fr)`.
- Для пропорций изображений используй `aspect-ratio`, а не фиксированную высоту.
- Для интервалов между соседями используй `gap` на родителе Grid/Flex.
- Округляй размеры до чистых значений и сохраняй существующую шкалу проекта.

## Вендорные стили

- CSS библиотек подключай централизованно в `src/js/app.js`.
- Не дублируй классы библиотек. Для Swiper используй `.swiper-button-prev`,
  `.swiper-button-next`, `.swiper-button-disabled`, `.swiper-slide`,
  `.swiper-pagination`.
- Расширения размещай в `src/scss/vendors/extend/`, переопределения —
  в `src/scss/vendors/override/`.
- Для собственных стрелок Swiper сбрось конфликтующие `position`, размеры,
  `margin-top` и скрой `::after`.

## Проверка

После изменений запускай:

```powershell
npx stylelint "src/scss/**/*.scss" --fix
```

Проверь подключение в агрегаторе, совпадение селекторов с Blade и изоляцию
под ID секции. Сверь прямой вход и возврат через Swup, узкий и широкий экран.

## Чек-лист

- [ ] Выбрана правильная область видимости и нет нового дублирующего атома.
- [ ] BEM-путь плоский, глубина вложенности не превышает двух уровней.
- [ ] Использованы токены проекта, а media queries находятся у своих селекторов.
- [ ] Layout построен потоком через Grid/Flex, `gap`, `minmax` и `aspect-ratio`.
- [ ] Вендорные классы и файлы находятся в правильных местах.
- [ ] Stylelint запущен с `--fix`.
