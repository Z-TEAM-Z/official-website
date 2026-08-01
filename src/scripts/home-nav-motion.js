import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const getHashId = (link) => {
  const href = link.getAttribute('href') || '';
  return href.startsWith('#') ? href.slice(1) : '';
};

export const bindSteadyNav = () => {
  const nav = document.querySelector('.main-nav');
  if (!(nav instanceof HTMLElement) || nav.dataset.navMotionReady === 'true') {
    return;
  }

  const links = gsap.utils.toArray(nav.querySelectorAll('a')).filter((link) => link instanceof HTMLAnchorElement);
  if (links.length === 0) {
    return;
  }

  nav.dataset.navMotionReady = 'true';

  let activeLink = null;

  const setActiveLink = (nextLink = null) => {
    activeLink = nextLink instanceof HTMLAnchorElement ? nextLink : null;

    for (const link of links) {
      const isActive = link === activeLink;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  };

  for (const link of links) {
    const id = getHashId(link);
    const section = id ? document.getElementById(id) : null;

    if (!section) {
      continue;
    }

    link.addEventListener('click', () => {
      setActiveLink(link);
    });

    ScrollTrigger.create({
      end: 'bottom 42%',
      onEnter: () => setActiveLink(link),
      onEnterBack: () => setActiveLink(link),
      onLeaveBack: () => {
        if (activeLink === link) {
          setActiveLink();
        }
      },
      refreshPriority: 58,
      start: 'top 58%',
      trigger: section,
    });
  }

  setActiveLink();
};
