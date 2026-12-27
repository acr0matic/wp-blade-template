---
name: new-page
description: Применяй при создании страницы, архива или шаблона отдельной записи в теме WordPress на BladeOne.
argument-hint: "<тип> <имя> — например, page about или archive book"
triggers:
  - user
  - model
allowed-tools:
  - read
  - edit
  - write
  - grep
  - glob
  - exec
---

# Новая страница темы

## Выбор шаблона

Сначала проверь `docs/`, `AGENTS.md`, `README.md` и `DOCS.MD`. Примени
`/html-methodology`, а для стилей и поведения — `/scss-methodology` и
`/javascript-methodology`. Найди две близкие реализации: PHP в корне,
представления в `src/views/pages/` и их стили. Пиши пояснения по-русски.

Не создавай новый шаблон для каждой записи. Для обычной страницы с текстом
уже есть `page.php`, для записи — `single.php`. Используй главный запрос
WordPress. Не создавай страницу с тем же адресом, что у архива типа записей.
Новый тип записей и поля не нужны, если хватает стандартных данных.

| Назначение | Пример файла | Каталог в `pages/` | `pageId` |
| --- | --- | --- | --- |
| Главная | `front-page.php` | `common/home` | `cp-home` |
| Особая страница | `page-about.php` | `common/about` | `cp-about` |
| Страница записей | `home.php` | `common/index` | `ap-post` |
| Архив | `archive.php` | `archive/post` | `ap-post` |
| Запись | `single.php` | `single/post` | `sp-post` |
| Поиск | `search.php` | `misc/search` | `mp-search` |
| Ошибка | `404.php` | `misc/404` | `mp-404` |

## Отдельная вёрстка на примере страницы about

WordPress выбирает `page-about.php` для существующей страницы со слагом
`about`. Файл темы сам по себе не создаёт URL и не публикует запись.
Оставь в нём только подготовку данных и вызов представления:

```php
<?php

use WpBlade\View;

defined('ABSPATH') || exit;

View::render('pages.common.about.main', ['pageId' => 'cp-about']);
```

В `src/views/pages/common/about/main.blade.php` опиши только содержимое
`main`. Не дублируй общий каркас, хлебные крошки и хуки WordPress:

```blade
@extends('app')

@section('content')
  <section id="cp-about-content" class="section">
    <div class="container">
      @include('components.content')
    </div>
    <!-- /.container -->
  </section>
@endsection
```

Локальные секции храни в `components/` рядом с `main.blade.php`. Используй
общие компоненты и основной цикл WordPress. Для CMS-текста нужен `data-editor`.
Указывай ID секций `{page-id}-{section}` и комментарии после `</div>`.

## Поля, стили и поведение

- Если нужны новые данные, опиши группу SCF в `src/php/` по образцу
  `examples/scf/intro.php`, подключи её из `functions.php`. Дай полям
  уникальные ключи и точные условия показа. Проверь пустые поля и работу
  без плагина.
- Стили нужны только для новой композиции. Пример:
  `src/scss/layout/pages/common/about/_content.scss` под `#cp-about-content`,
  `@import "about/content";` в `src/scss/layout/pages/common/_main.scss`.
- Если готовых компонентов недостаточно, зарегистрируй контроллер в
  `src/js/global/init.js`. Проверяй корень в `update(root)`, не только при
  первом открытии страницы. Vue подключай по `data-vue` из `DOCS.MD`.
- Проверь, попадает ли новый PHP-шаблон в список `node_scripts/package.php`.
  Не переноси в установочный пакет весь каталог примеров.

## Приёмка

Выполни `/verify-page`. Проверь прямой URL и переход через Swup на отдельном
WordPress. Укажи выбранный PHP-шаблон, `pageId`, места подключения и какие
данные нужно заполнить в админке. Не изменяй клиентскую базу для проверки.
