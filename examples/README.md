# Примеры для подключения

В этом каталоге нет самостоятельных страниц. WordPress их не выбирает,
Vite не собирает и установочный ZIP не содержит. Копируйте только нужные
файлы в `src/`, создавая каталоги по мере необходимости. Сначала выполните
`yarn theme:init` в новой копии, чтобы примеры получили ваш текстовый домен.

## Секция и карточка

Пример секции со ссылками на опубликованные страницы:
[Blade](section/resources.blade.php) и [SCSS](section/_resources.scss).
Карточка: [Blade](card/resource.blade.php) и [SCSS](card/_resource.scss).
В [пошаговой инструкции](../docs/first-page.md) приведены запрос,
копирование и импорты. Для записей ленты посмотрите также
[рабочую карточку](../src/views/partials/card/post.blade.php).

## Текст редактора

В стандартном шаблоне достаточно `@include('components.content')`.
Если цикл уже открыт и `the_post()` вызвана, выведите сам текст:

```blade
<div class="section__text" data-editor>
  @php(the_content())
  @php(wp_link_pages())
</div>
<!-- /.section__text -->
```

Не используйте оба способа вместе. Заголовок страницы задаёт шаблон, внутри
текста начинайте с `h2`. Изображения из медиатеки выводите средствами
WordPress, чтобы сохранить `alt`, размеры и адаптивные источники.

## Кнопка, форма и модалка

[Форма поиска](modal/search.blade.php) содержит ссылку открытия, поле
с подписью, кнопки отправки, сброса и закрытия. Скопируйте её в
`src/views/partials/modal/search.blade.php` и вставьте один раз внутри
`@section('content')`:

```blade
@include('partials.modal.search')
```

Без JS ссылка ведёт на обычную форму `?s=`. С JS модалка получает фокус;
`Tab` не покидает её, `Escape` закрывает и возвращает фокус. Форма отправляет
только поисковый запрос в WordPress. Обработчика заявок и пересылки данных нет.
Для отдельной формы без модалки есть `@include('components.search')`.

```blade
<button type="submit" class="button button--primary">Найти</button>
<button type="reset" class="button" data-action="reset">Очистить</button>
<a class="link link--underline" href="{!! esc_url(home_url('/')) !!}">
  На главную
</a>
```

## Аккордеон

Скопируйте [разметку](section/accordion.blade.php) в
`src/views/components/accordion.blade.php` и добавьте
`@include('components.accordion')`. Нативный `details` работает без JS,
стили и контроллер уже подключены. Для раскрытого пункта добавьте `open`.
Проверьте повторный клик, `Enter`, пробел и режим уменьшенного движения.

## Вступление из SCF

1. Скопируйте [группу](scf/intro.php) в `src/php/intro.php`. Подключите
   её в `functions.php` после загрузки Composer:

   ```php
   require_once __DIR__ . '/src/php/intro.php';
   ```

2. Скопируйте [вывод](scf/intro.blade.php) в `src/views/components/intro.blade.php`.
   После `h1` внутри цикла `components/content.blade.php` добавьте
   `@include('components.intro')`.
3. При активном Secure Custom Fields откройте страницу в админке, заполните
   «Вступление → Краткое описание страницы» и проверьте текст на сайте.
   Значение `page_intro` выводится как текст. Не регистрируйте ту же группу
   через интерфейс плагина. Пустое поле, защищённая страница или отсутствие
   SCF не должны создавать абзац.

## Vue по требованию

При первом подключении создайте каталог `src/js/component/vue/` рядом с
загрузчиком `src/js/component/vue.js`.

Скопируйте [компонент](vue/step-counter.vue) в
`src/js/component/vue/step-counter.vue`, а [точку монтирования](vue/step-counter.blade.php)
в `src/views/components/step-counter.blade.php`. Добавьте
`@include('components.step-counter')` в нужную страницу и пересоберите тему.
Счётчик стартует с `2`. После клика должно быть `3`, после повторного
`App.update()` значение сохраняется. При повторном входе через Swup
создаётся новый экземпляр. Ручная регистрация SFC не нужна.

## Необязательные пресеты

`tabs.js` и `gallery.js` рассчитаны на `swiper`, `lightbox.js` — на
`glightbox`. Эти зависимости в шаблон не установлены. Если нужны, добавьте
только выбранный пакет через `yarn add`, его CSS — в `src/js/app.js`,
а соответствующий контроллер — в `src/js/global/init.js`.

```js
import Tab from '../component/ui/tabs';
import Gallery from '../component/ui/gallery';
import Lightbox from '../component/ui/lightbox';

// В обработчике DOMContentLoaded после создания app:
app.register('tab', new Tab());
app.register('gallery', new Gallery());
app.register('lightbox', new Lightbox());
```

Для вкладок используйте `.b-tabs`, кнопки `.b-tabs__action button` и
`.swiper > .swiper-wrapper > .swiper-slide` в том же порядке. Для галереи
нужны `.b-gallery__slider .swiper` и `.b-gallery__thumb .swiper` внутри
`.b-gallery`. Для увеличения картинки оставляйте обычную ссылку на оригинал:

```blade
<a class="glightbox" href="{!! esc_url($fullUrl) !!}" data-no-swup>
  {!! wp_get_attachment_image($imageId, 'medium_large') !!}
</a>
```

Проверьте доступность контента без JS, управление с клавиатуры, обновление
при повторном входе и мобильную ширину уже с выбранной версией библиотеки.
