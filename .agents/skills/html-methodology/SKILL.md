---
name: html-methodology
description: Применяй для PHP-шаблонов WordPress, BladeOne, полей SCF, разметки, ID секций, изображений и SVG.
argument-hint: "[файл или область]"
triggers:
  - user
  - model
---

# Разметка WordPress и BladeOne

WordPress выбирает шаблон, BladeOne выдаёт готовую страницу без JS.
Создание страницы описано в `/new-page`, приёмка — в `/verify-page`.

## Перед изменением

1. Найди две ближайшие реализации в `src/views/` и их корневые PHP-шаблоны.
2. Проверь путь PHP → `WpBlade\View::render()` → Blade → `@include` →
   SCSS-агрегатор. Переиспользуй готовые `components/` и `partials/`.
3. JS подключай при наличии поведения. Публичные контракты — в `DOCS.MD`.

## Типы страниц и ID

| В `src/views/pages/` | PHP-шаблон | ID | В `src/scss/layout/pages/` |
| --- | --- | --- | --- |
| `common` | `front-page.php`, `page.php` | `cp-` | `common` |
| `archive` | `archive.php`, `archive-{type}.php` | `ap-` | `archive` |
| `single` | `single.php`, `single-{type}.php` | `sp-` | `single` |
| `misc` | `search.php`, `404.php` | `mp-` | `misc` |

- Передавай `pageId` в `View::render()` из PHP. Пример `single.php`:
  `View::render('pages.single.post.main', ['pageId' => 'sp-post']);`.
- `front-page.php` различает ленту и статическую главную через `is_home()`.
  Отдельная страница записей использует `home.php` и `ap-post`.
- ID секции — `{page-id}-{section}`. Если ID уже заканчивается на `content`,
  назови секцию `{page-id}-content-text`.
- Общая секция из `src/views/partials/section/` получает ID `s-{имя}`.
- Внутренний блок получает короткое имя (`.hero`, `.content`, `.info`).

## Каркас страницы

`src/views/app.blade.php` владеет документом, `language_attributes()`,
`wp_head()`, `wp_body_open()`, `wp_footer()`, шапкой, подвалом и
`main.page__body` с `tabindex="-1"`. Крошки уже подключены внутри `main`.
Не дублируй их, `main`, SEO-теги или схему Yoast в дочерних шаблонах.

`src/views/pages/single/post/main.blade.php`:

```blade
@extends('app')

@section('content')
  <article id="sp-post-content" class="section">
    <div class="container">
      @include('components.content')
    </div>
    <!-- /.container -->
  </article>
@endsection
```

## Фрагменты и данные

- Секции одной страницы храни рядом с `main.blade.php` в `components/`.
  Общие секции и карточки — в `src/views/partials/`, компоненты данных —
  в `src/views/components/`.
- Параметры передавай вторым аргументом `@include` как PHP-массив.
  Дефолты и производные значения вычисляй заново на каждой итерации,
  чтобы поля прошлой карточки не попадали в следующую. Не используй `@props`.
- `components.content` обрабатывает основной цикл, заголовок и редактор.
  `components.entries` выводит список и пагинацию. Не расходуй цикл дважды.
- Для текста используй `{{ $value }}`, для URL — `{!! esc_url($url) !!}`,
  атрибутов — `{!! esc_attr($value) !!}`. Ссылки формируй средствами WordPress.
  Для интерфейсных строк бери текущий `Text Domain` из `style.css`.
- Схемы SCF объявляй в PHP на `acf/include_fields`. Учитывай отключённый
  плагин (`function_exists('get_field')`), пустые значения и защиту записи
  паролем. Пример: `examples/scf/intro.php` и `intro.blade.php`.

## Форматирование и семантика

- После каждого `</div>` ставь комментарий с первым классом:
  `<!-- /.container -->`.
- Между блоками оставляй пустую строку, кроме коротких плоских списков.
- Используй `section`, `nav`, `header`, `time`, `picture` по назначению.
- Для действий используй `button` с явным `type`, для навигации — `a` с
  `href`. Иконковым кнопкам задавай доступное имя.
- Не добавляй безымянные `div` и лишние обёртки вокруг `picture`/`img`.
  Базовые атомы вкладывай в элемент блока, не смешивай их классы.

## CMS-текст

Используй `the_content()` для редактора или `{!! $content !!}` только
для доверенного HTML. Обычные строки и ввод пользователя экранируй.

```blade
@if (!empty($content))
  <div class="content__text" data-editor>
    {!! $content !!}
  </div>
  <!-- /.content__text -->
@endif
```

Обёртка отвечает за ширину и позиционирование. Типографика и интервалы
задаются в `src/scss/layout/components/editor/`.

## Изображения и SVG

- Статические изображения храни в `src/assets/images/layout/` по уровням
  `global`, `section` и `page/{page-id}/{section}`. Для вложений WordPress
  предпочитай `wp_get_attachment_image()` с размерами, `srcset` и `alt`.
- Группируй ID иконок по назначению: `arrow-*`, `misc-*`, `social-*`.
  Указывай реальный ID символа в спрайте. Пример:

```blade
@php($sprite = get_theme_file_uri('src/assets/images/icons/package.svg'))
<svg class="icon" aria-hidden="true">
  <use href="{!! esc_url($sprite) !!}#arrow-right"></use>
</svg>
```

- Добавляй к `.image` модификатор `.image--cover` или `.image--contain`.
- Для загрузки с прелоадером используй обёртку `.lazy.lazy--preloader`,
  `.lazy__item` с `data-src`; `--blur` только для крупных баннеров.
  Простые фоны без прелоадера используют `.lazy-simple`.
- Адаптивные фоны оформляй через `<picture>` с корректными `media`.
- Давай содержательным изображениям осмысленный `alt`, декоративным — `alt=""`.

## Чек-лист

- [ ] Каркас и ID соответствуют типу, один `main` и один заголовок страницы.
- [ ] Все `@include` существуют, параметры в циклах не перетекают.
- [ ] После `</div>` есть комментарии с первым классом.
- [ ] Поля проверены, CMS-тексты отмечены `data-editor`.
- [ ] Изображения, lazy loading, `alt` и SVG используют проектные контракты.
- [ ] Разметка семантична и не содержит лишних обёрток.
