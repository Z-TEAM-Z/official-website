import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const fragmentOffsets = [
  { x: -14, y: 12 },
  { x: 16, y: -9 },
];

const enhance = (heading: HTMLElement) => {
  const fragments = [...heading.querySelectorAll<HTMLElement>('[data-home-smoke-fragment]')];
  const ghosts = [...heading.querySelectorAll<HTMLElement>('.zhome-principles__smoke-ghost')];
  const text = [...heading.querySelectorAll<HTMLElement>('.zhome-principles__smoke-text')];

  if (fragments.length === 0 || fragments.length !== ghosts.length || text.length !== ghosts.length) {
    return () => undefined;
  }

  heading.classList.add('is-smoke-enhanced');

  gsap.set(ghosts, {
    autoAlpha: 0,
    filter: 'blur(22px)',
    scale: 1.06,
    x: (index) => fragmentOffsets[index % fragmentOffsets.length].x * 1.7,
    y: (index) => fragmentOffsets[index % fragmentOffsets.length].y * 1.7,
  });

  gsap.set(text, {
    autoAlpha: 0,
    filter: 'blur(13px)',
    x: (index) => fragmentOffsets[index % fragmentOffsets.length].x,
    y: (index) => fragmentOffsets[index % fragmentOffsets.length].y,
  });

  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      end: 'top 22%',
      invalidateOnRefresh: true,
      scrub: 0.95,
      start: 'top 76%',
      trigger: heading,
    },
  });

  timeline
    .to(
      ghosts,
      {
        autoAlpha: 0.44,
        duration: 0.58,
        filter: 'blur(13px)',
        scale: 1.025,
        stagger: 0.045,
        x: (index) => fragmentOffsets[index % fragmentOffsets.length].x * 0.45,
        y: (index) => fragmentOffsets[index % fragmentOffsets.length].y * 0.45,
      },
      0,
    )
    .to(
      text,
      {
        autoAlpha: 1,
        duration: 0.9,
        filter: 'blur(0px)',
        stagger: 0.05,
        x: 0,
        y: 0,
      },
      0.27,
    )
    .to(
      ghosts,
      {
        autoAlpha: 0.13,
        duration: 0.68,
        filter: 'blur(7px)',
        scale: 1,
        stagger: 0.035,
        x: 0,
        y: 0,
      },
      0.72,
    );

  ScrollTrigger.refresh();

  return () => {
    timeline.scrollTrigger?.kill();
    timeline.kill();
    heading.classList.remove('is-smoke-enhanced');
    gsap.set([...ghosts, ...text], { clearProps: 'all' });
  };
};

export const initializeHomePhilosophySmoke = (root: HTMLElement) => {
  for (const heading of root.querySelectorAll<HTMLElement>('[data-home-philosophy-smoke]')) {
    const media = gsap.matchMedia();
    media.add(
      {
        desktop: '(min-width: 768px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { desktop, reduceMotion } = context.conditions ?? {};

        if (!desktop || reduceMotion) {
          heading.classList.add('is-smoke-static');
          return () => heading.classList.remove('is-smoke-static');
        }

        return enhance(heading);
      },
    );
  }
};
