import { runRouteCleanups } from './route-lifecycle';

const routeRootSelector = '[data-route-root]';

const closeMobileMenus = () => {
  document.querySelectorAll<HTMLDetailsElement>('.mobile-site-nav__menu[open]').forEach((menu) => {
    menu.removeAttribute('open');
    menu.querySelector('summary')?.setAttribute('aria-expanded', 'false');
    menu.querySelector('summary')?.setAttribute('aria-label', '打开主导航');
  });
};

const routeKind = (pathname: string) => {
  if (pathname === '/') {
    return 'home';
  }
  if (pathname.startsWith('/contact/')) {
    return 'contact';
  }
  if (pathname.startsWith('/field-notes/')) {
    return 'field-notes';
  }
  if (pathname.startsWith('/projects/')) {
    return 'project';
  }
  if (pathname.startsWith('/team-detail/')) {
    return 'team';
  }
  if (pathname.startsWith('/docs')) {
    return 'docs';
  }
  return 'system';
};

const syncRouteState = () => {
  const root = document.querySelector<HTMLElement>(routeRootSelector);
  if (!root) {
    return;
  }

  const basePath = root.dataset.routeBase ?? '';
  const routePath = globalThis.location.pathname.replace(basePath, '') || '/';

  root.dataset.routePath = routePath;
  root.dataset.routeKind = routeKind(routePath);
  document.documentElement.removeAttribute('data-route-transition');
};

document.addEventListener('astro:before-preparation', () => {
  runRouteCleanups();
  closeMobileMenus();
  document.documentElement.setAttribute('data-route-transition', 'preparing');
});

document.addEventListener('astro:before-swap', () => {
  document.documentElement.setAttribute('data-route-transition', 'swapping');
});

document.addEventListener('astro:after-swap', () => {
  closeMobileMenus();
  document.documentElement.setAttribute('data-route-transition', 'swapped');
});

document.addEventListener('astro:page-load', syncRouteState);
syncRouteState();
