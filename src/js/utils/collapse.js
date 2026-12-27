/* eslint-disable unicorn/no-null */
/* eslint-disable no-unused-expressions */

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export class Collapse {
  constructor(target, duration = 350, className = 'is-open', container = null) {
    this._target = target;
    this._duration = duration;
    this._className = className;
    this._container = container || target.parentNode;
    this._timer = undefined;
    this._pending = undefined;

    this.init();
  }

  init() {
    const isOpen = this._container.dataset.state === 'open';

    this._target.style.overflow = 'hidden';

    if (isOpen) {
      this._container.classList.add(this._className);
      this._target.style.height = '';
    } else {
      this._container.classList.remove(this._className);
      this._target.style.height = '0';
    }
  }

  open() {
    if (this._container.classList.contains(this._className)) return;

    const el = this._target;

    el.style.transition = reducedMotion.matches ? '' : `height ${this._duration}ms var(--ease-out)`;
    const height = el.scrollHeight;

    el.style.height = `${height}px`;
    this._container.classList.add(this._className);
    delete this._container.dataset.state;

    this._triggerEvent('dropdownToggleStart');

    this._afterTransition(() => {
      el.style.height = '';
      el.style.transition = '';
      this._triggerEvent();
    });
  }

  close() {
    if (!this._container.classList.contains(this._className)) return;

    const el = this._target;

    // У раскрытого блока высота автоматическая. При повторном нажатии браузер
    // сам развернёт незавершённый переход с текущей высоты.
    if (!el.style.height && !reducedMotion.matches) {
      el.style.height = `${el.scrollHeight}px`;
      el.offsetHeight;
    }

    el.style.transition = reducedMotion.matches ? '' : `height ${this._duration}ms var(--ease-out)`;
    el.style.height = '0';
    this._container.classList.remove(this._className);
    delete this._container.dataset.state;

    this._triggerEvent('dropdownToggleStart');

    this._afterTransition(() => {
      el.style.transition = '';
      this._triggerEvent();
    });
  }

  toggle() {
    this._container.classList.contains(this._className) ? this.close() : this.open();
  }

  /**
   * Завершает переход по событию transitionend с таймаутом-фолбэком
   * @param {Function} callback - действие после завершения анимации
   */
  _afterTransition(callback) {
    this._clearPending();

    if (!this._duration || reducedMotion.matches) {
      callback();
      return;
    }

    this._pending = new AbortController();
    const { signal } = this._pending;
    const finish = () => {
      this._clearPending();
      callback();
    };
    this._target.addEventListener('transitionend', event => {
      if (event.target === this._target && event.propertyName === 'height') finish();
    }, { signal });
    reducedMotion.addEventListener('change', finish, { signal });
    this._timer = window.setTimeout(finish, this._duration + 50);
  }

  _clearPending() {
    if (this._timer !== undefined) {
      clearTimeout(this._timer);
      this._timer = undefined;
    }

    this._pending?.abort();
    this._pending = undefined;
  }

  destroy() {
    this._clearPending();
    this._target.style.height = '';
    this._target.style.transition = '';
    this._target.style.overflow = '';
  }

  _triggerEvent(eventName = 'dropdownToggle') {
    this._target.dispatchEvent(new CustomEvent(eventName, { bubbles: true }));
  }
}
