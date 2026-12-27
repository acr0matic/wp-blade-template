import { SetSize } from "../global/func";

/**
 * Обновляем отступы для якорей и первого экрана при изменении высоты шапки.
 */
export default class Header {
  constructor(options = {}) {
    this.options = {
      selector: '#header',
      ...options,
    };

    this.init();
  }

  init() {
    this.observer = new ResizeObserver(this.onResize);
    this.update();
  }

  onResize = () => {
    if (this.el) SetSize(this.el, 'header');
  };

  update() {
    const header = document.querySelector(this.options.selector);
    if (header === this.el) return;
    this.observer.disconnect();
    this.el = header;
    if (header) {
      this.onResize();
      this.observer.observe(header, { box: 'border-box' });
    }
  }

  destroy() {
    this.observer.disconnect();
    this.el = undefined;
  }
}
