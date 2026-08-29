export const setupHomeHeroField = (canvas: unknown, reduceMotion: boolean) => {
  if (!(canvas instanceof HTMLCanvasElement)) {
    return () => undefined;
  }

  const context = canvas.getContext('2d');
  if (!context) {
    return () => undefined;
  }

  let animationFrame = 0;
  let height = 0;
  let width = 0;
  let isVisible = true;
  const compactViewport = globalThis.matchMedia('(max-width: 680px)');
  let particleCount = compactViewport.matches ? 96 : 220;

  const resize = () => {
    const pixelRatioCap = compactViewport.matches ? 1.25 : 2;
    const ratio = Math.min(globalThis.devicePixelRatio || 1, pixelRatioCap);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    particleCount = compactViewport.matches ? 96 : 220;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const paint = (time: number) => {
    context.clearRect(0, 0, width, height);
    const centerX = width * 0.73;
    const centerY = height * 0.43;
    const radius = Math.max(width, height) * 0.56;
    const gradient = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    gradient.addColorStop(0, 'rgba(109, 196, 188, 0.28)');
    gradient.addColorStop(0.38, 'rgba(42, 91, 123, 0.18)');
    gradient.addColorStop(0.72, 'rgba(20, 31, 48, 0.08)');
    gradient.addColorStop(1, 'rgba(5, 7, 11, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    context.globalCompositeOperation = 'screen';
    for (let index = 0; index < particleCount; index += 1) {
      const seed = index * 47.293;
      const drift = reduceMotion ? 0 : time * 0.000_07;
      const normalizedX = (Math.sin(seed * 0.41 + drift * 4) + 1) / 2;
      const normalizedY = (Math.cos(seed * 1.31 - drift * 3) + 1) / 2;
      const x = width * (0.43 + normalizedX * 0.62) + Math.sin(seed + drift * 8) * 16;
      const y = height * (0.06 + normalizedY * 0.88) + Math.cos(seed * 0.7 + drift * 6) * 12;
      const distance = Math.hypot(x - centerX, y - centerY);
      const alpha = Math.max(0, 0.42 - (distance / radius) * 0.34);
      const size = index % 19 === 0 ? 2 : 0.8;
      context.fillStyle = index % 31 === 0 ? `rgba(255, 138, 116, ${alpha})` : `rgba(185, 231, 225, ${alpha})`;
      context.fillRect(x, y, size, size);
    }
    context.globalCompositeOperation = 'source-over';
  };

  const draw = (time: number) => {
    paint(time);
    if (!reduceMotion && isVisible) {
      animationFrame = requestAnimationFrame(draw);
    }
  };

  const visibilityObserver = new IntersectionObserver(([entry]) => {
    const wasVisible = isVisible;
    isVisible = Boolean(entry?.isIntersecting);
    if (isVisible && !wasVisible && !reduceMotion) {
      animationFrame = requestAnimationFrame(draw);
    }
    if (!isVisible) {
      cancelAnimationFrame(animationFrame);
    }
  });

  resize();
  paint(0);
  if (!reduceMotion) {
    visibilityObserver.observe(canvas);
    animationFrame = requestAnimationFrame(draw);
  }
  globalThis.addEventListener('resize', resize, { passive: true });

  return () => {
    globalThis.cancelAnimationFrame(animationFrame);
    visibilityObserver.disconnect();
    globalThis.removeEventListener('resize', resize);
  };
};
