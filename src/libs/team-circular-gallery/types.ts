import type { Mesh, Plane, Program, Renderer, Transform } from 'ogl';
import type { OGLRenderingContext } from 'ogl';

export interface GalleryItem {
  id: string;
  image?: string;
  name: string;
  role: string;
}

export interface GalleryOptions {
  bend: number;
  items: GalleryItem[];
  scrollEase: number;
  scrollSpeed: number;
}

export interface ScreenSize {
  height: number;
  width: number;
}

export interface ViewportSize {
  height: number;
  width: number;
}

export interface ScrollState {
  current: number;
  last: number;
  target: number;
}

export interface GalleryMediaOptions {
  bend: number;
  geometry: Plane;
  gl: OGLRenderingContext;
  index: number;
  item: GalleryItem;
  length: number;
  scene: Transform;
  screen: ScreenSize;
  viewport: ViewportSize;
}

export interface GalleryMediaLike {
  onResize: (screen?: ScreenSize, viewport?: ViewportSize) => void;
  update: (scroll: ScrollState, direction: ScrollDirection) => void;
  width: number;
}

export interface GalleryTextMesh {
  mesh: Mesh;
  program: Program;
}

export interface GalleryRuntime {
  camera?: unknown;
  gl?: OGLRenderingContext;
  renderer?: Renderer;
}

export type ScrollDirection = 'left' | 'right';
