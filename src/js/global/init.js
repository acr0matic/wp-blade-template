/* Прописываются все инициализации и первичные параметры для скриптов */

// import ScrollTop from '../utils/scroll-top';
// import Gallery from '../component/ui/gallery';
// import Tab from '../component/ui/tabs';
// import Lightbox from '../component/ui/lightbox';

import LazyLoad from 'vanilla-lazyload';
import Modal from '../component/ui/modal';
import Submenu from '../component/ui/submenu';
import Accordion from '../component/ui/accordion';
import Form from '../component/form/form';

import NumberInput from '../component/input/number';
import Select from '../component/input/select';
import Header from '../layout/header';
import MobileMenu from '../layout/menu';
import LazyVideo from '../utils/video-optimization';
import VueComponents from '../component/vue';

import App from './app';
import initNavigation from './navigation';

const hidePreloader = trigger => trigger.closest('.lazy')?.classList.remove('lazy--preloader');

class AppLazyLoad extends LazyLoad {
  constructor(options) {
    const elements = document.querySelectorAll(options.elements_selector);
    super(options, elements);
    this.selector = options.elements_selector;
    this.elements = new Set(elements);
  }

  update(root = document) {
    // Конструктор LazyLoad вызывает update со списком, а реестр App передаёт корень.
    if (!(root instanceof Node)) return super.update(root);

    // LazyLoad сбрасывает весь observer, поэтому сохраняем прежние узлы вне фрагмента.
    if (root.matches?.(this.selector)) this.elements.add(root);
    for (const element of root.querySelectorAll(this.selector)) this.elements.add(element);
    for (const element of this.elements) {
      if (!element.isConnected || !element.matches(this.selector)) this.elements.delete(element);
    }
    super.update([...this.elements]);
  }

  destroy() {
    this.elements.clear();
    super.destroy();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  const events = new AbortController();
  const { signal } = events;

  const lazyImage = new AppLazyLoad({
    elements_selector: '.lazy__item:not([data-custom-lazy])',
    callback_loaded: hidePreloader,
    callback_error: hidePreloader,
  });

  const lazyBackground = new AppLazyLoad({
    elements_selector: '.lazy-simple',
  });

  const modal = new Modal();
  const submenu = new Submenu({ duration: 200 });
  const accordion = new Accordion({ duration: 200 });

  const form = new Form();
  const numberInput = new NumberInput({ selector: 'input[type="number"][data-number]' });

  app
    .register('header', new Header())
    .register('mobileMenu', new MobileMenu())
    .register('lazyImage', lazyImage)
    .register('lazyBackground', lazyBackground)
    .register('lazyVideo', new LazyVideo())
    .register('modal', modal)
    .register('submenu', submenu)
    .register('accordion', accordion)
    .register('form', form)
    .register('numberInput', numberInput)
    .register('select', new Select({ selector: 'select[data-select]' }))
    .register('vue', new VueComponents());

  initNavigation(app);

  // app.register('scrollTop', new ScrollTop());
  // app.register('gallery', new Gallery());
  // app.register('tab', new Tab());

  /*
   * Событийный контракт для интеграции (натяжка на CMS, сторонние скрипты):
   * document.dispatchEvent(new CustomEvent('modal:open', { detail: 'search' }));
   * document.dispatchEvent(new CustomEvent('modal:close'));
   * document.dispatchEvent(new CustomEvent('app:update')); // после AJAX-вставки разметки
   */
  document.addEventListener('modal:open', (event) => modal.open(event.detail), { signal });
  document.addEventListener('modal:close', (event) => modal.close(event.detail), { signal });
  document.addEventListener('modal:closeAll', () => modal.closeAll(), { signal });
  document.addEventListener('app:update', (event) => app.update(event.detail || document), { signal });

  /*
   * Публичный API для интеграторов. Контракт зафиксирован в DOCS.MD —
   * расширять только через него, внутренности компонентов снаружи не трогаем.
   */
  window.App = {
    modal: {
      open: (name) => modal.open(name),
      close: (name) => modal.close(name),
      closeAll: () => modal.closeAll(),
    },
    accordion: {
      open: (item) => accordion.open(item),
      close: (item) => accordion.close(item),
      toggle: (item) => accordion.toggle(item),
      closeAll: () => accordion.closeAll(),
    },
    update: (root) => app.update(root),
    destroy: () => {
      events.abort();
      app.destroy();
    },

    /* Запасной доступ к экземпляру: window.App.get('form') */
    get: (name) => app.get(name),
  };
}, { once: true });

/* --------- */
