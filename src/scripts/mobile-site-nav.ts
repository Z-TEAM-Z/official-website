import { registerRouteCleanup } from './route-lifecycle';

const initialize = (): void => {
  const mobileMenus = document.querySelectorAll<HTMLDetailsElement>('.mobile-site-nav__menu');
  const menuCleanups: (() => void)[] = [];

  mobileMenus.forEach((menu) => {
    const summary = menu.querySelector<HTMLElement>('summary');
    const links = [...menu.querySelectorAll<HTMLAnchorElement>('a')];

    if (!summary) {
      return;
    }

    const syncMenuState = (): void => {
      const isOpen = menu.hasAttribute('open');
      summary.setAttribute('aria-expanded', String(isOpen));
      summary.setAttribute('aria-label', isOpen ? '关闭主导航' : '打开主导航');
    };

    const closeMenu = (): void => {
      menu.removeAttribute('open');
      syncMenuState();
    };

    menu.addEventListener('toggle', syncMenuState);
    links.forEach((link) => link.addEventListener('click', closeMenu));
    syncMenuState();

    menuCleanups.push(() => {
      menu.removeEventListener('toggle', syncMenuState);
      links.forEach((link) => link.removeEventListener('click', closeMenu));
    });
  });

  registerRouteCleanup(() => menuCleanups.forEach((cleanup) => cleanup()));
};

document.addEventListener('astro:page-load', initialize);
initialize();
