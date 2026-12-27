import Swup from 'swup';
import SwupHeadPlugin from '@swup/head-plugin';

const main = 'main.page__body';
const nativeParams = ['preview', 'preview_id', 'customize_changeset_uuid', 'rest_route', 'download'];

function ignoreVisit(url, { el }) {
  if (el?.closest('[data-no-swup], [download], #wpadminbar')) return true;

  const { pathname, searchParams } = new URL(url, document.baseURI);
  return /\/(?:wp-admin|wp-login\.php|wp-content|wp-includes|wp-json)(?:\/|$)/i.test(pathname) ||
    /\.[\da-z]{2,5}$/i.test(pathname) ||
    nativeParams.some(key => searchParams.has(key));
}

/** Шапку и подвал тоже обновляем: WordPress отмечает активные пункты меню на сервере. */
export default function initNavigation(app) {
  if (!document.querySelector(main) || Object.hasOwn(document.body.dataset, 'noSwup')) return;

  const swup = new Swup({
    containers: ['#header', main, '#footer'],
    animationSelector: false,
    cache: false,
    ignoreVisit,
    plugins: [new SwupHeadPlugin({ persistTags: 'style[data-vite-dev-id]' })],
  });

  swup.hooks.before('content:replace', visit => {
    app.get('modal').closeAll();
    for (const root of document.querySelectorAll(visit.containers.join(','))) {
      app.get('vue').destroy(root);
    }
  });

  swup.hooks.on('content:replace', visit => {
    document.body.className = visit.to.document.body.className;
    app.update();
  });

  swup.hooks.on('page:view', visit => {
    const target = swup.getAnchorElement(visit.to.hash) || document.querySelector(main);
    target?.focus({ preventScroll: true });
  });

  app.register('navigation', swup);
}
