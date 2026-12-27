import { breakpoint } from '../global/settings';

/**
 * Без JS меню WordPress всегда открыто. На узком экране сворачиваем его в потоке.
 */
export default class MobileMenu {
  constructor() {
    this.init();
  }

  init() {
    this.desktop = window.matchMedia(breakpoint.tablet);
    this.controller = new AbortController();
    const { signal } = this.controller;
    this.desktop.addEventListener('change', this.sync, { signal });
    document.addEventListener('click', this.onClick, { signal });
    document.addEventListener('keydown', this.onKeydown, { signal });
    this.update();
  }

  update() {
    const button = document.querySelector('[data-menu-toggle]');
    const menu = button && document.querySelector(`#${CSS.escape(button.getAttribute('aria-controls'))}`);
    if (this.button === button && this.menu === menu) return;
    this.button = button;
    this.menu = menu;
    this.sync();
  }

  onClick = ({ target }) => {
    if (!this.menu || this.desktop.matches) return;
    if (this.button.contains(target)) {
      this.toggle(this.menu.hidden);
    } else if (!this.menu.contains(target) || target.closest('a[href]')) {
      this.toggle(false);
    }
  };

  onKeydown = (event) => {
    if (event.key !== 'Escape' || !this.menu || this.menu.hidden || this.desktop.matches) return;
    this.toggle(false);
    this.button.focus();
  };

  sync = () => {
    if (!this.menu) return;
    this.button.hidden = this.desktop.matches;
    this.toggle(false);
  };

  toggle(open) {
    if (!this.menu) return;
    this.menu.hidden = !this.desktop.matches && !open;
    this.button.setAttribute('aria-expanded', String(open));
  }

  destroy() {
    this.controller.abort();
    if (this.button) this.button.hidden = true;
    if (this.menu) this.menu.hidden = false;
    this.menu = undefined;
    this.button = undefined;
  }
}
