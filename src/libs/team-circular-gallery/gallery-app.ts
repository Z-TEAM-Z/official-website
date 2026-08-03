/* eslint-disable max-lines */
import { Camera, Plane, Renderer, Transform } from 'ogl';
import { GalleryMedia } from './gallery-media';
import type { GalleryItem, GalleryOptions, ScreenSize, ScrollDirection, ScrollState, ViewportSize } from './types';
import { fallbackItems, lerp } from './utils';

const CAMERA_Z = 20;
const MAX_DPR = 2;
const SNAP_DELAY_MS = 200;

export class GalleryApp {
  private readonly bend: number;
  private readonly camera: Camera;
  private readonly container: HTMLElement;
  private readonly geometry: Plane;
  private readonly interactionRoot: HTMLElement;
  private readonly items: GalleryItem[];
  private readonly renderer: Renderer;
  private readonly scene: Transform;
  private readonly scrollEase: number;
  private readonly scrollSpeed: number;

  private checkTimer = 0;
  private isDragging = false;
  private isRendering = false;
  private medias: GalleryMedia[] = [];
  private pointerStart = 0;
  private raf = 0;
  private screen: ScreenSize = { height: 1, width: 1 };
  private scroll: ScrollState = { current: 0, last: 0, target: 0 };
  private scrollStart = 0;
  private viewport: ViewportSize = { height: 1, width: 1 };

  public constructor(container: HTMLElement, { bend, items, scrollEase, scrollSpeed }: GalleryOptions) {
    this.bend = bend;
    this.container = container;
    this.interactionRoot = this.container.closest('.team-field, .team-ring-scene') ?? this.container;
    this.items = items.length > 0 ? items : fallbackItems;
    this.scrollEase = scrollEase;
    this.scrollSpeed = scrollSpeed;

    this.renderer = new Renderer({
      alpha: true,
      antialias: true,
      dpr: Math.min(globalThis.devicePixelRatio || 1, MAX_DPR),
    });

    const { gl } = this.renderer;

    gl.clearColor(0, 0, 0, 0);

    this.camera = new Camera(gl);
    this.camera.fov = 45;
    this.camera.position.z = CAMERA_Z;

    this.scene = new Transform();
    this.geometry = new Plane(gl, { heightSegments: 50, widthSegments: 100 });

    this.container.append(this.renderer.gl.canvas);
    this.container.tabIndex = 0;

    this.interactionRoot.dataset.teamScrollState ||= 'idle';

    this.onResize();
    this.createMedias();
    this.addEventListeners();
    this.setRenderingActive(true);

    globalThis.setTimeout(() => {
      this.container.dataset.ready = 'true';
    }, 120);
  }

  public destroy(): void {
    this.setRenderingActive(false);
    globalThis.clearTimeout(this.checkTimer);
    this.removeEventListeners();
    this.renderer.gl.canvas.remove();
    delete this.container.dataset.ready;
  }

  public setRenderingActive(active: boolean): void {
    if (active === this.isRendering) {
      return;
    }

    this.isRendering = active;

    if (active) {
      this.update();
      return;
    }

    globalThis.cancelAnimationFrame(this.raf);
  }

  private addEventListeners(): void {
    globalThis.addEventListener('resize', this.handleResize);
    this.container.addEventListener('mousedown', this.handlePointerDown);
    globalThis.addEventListener('mousemove', this.handlePointerMove);
    globalThis.addEventListener('mouseup', this.handlePointerUp);
    this.container.addEventListener('touchstart', this.handlePointerDown, { passive: true });
    this.container.addEventListener('touchmove', this.handlePointerMove, { passive: true });
    this.container.addEventListener('touchend', this.handlePointerUp);
    this.container.addEventListener('keydown', this.handleKeyDown);
  }

  private createMedias(): void {
    const repeatedItems = [...this.items, ...this.items];
    const { gl } = this.renderer;

    this.medias = repeatedItems.map(
      (item, index) =>
        new GalleryMedia({
          bend: this.bend,
          geometry: this.geometry,
          gl,
          index,
          item,
          length: repeatedItems.length,
          scene: this.scene,
          screen: this.screen,
          viewport: this.viewport,
        }),
    );
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.scroll.target += this.scrollSpeed * 5;
      this.scheduleSnap();
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.scroll.target -= this.scrollSpeed * 5;
      this.scheduleSnap();
    }
  };

  private handlePointerDown = (event: MouseEvent | TouchEvent): void => {
    this.isDragging = true;
    this.scrollStart = this.scroll.current;
    this.pointerStart = 'touches' in event ? event.touches[0].clientX : event.clientX;
  };

  private handlePointerMove = (event: MouseEvent | TouchEvent): void => {
    if (!this.isDragging) {
      return;
    }

    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    const distance = (this.pointerStart - clientX) * (this.scrollSpeed * 0.025);
    this.scroll.target = this.scrollStart + distance;
  };

  private handlePointerUp = (): void => {
    if (!this.isDragging) {
      return;
    }

    this.isDragging = false;
    this.snapToNearest();
  };

  private handleResize = (): void => {
    this.onResize();
  };

  private onResize(): void {
    this.screen = {
      height: Math.max(this.container.clientHeight, 1),
      width: Math.max(this.container.clientWidth, 1),
    };
    this.renderer.setSize(this.screen.width, this.screen.height);
    this.camera.perspective({ aspect: this.screen.width / this.screen.height });

    const fov = (this.camera.fov * Math.PI) / 180;
    const height = 2 * Math.tan(fov / 2) * this.camera.position.z;
    const width = height * this.camera.aspect;

    this.viewport = { height, width };

    this.medias.forEach((media) => media.onResize(this.screen, this.viewport));
  }

  private removeEventListeners(): void {
    globalThis.removeEventListener('resize', this.handleResize);
    this.container.removeEventListener('mousedown', this.handlePointerDown);
    globalThis.removeEventListener('mousemove', this.handlePointerMove);
    globalThis.removeEventListener('mouseup', this.handlePointerUp);
    this.container.removeEventListener('touchstart', this.handlePointerDown);
    this.container.removeEventListener('touchmove', this.handlePointerMove);
    this.container.removeEventListener('touchend', this.handlePointerUp);
    this.container.removeEventListener('keydown', this.handleKeyDown);
  }

  private scheduleSnap(): void {
    globalThis.clearTimeout(this.checkTimer);
    this.checkTimer = globalThis.setTimeout(() => this.snapToNearest(), SNAP_DELAY_MS);
  }

  private snapToNearest(): void {
    const [first] = this.medias;

    if (!first) {
      return;
    }

    const itemIndex = Math.round(Math.abs(this.scroll.target) / first.width);
    const item = first.width * itemIndex;
    this.scroll.target = this.scroll.target < 0 ? -item : item;
  }

  private update = (): void => {
    if (!this.isRendering) {
      return;
    }

    this.scroll.current = lerp(this.scroll.current, this.scroll.target, this.scrollEase);

    const direction: ScrollDirection = this.scroll.current > this.scroll.last ? 'right' : 'left';

    this.medias.forEach((media) => media.update(this.scroll, direction));
    this.renderer.render({ camera: this.camera, scene: this.scene });

    this.scroll.last = this.scroll.current;
    this.raf = globalThis.requestAnimationFrame(this.update);
  };
}
