# Контракты темы

Порядок установки — в [README](README.md). Здесь описаны точки расширения
темы. Внутренние свойства классов JS и скомпилированные файлы BladeOne
не являются публичным API.

## Запрос и шаблон

Адрес, основной запрос, статус, пагинацию и доступ к записям определяет
WordPress. Корневой PHP-файл передаёт имя представления и уникальный в
пределах документа `pageId` в `WpBlade\View::render()`. Ниже указаны
каталоги относительно `src/views/pages/`, вход в каждом — `main.blade.php`.

| Запрос | PHP | Представление | ID `main` |
| --- | --- | --- | --- |
| Главная в обоих режимах | `front-page.php` | `common/home` | `cp-home` |
| Отдельная лента записей | `home.php` | `common/index` | `ap-post` |
| Страница | `page.php` | `common/page` | `cp-page` |
| Запись | `single.php` | `single/post` | `sp-post` |
| Архив | `archive.php` | `archive/post` | `ap-post` |
| Поиск | `search.php` | `misc/search` | `mp-search` |
| Ошибка 404 | `404.php` | `misc/404` | `mp-404` |

`index.php` — резерв для одиночного материала или списка. На главной
`is_home()` отличает ленту от статической страницы. По адресу `?s=` доступна
форма поиска. Для непустого запроса форма сохраняет текст и показывает
результаты или сообщение об отсутствии совпадений.

`src/views/app.blade.php` владеет документом, языком, `wp_head()`,
`wp_body_open()`, `wp_footer()`, шапкой, подвалом и `main` с `tabindex="-1"`.
Страница расширяет `app` и заполняет `@section('content')`.

- `components.content` расходует основной цикл один раз, выводит `h1`,
  дату записи, доступную миниатюру, `the_content()` и `wp_link_pages()`.
- `components.entries` использует основной цикл для карточек
  `partials.card.post`, пагинации и пустой выдачи. Не вызывайте `the_post()`
  до подключения компонента.
- `components.search` отправляет GET-параметр `s` на `home_url('/')`.
- `partials.global.header` и `footer` выводят только назначенные меню
  `header` и `footer`. Без JS ссылки доступны и на узком экране.
  Вложенные списки WordPress (`.sub-menu`) открыты. Контроллер `Submenu`
  предназначен для собственной разметки `.nav__submenu`, не для этих списков.
- `src/php/View.php` использует временный каталог WordPress для кеша.
  PHP должен иметь право записи в него. В `local` и `development` включён
  `MODE_DEBUG`, на хостинге — `MODE_AUTO`. Аргументы `@include` изолированы.

## Контент и плагины

Обычные строки выводите как `{{ $title }}`. Для уже экранированных данных
используйте `{!! esc_url($url) !!}` в ссылках и `{!! esc_attr($value) !!}`
в атрибутах. Не выводите пользовательский ввод как сырой HTML. Для разрешённой
разметки используйте `wp_kses_post()` с учётом источника. Для интерфейсных
строк используйте функции перевода и литерал `Text Domain` из `style.css`.

Текст из редактора выводите через `the_content()` внутри `[data-editor]`.
Стили компонента `src/scss/layout/components/editor/` относятся к контенту
на сайте, а не к интерфейсу админки. Не выводите вручную защищённые паролем
поля и изображения, пока `post_password_required()` возвращает `true`.

**SCF.** Если возможностей WordPress недостаточно, опишите группу в PHP
на `acf/include_fields`. Проверяйте `function_exists('get_field')` и тип
значения, отличайте пустую строку от `0`. Пример подключения поля
`page_intro` есть в [каталоге примеров](examples/README.md).

**Yoast SEO.** Тема поддерживает `title-tag` и `yoast-seo-breadcrumbs`.
Если доступна `yoast_breadcrumb()` и есть результат, `partials.global.breadcrumbs`
выводит его, кроме главной и 404. Без плагина обёртки нет. Не дублируйте
canonical, robots, JSON-LD или метаданные, которые выводят WordPress и Yoast.
На закрытом стенде `noindex` ожидаем, canonical может отсутствовать.

## Стили и ресурсы

`src/js/app.js` подключает стили библиотек и `src/scss/main.scss`.
Сохраняйте порядок импортов в `_main.scss`. Отдельную секцию ограничивайте
её ID, переиспользуемый блок оформляйте через БЭМ. Для поведения используйте
`data-*`, для состояния — `is-*`. Варианты кнопок: `.button`,
`.button.button--primary`. Ссылку для навигации не заменяйте кнопкой.

| Настройка в `src/scss/` | Что менять |
| --- | --- |
| `settings/_vars.scss` | `$link-color`, `--color-accent`, шрифты, радиус |
| `settings/_fonts.scss` | Локальный Onest, семейство, веса |
| `settings/_container.scss` | Ширина контейнеров, внутренние отступы |
| `abstracts/functions/_breakpoint.scss` | Расчёт брейкпоинтов |
| `layout/components/_main.scss` | Базовые компоненты |
| `layout/partials/_main.scss` | Общие секции, блоки и карточки |
| `layout/pages/{type}/_main.scss` | Локальные стили страницы |

`abstracts/functions/_mq.scss` передаёт одну карту брейкпоинтов
миксину `mq()` и настройкам CSS-переменных `--bp-*`.
В JS используйте `matchMedia(breakpoint.tablet)` из `global/settings.js`:
это `min-width`, а не условие мобильной ширины. `Header` обновляет
`--header-height` на `:root` через `ResizeObserver`. Учитывайте системный
режим уменьшенного движения и клавиатурный фокус.

В SCSS `@assets` указывает на `src/assets/`. В Blade используйте
`get_theme_file_uri()` для файлов темы, `wp_get_attachment_image()` для
вложений. Спрайт `src/assets/images/icons/package.svg` содержит `arrow-right`,
`arrow-down` и `misc-close`. Декоративной иконке задайте `aria-hidden="true"`.

`yarn fonts:convert` преобразует локальные TTF/OTF в WOFF и WOFF2, не удаляя
исходники. `yarn fonts:get "Moderustic:400,700"` обращается к Google Fonts.
Подключайте только нужные начертания и включайте их лицензии в поставку.

## JavaScript и Swup

После `DOMContentLoaded` код в `src/js/global/init.js` создаёт реестр
и выставляет `window.App`. Основное содержимое не должно зависеть от него.

| Вызов | Эффект |
| --- | --- |
| `App.update(root)` | Подхватить новые узлы; по умолчанию `document` |
| `App.modal.open(name)` | Открыть `[data-modal="name"]` |
| `App.modal.close(name)` | Закрыть окно по имени или верхнее без аргумента |
| `App.modal.closeAll()` | Закрыть все окна |
| `App.accordion.open(item)` | Раскрыть элемент или CSS-селектор |
| `App.accordion.close(item)` | Свернуть элемент |
| `App.accordion.toggle(item)` | Переключить состояние |
| `App.accordion.closeAll()` | Свернуть все |
| `App.get(name)` | Получить контроллер или `undefined` |
| `App.destroy()` | Полностью остановить приложение, не для перехода |

Публичные команды можно посылать на `document`. Используйте либо вызов
метода, либо событие, не оба сразу:

```js
document.dispatchEvent(new CustomEvent('app:update', { detail: section }));
document.dispatchEvent(new CustomEvent('modal:open', { detail: 'search' }));
document.dispatchEvent(new CustomEvent('modal:close'));
document.dispatchEvent(new CustomEvent('modal:closeAll'));
```

`detail` у `app:update` — вставленный в DOM контейнер, у `modal:open`
и `modal:close` — строковое имя без `#`. На `window` приходят уведомления
`modalBeforeOpen` при клике по триггеру, `modalOpened` при открытии и
`modalClosed` при закрытии. У последнего `detail.modal` — DOM-элемент окна.

Регистрируйте контроллер один раз через `app.register(name, instance)`.
Конструктор вызывает `init()`. В `update(root)` проверяйте наличие нужной
страницы, удаляйте отсоединённые экземпляры и не подписывайтесь повторно.
В `destroy()` отменяйте обработчики, таймеры и наблюдатели. Для группы
слушателей подходит `AbortController`.

Swup заменяет `#header`, `main.page__body` и `#footer`, перед этим закрывает
модалки и размонтирует Vue. Затем синхронизирует классы `body`, обновляет
реестр и переводит фокус в `main` или на якорь. `@swup/head-plugin`
обновляет `head`, язык и направление текста. Повторного `DOMContentLoaded`
нет. Классы `body`, добавленные только на клиенте, при замене не сохраняются.
Для скриптов плагинов, которым нужна полная загрузка, используйте
`data-no-swup` на ссылке или её предке.

Предпросмотр, настройщик и видимая панель администратора запускаются без
Swup. Формы отправляются браузером. Чтобы выключить Swup на всём сайте,
добавьте в `functions.php`:

```php
add_filter('wp_blade_swup_enabled', '__return_false');
```

## Контракты разметки

- `.c-accordion` — нативный `details` с `summary.c-accordion__header`
  и соседним `.c-accordion__body`. Для начального раскрытия добавьте `open`.
- `.modal.mw-search` — элемент с `data-modal="search"`. Действия:
  `data-modal-open="search"` и `data-modal-close`. Нужны доступное имя,
  `role="dialog"`, `aria-modal="true"`, начальные `aria-hidden="true"` и `inert`.
- `.form-custom` подключает маски и сброс, не задаёт адрес отправки.
  `input[name="user_name"]` и `input[type="tel"]` получают маски.
  Для телефона есть `data-country-code` и `select[data-target="country"]`.
  Маски в `component/form/form.js` — примеры, подберите их под свой проект.
  Отмеченные `data-privacy` флажки управляют доступностью отправки.
- `select[data-select]` подключает NiceSelect, `data-search="true"` — поиск.
  `input[type="number"][data-number]` учитывает `min` и `max` на `change`.
  Обычные поля WordPress остаются нативными.
- `.lazy.lazy--preloader` с `.lazy__item[data-src]` — отложенное изображение.
  Для фонов есть `.lazy-simple[data-bg]`. Для значимого содержимого
  предпочитайте обычный `src`, `srcset` и `loading="lazy"` ниже первого экрана.
  `video[data-lazy-video]` воспроизводится в зоне видимости с учётом
  `prefers-reduced-motion`. Не заменяйте доступные средства управления.
- `data-vue="step-counter"` загружает `src/js/component/vue/step-counter.vue`
  по требованию. Остальные `data-*` передаются как строковые props
  (`data-start-value` → `startValue`). Монтируйте только локальный интерактив,
  ресурсы освобождайте в `onUnmounted`. Повторный `update()` не меняет props
  уже смонтированного компонента. Пример — в [examples](examples/README.md).
