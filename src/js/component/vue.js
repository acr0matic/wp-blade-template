const components = import.meta.glob('./vue/*.vue', { import: 'default' });

/** Локальные Vue-компоненты внутри серверной разметки Blade. */
export default class VueComponents {
  instances = new Map();

  constructor() {
    this.init();
  }

  init() {
    this.update();
  }

  update(root = document) {
    for (const node of this.instances.keys()) {
      if (!node.isConnected) this.unmount(node);
    }

    if (root.matches?.('[data-vue]')) this.mount(root);
    for (const node of root.querySelectorAll('[data-vue]')) {
      this.mount(node);
    }
  }

  async mount(node) {
    const { vue: name, ...props } = node.dataset;
    const load = components[`./vue/${name}.vue`];
    if (!load || this.instances.has(node)) return;

    const instance = {};
    this.instances.set(node, instance);
    try {
      const [{ createApp }, component] = await Promise.all([import('vue'), load()]);

      // Пока загружался чанк, Swup мог удалить или заново инициализировать узел.
      if (this.instances.get(node) !== instance) return;
      if (!node.isConnected) return this.unmount(node);

      instance.app = createApp(component, props);
      instance.app.mount(node);
    } catch (error) {
      if (this.instances.get(node) !== instance) return;
      this.instances.delete(node);
      console.error(`Не удалось загрузить Vue-компонент ${name}`, error);
    }
  }

  unmount(node) {
    const instance = this.instances.get(node);
    this.instances.delete(node);
    instance?.app?.unmount();
  }

  destroy(root = document) {
    for (const node of this.instances.keys()) {
      if (root === document || root.contains(node)) this.unmount(node);
    }
  }
}
