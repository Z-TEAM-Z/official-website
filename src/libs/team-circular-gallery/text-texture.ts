import { Texture } from 'ogl';
import type { OGLRenderingContext } from 'ogl';

const TITLE_WIDTH = 1400;
const TITLE_HEIGHT = 176;
const META_WIDTH = 1200;
const META_HEIGHT = 120;
const MAX_DPR = 2;

const TITLE_TEXTURE_ASPECT = TITLE_WIDTH / TITLE_HEIGHT;
const META_TEXTURE_ASPECT = META_WIDTH / META_HEIGHT;

const resolveTitleSize = (headline: string) => {
  if (headline.length >= 16) {
    return 74;
  }

  if (headline.length >= 12) {
    return 82;
  }

  return 90;
};

const resolveMetaSize = (role: string) => {
  if (role.length >= 24) {
    return 34;
  }

  if (role.length >= 18) {
    return 39;
  }

  return 44;
};

const createCanvas = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  if (!context) {
    throw new Error('Could not create text texture.');
  }

  const ratio = Math.min(globalThis.devicePixelRatio || 1, MAX_DPR);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  context.scale(ratio, ratio);
  context.clearRect(0, 0, width, height);

  return { canvas, context };
};

export const createTitleTexture = (gl: OGLRenderingContext, headline: string, color = '#4b4747') => {
  const { canvas, context } = createCanvas(TITLE_WIDTH, TITLE_HEIGHT);
  const fontSize = resolveTitleSize(headline);

  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = color;
  context.font = `600 ${fontSize}px Georgia, "Times New Roman", "Noto Serif SC", "Songti SC", serif`;
  context.fillText(headline, TITLE_WIDTH / 2, TITLE_HEIGHT / 2 + 2);

  return new Texture(gl, {
    generateMipmaps: false,
    image: canvas,
  });
};

export const createMetaTexture = (gl: OGLRenderingContext, role: string, color = '#4b4747') => {
  const { canvas, context } = createCanvas(META_WIDTH, META_HEIGHT);
  const fontSize = resolveMetaSize(role);

  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = color;
  context.globalAlpha = 0.82;
  context.font = `600 ${fontSize}px "Segoe UI Variable Text", "Segoe UI", "Instrument Sans", Arial, sans-serif`;
  context.fillText(role, META_WIDTH / 2, META_HEIGHT / 2);

  return new Texture(gl, {
    generateMipmaps: false,
    image: canvas,
  });
};

export { META_TEXTURE_ASPECT, TITLE_TEXTURE_ASPECT };
