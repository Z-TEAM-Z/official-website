/* eslint-disable max-lines */

const CHARACTER_SET = ' .:-=+*#%@';
const FONT_STACK = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
interface AsciifyOptions {
  columns?: number;
  fontSize?: number;
  lineHeight?: number;
  brightness?: number;
  contrast?: number;
  invert?: boolean;
  colorMode?: 'full' | 'gray';
  characterSet?: string;
  backgroundColor?: string;
  foregroundColor?: string;
  fontFamily?: string;
  hoverStrength?: number;
  hoverRadius?: number;
  hoverEffect?: 'repel' | 'attract' | 'glitchText';
  hoverColor?: string;
}
interface AsciiPoint {
  brightness: number;
  color: [number, number, number];
  x: number;
  y: number;
}
function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum);
}
function hashPoint(index: number): number {
  const value = Math.sin(index * 12.9898 + 78.233) * 43_758.5453;
  return value - Math.floor(value);
}
function getCharacterIndex(
  brightness: number,
  characterSetLength: number,
  brightnessAdjustment: number,
  contrast: number,
  invert: boolean,
  isGlitch: boolean,
  influence: number,
  pointIndex: number,
): number {
  const adjustedBrightness = invert ? 1 - brightness : brightness;
  const normalizedBrightness = clamp((adjustedBrightness - 0.5) * contrast + 0.5 + brightnessAdjustment, 0, 1);
  let characterIndex = Math.min(Math.floor(normalizedBrightness * characterSetLength), characterSetLength - 1);
  if (isGlitch && influence > 0.02) {
    const glitchIndex = Math.floor(hashPoint(pointIndex + 991) * characterSetLength);
    characterIndex = Math.round(characterIndex * (1 - influence * 0.7) + glitchIndex * influence * 0.7);
  }
  return clamp(characterIndex, 0, characterSetLength - 1);
}
function resolveRequestedColumns(columns: number | undefined): number | undefined {
  if (columns === undefined) {
    return undefined;
  }
  return clamp(Math.round(columns), 48, 480);
}
function getBaseColor(
  colorMode: AsciifyOptions['colorMode'],
  pointColor: [number, number, number],
  foregroundColor: [number, number, number],
): [number, number, number] {
  return colorMode === 'gray' ? foregroundColor : pointColor;
}
function hexToRgb(color: string): [number, number, number] {
  const normalized = color.replace('#', '');
  const value =
    normalized.length === 3
      ? normalized
          .split('')
          .map((digit) => `${digit}${digit}`)
          .join('')
      : normalized;
  const parsed = Number.parseInt(value, 16);
  if (!Number.isFinite(parsed)) {
    return [160, 232, 255];
  }
  return [(parsed >> 16) & 255, (parsed >> 8) & 255, parsed & 255];
}
function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.fetchPriority = 'high';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Unable to load ASCII source: ${source}`));
    image.src = source;
  });
}
function sampleImage(
  image: HTMLImageElement,
  columns: number,
  rows: number,
  cellWidth: number,
  lineHeight: number,
): AsciiPoint[] {
  const sourceCanvas = document.createElement('canvas');
  sourceCanvas.width = columns;
  sourceCanvas.height = rows;
  const sourceContext = sourceCanvas.getContext('2d', { willReadFrequently: true });

  if (!sourceContext) {
    return [];
  }

  sourceContext.imageSmoothingEnabled = true;
  sourceContext.imageSmoothingQuality = 'high';
  sourceContext.drawImage(image, 0, 0, columns, rows);
  const pixels = sourceContext.getImageData(0, 0, columns, rows).data;
  const points: AsciiPoint[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const index = (row * columns + column) * 4;
      const alpha = pixels[index + 3] / 255;
      const brightness = (0.299 * pixels[index] + 0.587 * pixels[index + 1] + 0.114 * pixels[index + 2]) / 255;

      points.push({
        brightness: brightness * alpha,
        color: [pixels[index], pixels[index + 1], pixels[index + 2]],
        x: (column + 0.5) * cellWidth,
        y: (row + 0.5) * lineHeight,
      });
    }
  }

  return points;
}
export function asciify(
  source: string,
  canvas: HTMLCanvasElement,
  config: { options?: AsciifyOptions } = {},
): () => void {
  const options = config.options ?? {};
  const requestedColumns = resolveRequestedColumns(options.columns);
  const requestedFontSize = clamp(options.fontSize ?? 9, 5, 32);
  const requestedLineHeight = clamp(options.lineHeight ?? requestedFontSize, 5, 40);
  const brightnessAdjustment = clamp(options.brightness ?? 0, -1, 1);
  const contrast = clamp(options.contrast ?? 1, 0, 3);
  const invert = options.invert ?? false;
  const characterSet = options.characterSet?.length ? options.characterSet : CHARACTER_SET;
  const backgroundColor = options.backgroundColor ?? '#05070d';
  const foregroundColor = hexToRgb(options.foregroundColor ?? '#dce6f3');
  const fontFamily = options.fontFamily ?? FONT_STACK;
  const hoverStrength = clamp(options.hoverStrength ?? 0, 0, 1);
  const hoverRadius = clamp(options.hoverRadius ?? 0.15, 0.01, 1);
  const hoverEffect = options.hoverEffect ?? 'repel';
  const hoverColor = hexToRgb(options.hoverColor ?? '#a0e8ff');
  const context = canvas.getContext('2d');
  if (!context) {
    return () => undefined;
  }

  let animationFrame = 0;
  let disposed = false;
  let pointerX = -1;
  let pointerY = -1;
  let points: AsciiPoint[] = [];
  let image: HTMLImageElement | null = null;
  let cssHeight = 0;
  let cssWidth = 0;
  let columns = requestedColumns ?? 0;
  let cellWidth = 0;
  let pixelRatio = 1;

  const resize = (): void => {
    if (!image) {
      return;
    }

    const displayWidth = Math.max(
      canvas.parentElement?.getBoundingClientRect().width ?? 0,
      canvas.getBoundingClientRect().width,
    );
    if (displayWidth <= 0) {
      return;
    }
    const imageRatio = image.naturalWidth / image.naturalHeight;
    cssWidth = Math.round(displayWidth);
    cssHeight = Math.round(cssWidth / imageRatio);
    columns = requestedColumns ?? clamp(Math.round(cssWidth / (requestedFontSize * 0.6)), 48, 320);
    pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      globalThis.matchMedia('(max-width: 680px)').matches ? 1.25 : 1.5,
    );

    canvas.width = Math.round(cssWidth * pixelRatio);
    canvas.height = Math.round(cssHeight * pixelRatio);
    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    cellWidth = cssWidth / columns;
    const rows = Math.max(1, Math.round(cssHeight / requestedLineHeight));
    points = sampleImage(image, columns, rows, cellWidth, requestedLineHeight);
  };

  const render = (): void => {
    if (disposed) {
      return;
    }

    context.clearRect(0, 0, cssWidth, cssHeight);
    context.fillStyle = backgroundColor;
    context.fillRect(0, 0, cssWidth, cssHeight);
    context.font = `${requestedFontSize}px ${fontFamily}`;
    context.textBaseline = 'middle';
    context.textAlign = 'center';

    points.forEach((point, pointIndex) => {
      const normalizedX = point.x / cssWidth;
      const normalizedY = point.y / cssHeight;
      const deltaX = normalizedX - pointerX;
      const deltaY = normalizedY - pointerY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      const influence = distance < hoverRadius ? (1 - distance / hoverRadius) * hoverStrength : 0;
      const direction = hoverEffect === 'attract' ? -1 : 1;
      const isGlitch = hoverEffect === 'glitchText';
      const offset = isGlitch ? influence * cellWidth * 0.7 : influence * cellWidth * 2.4 * direction;
      const angle = distance > 0 ? Math.atan2(deltaY, deltaX) : 0;
      const glitchOffset = isGlitch ? (hashPoint(pointIndex) - 0.5) * influence * cellWidth * 1.4 : 0;
      const x = Math.round((point.x + Math.cos(angle) * offset + glitchOffset) * pixelRatio) / pixelRatio;
      const y = Math.round((point.y + Math.sin(angle) * offset) * pixelRatio) / pixelRatio;
      const characterIndex = getCharacterIndex(
        point.brightness,
        characterSet.length,
        brightnessAdjustment,
        contrast,
        invert,
        isGlitch,
        influence,
        pointIndex,
      );
      const character = characterSet[characterIndex] ?? ' ';

      if (character === ' ') {
        return;
      }

      const colorMix = influence;
      const baseColor = getBaseColor(options.colorMode, point.color, foregroundColor);
      const red = Math.round(baseColor[0] + (hoverColor[0] - baseColor[0]) * colorMix);
      const green = Math.round(baseColor[1] + (hoverColor[1] - baseColor[1]) * colorMix);
      const blue = Math.round(baseColor[2] + (hoverColor[2] - baseColor[2]) * colorMix);
      context.fillStyle = `rgb(${red} ${green} ${blue})`;
      context.fillText(character, x, y);
    });

    canvas.classList.add('is-ready');

    animationFrame = 0;
  };

  const handlePointerMove = (event: PointerEvent): void => {
    const bounds = canvas.getBoundingClientRect();
    pointerX = (event.clientX - bounds.left) / bounds.width;
    pointerY = (event.clientY - bounds.top) / bounds.height;
    if (!animationFrame) {
      animationFrame = requestAnimationFrame(render);
    }
  };

  const resetPointer = (): void => {
    pointerX = -1;
    pointerY = -1;
    if (!animationFrame) {
      animationFrame = requestAnimationFrame(render);
    }
  };

  const handleResize = (): void => {
    resize();
    if (!animationFrame) {
      animationFrame = requestAnimationFrame(render);
    }
  };
  const resizeObserver = new ResizeObserver(handleResize);

  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerleave', resetPointer);
  if (canvas.parentElement) {
    resizeObserver.observe(canvas.parentElement);
  }
  window.addEventListener('resize', handleResize);
  loadImage(source)
    .then((loadedImage) => {
      if (disposed) {
        return;
      }

      image = loadedImage;
      handleResize();
      requestAnimationFrame(handleResize);
    })
    .catch(() => undefined);

  return (): void => {
    disposed = true;
    cancelAnimationFrame(animationFrame);
    canvas.removeEventListener('pointermove', handlePointerMove);
    canvas.removeEventListener('pointerleave', resetPointer);
    window.removeEventListener('resize', handleResize);
    resizeObserver?.disconnect();
  };
}
