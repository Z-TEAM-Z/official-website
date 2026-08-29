import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { registerRouteCleanup } from './route-lifecycle.ts';

gsap.registerPlugin(ScrollTrigger);

const initialize = () => {
  const page = document.querySelector('[data-zhome]');
  const teamLoop = page?.querySelector('[data-avatar-loop]');
  const teamRails = teamLoop ? gsap.utils.toArray('[data-avatar-rail]', teamLoop) : [];
  const teamCenter = teamLoop?.querySelector('.avatar-loop-stage__center');

  if (
    !(teamLoop instanceof HTMLElement) ||
    teamRails.length === 0 ||
    teamLoop.dataset.scrollLifecycleReady === 'true'
  ) {
    return;
  }

  teamLoop.dataset.scrollLifecycleReady = 'true';
  const media = gsap.matchMedia();

  media.add(
    {
      desktop: '(min-width: 681px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { desktop, reduceMotion } = context.conditions;
      if (!desktop || reduceMotion) {
        return;
      }

      teamLoop.dataset.scrollMotion = 'true';
      const createTeamScrollTrigger = () => ({
        trigger: teamLoop,
        start: 'top bottom',
        end: 'bottom top',
        invalidateOnRefresh: true,
        scrub: 1,
      });

      teamRails.forEach((rail) => {
        const direction = rail.classList.contains('avatar-loop-rail--north') ? 1 : -1;
        gsap.to(rail, {
          '--avatar-loop-scroll-x': `${direction * 84}px`,
          ease: 'none',
          scrollTrigger: createTeamScrollTrigger(),
        });
      });

      if (teamCenter instanceof HTMLElement) {
        gsap.to(teamCenter, {
          yPercent: -6,
          scale: 1.03,
          ease: 'none',
          scrollTrigger: createTeamScrollTrigger(),
        });
      }

      return () => teamLoop.removeAttribute('data-scroll-motion');
    },
  );

  registerRouteCleanup(() => {
    media.revert();
    delete teamLoop.dataset.scrollLifecycleReady;
  });
};

document.addEventListener('astro:page-load', initialize);
initialize();
