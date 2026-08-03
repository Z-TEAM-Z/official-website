const transitionLink = document.querySelector('[data-team-directory-link]');
const reduceMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
const leavingClass = 'is-team-directory-leaving';
const transitionDuration = 180;

const isModifiedNavigation = (event) =>
  event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

if (transitionLink instanceof HTMLAnchorElement) {
  transitionLink.addEventListener('click', (event) => {
    if (event.defaultPrevented || isModifiedNavigation(event) || reduceMotion.matches) {
      return;
    }

    const destination = new URL(transitionLink.href, globalThis.location.href);

    if (destination.origin !== globalThis.location.origin || destination.href === globalThis.location.href) {
      return;
    }

    event.preventDefault();
    document.documentElement.classList.add(leavingClass);

    globalThis.setTimeout(() => {
      globalThis.location.assign(destination.href);
    }, transitionDuration);
  });
}

globalThis.addEventListener('pageshow', () => {
  document.documentElement.classList.remove(leavingClass);
});
