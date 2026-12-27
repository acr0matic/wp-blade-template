# Первая страница и секция

Сначала [подключите тему](../README.md). Для страницы с заголовком, картинкой
и текстом достаточно `page.php`: создайте и опубликуйте страницу WordPress.
Ниже пример для случая, когда странице «О нас» нужна особая композиция.

## 1. Создайте страницу в WordPress

В разделе **Страницы → Добавить страницу** задайте заголовок «О нас»,
укажите слаг `about`, заполните редактор и опубликуйте на локальном сайте.
Запишите адрес из админки. Не назначайте эту страницу главной или лентой:
у них свои шаблоны. Для блока ссылок нужна ещё одна опубликованная страница.

## 2. Подготовьте данные

Создайте в корне темы `page-about.php`. Создание файла не регистрирует URL:
его выбирает WordPress для существующей страницы. Вспомогательный `get_pages()`
не расходует основной цикл.

```php
<?php

use WpBlade\View;

defined('ABSPATH') || exit;

View::render('pages.common.about.main', [
  'pageId' => 'cp-about',
  'resources' => get_pages([
    'number' => 3,
    'exclude' => [get_queried_object_id()],
    'sort_column' => 'menu_order,post_title',
  ]),
]);
```

## 3. Соберите представление

Создайте `src/views/pages/common/about/main.blade.php`:

```blade
@extends('app')

@section('content')
  <section id="cp-about-content" class="section">
    <div class="container">
      @include('components.content')
    </div>
    <!-- /.container -->
  </section>

  @include('partials.section.resources', ['resources' => $resources])
@endsection
```

`components.content` уже выводит `h1`, миниатюру и текст из редактора.
Не дублируйте их в шаблоне. Для второго `@include` перенесите в тему
секцию и карточку из [примеров](../examples/README.md). Если нужны только
данные редактора, уберите второй `@include` и параметр `resources`.

Из корня новой темы, пока целевые файлы ещё не существуют:

```powershell
$views = 'src\views\partials'
$styles = 'src\scss\layout\partials'
foreach ($dir in "$views\section", "$styles\section") {
  if (!(Test-Path $dir)) { New-Item -ItemType Directory -Path $dir }
}
Copy-Item examples\section\resources.blade.php "$views\section"
Copy-Item examples\card\resource.blade.php "$views\card"
Copy-Item examples\section\_resources.scss "$styles\section"
Copy-Item examples\card\_resource.scss "$styles\card"
```

Добавьте в `src/scss/layout/partials/_main.scss`:

```scss
@import "card/resource";
@import "section/resources";
```

Общая секция `#s-resources` скроется, если нет других страниц.
Она использует `h2`, а карточки — `h3`. У каждой карточки свой объект
`$item`, без изменения глобального `$post`. Отсутствие миниатюры не создаёт
пустую рамку. Для блока ссылок JavaScript не нужен.

## 4. Расширяйте только нужный слой

- Секции только этой страницы храните в `pages/common/about/components/`
  рядом с `main.blade.php`. Для стилей создайте, например,
  `src/scss/layout/pages/common/about/_content.scss` под `#cp-about-content`.
  Подключите `@import "about/content";` в `layout/pages/common/_main.scss`.
- Если нужны данные кроме редактора, используйте [пример SCF](../examples/README.md).
  Для редакторских абзацев не создавайте отдельные поля.
- Для поведения зарегистрируйте модуль в `src/js/global/init.js`.
  Проверяйте `#cp-about` при каждом `update(root)`. Правила переходов
  и работы Vue описаны в [контрактах](../DOCS.MD).

## 5. Проверьте результат

Запустите `yarn build`, откройте страницу напрямую без JavaScript, затем
перейдите на неё из меню с включённым JavaScript и вернитесь назад.
Проверьте текст, ссылки и ширину карточек на телефоне и десктопе.
В `WP_TEST_PAGE` оставьте адрес обычной страницы с `cp-page`; для
`cp-about` проверяйте отдельный сценарий. Перед поставкой проверьте
`page-about.php` и обе части секции в архиве по [чек-листу](testing.md).
