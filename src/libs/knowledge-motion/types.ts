import type { KnowledgeMotionItem } from '@/data/knowledge-motion-items';

export interface CardLayout {
  bend: number;
  height: number;
  opacity: number;
  rotationX: number;
  rotationY: number;
  rotationZ: number;
  twist: number;
  width: number;
  x: number;
  y: number;
  z: number;
}

export interface GridTarget {
  height: number;
  width: number;
  x: number;
  y: number;
}

export interface SceneOptions {
  canvas: HTMLCanvasElement;
  grid: HTMLElement;
  items: KnowledgeMotionItem[];
}
