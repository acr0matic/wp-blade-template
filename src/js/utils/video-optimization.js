/**
 * Ленивая загрузка видео: воспроизведение только в зоне видимости,
 * пауза при выходе из viewport
 */
export default class LazyVideo {
  constructor(options = {}) {
    this.options = {
      selector: 'video[data-lazy-video]',
      threshold: 0.05,
      ...options,
    };

    this.instances = new Map();
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    this.init();
  }

  init() {
    this.reducedMotion.addEventListener('change', this.onChange);
    this.update();
  }

  onChange = () => this.update();

  /**
   * @param {ParentNode} [root=document] - корневой узел для поиска видео
   */
  update(root = document) {
    for (const [video, observer] of this.instances) {
      if (video.isConnected && !this.reducedMotion.matches) continue;
      observer.disconnect();
      video.pause();
      this.instances.delete(video);
    }

    if (this.reducedMotion.matches) return;
    const videos = [...root.querySelectorAll(this.options.selector)];
    if (root.matches?.(this.options.selector)) videos.unshift(root);
    for (const video of videos) {
      if (this.instances.has(video)) continue;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && video.isConnected && this.instances.has(video) && !this.reducedMotion.matches) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        },
        { threshold: this.options.threshold }
      );

      observer.observe(video);
      this.instances.set(video, observer);
    }
  }

  destroy() {
    this.reducedMotion.removeEventListener('change', this.onChange);
    for (const [video, observer] of this.instances) {
      observer.disconnect();
      video.pause();
    }
    this.instances.clear();
  }
}
