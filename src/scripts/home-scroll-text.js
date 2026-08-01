import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const WORD_SPLIT_PATTERN = /(\s+)/u;

const normalizeText = (text) => text.replace(/\s+/gu, ' ').trim();

const prepareScrollRevealText = (element) => {
  if (!(element instanceof HTMLElement)) {
    return [];
  }

  if (!element.dataset.scrollRevealSource) {
    element.dataset.scrollRevealSource = normalizeText(element.textContent || '');
  }

  if (element.dataset.scrollRevealPrepared === 'true') {
    return gsap.utils.toArray(element.querySelectorAll('.scroll-reveal-word'));
  }

  const sourceText = element.dataset.scrollRevealSource;
  const fragment = document.createDocumentFragment();

  for (const segment of sourceText.split(WORD_SPLIT_PATTERN)) {
    if (!segment) {
      continue;
    }

    if (/^\s+$/u.test(segment)) {
      fragment.append(document.createTextNode(segment));
      continue;
    }

    const word = document.createElement('span');
    word.className = 'scroll-reveal-word';
    word.textContent = segment;
    fragment.append(word);
  }

  element.replaceChildren(fragment);
  element.dataset.scrollRevealPrepared = 'true';

  return gsap.utils.toArray(element.querySelectorAll('.scroll-reveal-word'));
};

const resolveRevealConfig = (element) => {
  const kind = element.dataset.scrollReveal || 'copy';

  if (kind === 'headline') {
    return {
      baseOpacity: 0.42,
      blur: 2.5,
      end: 'top 44%',
      stagger: 0.026,
      start: 'top 88%',
      y: 10,
    };
  }

  if (kind === 'footer') {
    return {
      baseOpacity: 0.46,
      blur: 2,
      end: 'top 56%',
      stagger: 0.018,
      start: 'top 94%',
      y: 8,
    };
  }

  return {
    baseOpacity: 0.4,
    blur: 2,
    end: 'top 50%',
    stagger: 0.018,
    start: 'top 90%',
    y: 9,
  };
};

export const buildScrollTextReveal = ({ reduceMotion = false } = {}) => {
  const elements = gsap.utils.toArray('[data-scroll-reveal]');

  for (const [index, element] of elements.entries()) {
    if (!(element instanceof HTMLElement)) {
      continue;
    }

    const words = prepareScrollRevealText(element);

    if (words.length === 0) {
      continue;
    }

    if (reduceMotion) {
      gsap.set(words, { autoAlpha: 1, clearProps: 'filter,transform,visibility' });
      continue;
    }

    const config = resolveRevealConfig(element);

    gsap.fromTo(
      words,
      {
        autoAlpha: config.baseOpacity,
        filter: `blur(${config.blur}px)`,
        y: config.y,
      },
      {
        autoAlpha: 1,
        ease: 'none',
        filter: 'blur(0px)',
        stagger: config.stagger,
        y: 0,
        scrollTrigger: {
          end: config.end,
          invalidateOnRefresh: true,
          refreshPriority: 44 + index,
          scrub: 1.15,
          start: config.start,
          trigger: element,
        },
      },
    );
  }
};
