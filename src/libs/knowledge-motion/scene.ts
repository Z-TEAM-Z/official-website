import { Camera, Plane, Renderer, Transform } from 'ogl';
import { KnowledgeCardPlane } from './card-plane';
import type { CardLayout, GridTarget, SceneOptions } from './types';

const CAMERA_Z = 15;
const MAX_DPR = 1.75;
const TAU = Math.PI * 2;

const clamp = (value: number, min = 0, max = 1) => Math.min(Math.max(value, min), max);
const mix = (from: number, to: number, progress: number) => from + (to - from) * progress;
const smoothStep = (value: number) => {
  const x = clamp(value);
  return x * x * (3 - 2 * x);
};
const smootherStep = (value: number) => {
  const x = clamp(value);
  return x * x * x * (x * (x * 6 - 15) + 10);
};

export class KnowledgeMotionScene {
  private readonly camera: Camera;
  private readonly canvas: HTMLCanvasElement;
  private readonly cards: KnowledgeCardPlane[];
  private readonly geometry: Plane;
  private readonly grid: HTMLElement;
  private readonly renderer: Renderer;
  private readonly scene: Transform;
  private readonly resizeObserver: ResizeObserver;

  private active = false;
  private frame = 0;
  private gridTargets: GridTarget[] = [];
  private height = 1;
  private progress = 0;
  private viewportHeight = 1;
  private viewportWidth = 1;
  private width = 1;

  public static async create(options: SceneOptions): Promise<KnowledgeMotionScene> {
    await document.fonts.ready;
    return new KnowledgeMotionScene(options);
  }

  private constructor({ canvas, grid, items }: SceneOptions) {
    this.canvas = canvas;
    this.grid = grid;
    const initialWidth = Math.max(canvas.clientWidth, 1);
    const initialHeight = Math.max(canvas.clientHeight, 1);
    this.renderer = new Renderer({
      alpha: true,
      antialias: true,
      canvas,
      dpr: Math.min(globalThis.devicePixelRatio || 1, MAX_DPR),
      height: initialHeight,
      powerPreference: 'high-performance',
      width: initialWidth,
    });
    this.restoreResponsiveCanvasSize();

    const { gl } = this.renderer;
    gl.clearColor(0, 0, 0, 0);
    this.camera = new Camera(gl);
    this.camera.fov = 45;
    this.camera.position.z = CAMERA_Z;
    this.scene = new Transform();
    this.geometry = new Plane(gl, { heightSegments: 18, widthSegments: 28 });
    this.cards = items.map((item, index) => new KnowledgeCardPlane(gl, this.geometry, this.scene, item, index));
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.canvas);
    this.resize();
    this.renderOnce();
  }

  public destroy(): void {
    this.active = false;
    globalThis.cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
  }

  public resize(): void {
    this.width = Math.max(this.canvas.clientWidth, 1);
    this.height = Math.max(this.canvas.clientHeight, 1);
    this.renderer.setSize(this.width, this.height);
    this.restoreResponsiveCanvasSize();
    this.camera.perspective({ aspect: this.width / this.height });

    const fov = (this.camera.fov * Math.PI) / 180;
    this.viewportHeight = 2 * Math.tan(fov / 2) * this.camera.position.z;
    this.viewportWidth = this.viewportHeight * this.camera.aspect;
    this.readGridTargets();
    this.renderOnce();
  }

  public setActive(active: boolean): void {
    this.active = active;

    if (active && this.progress < 0.945) {
      this.startRendering();
      return;
    }

    if (!active) {
      globalThis.cancelAnimationFrame(this.frame);
    }
  }

  public setProgress(progress: number): void {
    this.progress = clamp(progress);

    if (this.active && this.progress < 0.945) {
      this.startRendering();
    } else {
      globalThis.cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.renderOnce();
    }
  }

  private readGridTargets(): void {
    const canvasRect = this.canvas.getBoundingClientRect();
    const cardElements = [...this.grid.querySelectorAll<HTMLElement>('[data-knowledge-card]')];

    this.gridTargets = cardElements.map((element) => {
      const rect = element.getBoundingClientRect();
      const centerX = rect.left - canvasRect.left + rect.width / 2;
      const centerY = rect.top - canvasRect.top + rect.height / 2;

      return {
        height: (rect.height / this.height) * this.viewportHeight,
        width: (rect.width / this.width) * this.viewportWidth,
        x: (centerX / this.width - 0.5) * this.viewportWidth,
        y: -(centerY / this.height - 0.5) * this.viewportHeight,
      };
    });
  }

  private getLayout(index: number, time: number): CardLayout {
    const target = this.gridTargets[index] ?? { height: 2.4, width: 3.8, x: 0, y: 0 };
    const ribbonHead = smoothStep(clamp((this.progress - 0.018) / 0.72));
    const ribbonSpacing = 0.078;
    const rawTrackProgress = ribbonHead - index * ribbonSpacing;
    const entranceBlend = smoothStep(clamp(rawTrackProgress / 0.08));
    const ascentProgress = clamp(rawTrackProgress * entranceBlend);
    const settleProgress = smootherStep(clamp((this.progress - 0.56) / 0.3));
    const appearance = smoothStep(clamp((rawTrackProgress + 0.055) / 0.13));
    const windWeight = (1 - settleProgress) ** 2;
    const phaseSpan = TAU * 1.3;
    const theta = (ascentProgress - 0.48) * phaseSpan;
    const radiusPulse = Math.sin(ascentProgress * Math.PI);
    const helixRadius = this.viewportWidth * (0.25 + radiusPulse * 0.055);
    const helixCenterX = this.viewportWidth * 0.105;
    const helixDepth = Math.min(this.viewportWidth * 0.62, 6.8);
    const helixX = helixCenterX + Math.sin(theta) * helixRadius;
    const helixY =
      mix(-this.viewportHeight * 0.42, this.viewportHeight * 0.18, ascentProgress) +
      Math.sin(theta) * this.viewportHeight * 0.13;
    const helixZ = Math.cos(theta) * helixDepth - 0.12;
    const radialX = helixX - helixCenterX;
    const radialZ = helixZ + 0.12;
    let ribbonYaw = Math.atan2(radialX, radialZ);

    if (ribbonYaw > Math.PI / 2) {
      ribbonYaw -= Math.PI;
    } else if (ribbonYaw < -Math.PI / 2) {
      ribbonYaw += Math.PI;
    }

    ribbonYaw *= 0.72;

    const radiusDerivative = Math.cos(ascentProgress * Math.PI) * Math.PI * this.viewportWidth * 0.04;
    const tangentX = Math.cos(theta) * phaseSpan * helixRadius + Math.sin(theta) * radiusDerivative;
    const tangentY = this.viewportHeight * (0.6 + Math.cos(theta) * 0.13);
    const tangentZ = -Math.sin(theta) * phaseSpan * helixDepth;
    const ribbonSlope = clamp(
      Math.atan2(tangentY, Math.max(Math.hypot(tangentX, tangentZ), 0.001)) * Math.sign(tangentX || 1),
      -0.18,
      0.18,
    );
    const queueRelease = smoothStep(clamp(rawTrackProgress / 0.14));
    const queueWeight = (1 - queueRelease) ** 2;
    const queueX = -index * this.viewportWidth * 0.046 * queueWeight;
    const queueY = -index * this.viewportHeight * 0.074 * queueWeight;
    const windPhase = time * 0.34 + ascentProgress * 2.4;
    const windX = Math.sin(windPhase) * this.viewportWidth * 0.006 * windWeight;
    const windY = Math.sin(time * 0.43 + ascentProgress * 1.65) * this.viewportHeight * 0.009 * windWeight;
    const windRotation = Math.sin(time * 0.28 + ascentProgress * 2.1) * 0.018 * windWeight;
    const pathArc = Math.sin(settleProgress * Math.PI);
    const curveX = Math.cos(theta) * this.viewportWidth * 0.03 * pathArc;
    const curveY = Math.sin(theta) * this.viewportHeight * 0.02 * pathArc;
    const flightWidth = Math.min(this.viewportWidth * 0.257, this.viewportHeight * 0.531);
    const flightHeight = flightWidth / (1200 / 760);
    const sideExposure = Math.abs(ribbonYaw) / (Math.PI / 2);
    const ribbonBend = (0.05 + sideExposure * 0.16) * windWeight;
    const ribbonTwist = (Math.sin(theta) * 0.12 + Math.sin(windPhase) * 0.025) * windWeight;
    const queueRotation = -0.065 + index * 0.01;
    const flightRotation = mix(queueRotation, ribbonSlope, ascentProgress) + windRotation;

    return {
      bend: ribbonBend,
      height: mix(flightHeight, target.height, settleProgress),
      opacity: 0.05 + appearance * 0.95,
      rotationX: mix(Math.sin(theta) * 0.075, 0, settleProgress),
      rotationY: mix(ribbonYaw, 0, settleProgress),
      rotationZ: mix(flightRotation, 0, settleProgress),
      twist: mix(ribbonTwist, 0, settleProgress),
      width: mix(flightWidth, target.width, settleProgress),
      x: mix(helixX + queueX + windX, target.x, settleProgress) + curveX,
      y: mix(helixY + queueY + windY, target.y, settleProgress) + curveY,
      z: mix(helixZ, 0, settleProgress),
    };
  }

  private renderFrame = (timestamp: number): void => {
    this.frame = 0;
    this.render(timestamp / 1000);

    if (this.active && this.progress < 0.945) {
      this.frame = globalThis.requestAnimationFrame(this.renderFrame);
    }
  };

  private renderOnce(): void {
    this.render(globalThis.performance.now() / 1000);
  }

  private render(time: number): void {
    this.cards.forEach((card, index) => card.setLayout(this.getLayout(index, time), time));
    this.renderer.render({ camera: this.camera, scene: this.scene });
  }

  private restoreResponsiveCanvasSize(): void {
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
  }

  private startRendering(): void {
    if (this.frame) {
      return;
    }

    this.frame = globalThis.requestAnimationFrame(this.renderFrame);
  }
}
