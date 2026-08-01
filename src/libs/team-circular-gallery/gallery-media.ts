import { Mesh, Plane, Program, Texture, Transform } from 'ogl';
import { imageFragmentShader, imageVertexShader, textFragmentShader, textVertexShader } from './shaders';
import { META_TEXTURE_ASPECT, TITLE_TEXTURE_ASPECT, createMetaTexture, createTitleTexture } from './text-texture';
import { clamp, normalizePath } from './utils';
import type {
  GalleryMediaOptions,
  GalleryTextMesh,
  ScreenSize,
  ScrollDirection,
  ScrollState,
  ViewportSize,
} from './types';

const SOURCE_WIDTH = 700;
const SOURCE_HEIGHT = 900;
const BASE_PADDING = 2;

export class GalleryMedia {
  private readonly bend: number;
  private extra = 0;
  private readonly geometry: Plane;
  private readonly group: Transform;
  private readonly image: string;
  private readonly index: number;
  private readonly length: number;
  private readonly metaText: GalleryTextMesh;
  private readonly nameText: GalleryTextMesh;
  private readonly plane: Mesh;
  private readonly program: Program;
  private screen: ScreenSize;
  private viewport: ViewportSize;
  public width = 0;
  private widthTotal = 0;
  private x = 0;

  public constructor({ bend, geometry, gl, index, item, length, scene, screen, viewport }: GalleryMediaOptions) {
    this.bend = bend;
    this.geometry = geometry;
    this.image = normalizePath(item.image);
    this.index = index;
    this.length = length;
    this.screen = screen;
    this.viewport = viewport;
    this.group = new Transform();
    this.group.setParent(scene);
    this.program = this.createImageProgram(gl);
    this.plane = new Mesh(gl, { geometry: this.geometry, program: this.program });
    this.plane.setParent(this.group);
    this.metaText = this.createTextMesh(gl, createMetaTexture(gl, item.role, '#2d2925'));
    this.nameText = this.createTextMesh(gl, createTitleTexture(gl, item.name, '#211d19'));
    this.metaText.mesh.setParent(this.group);
    this.nameText.mesh.setParent(this.group);
    this.loadImage();
    this.onResize();
  }

  public onResize(screen = this.screen, viewport = this.viewport): void {
    this.screen = screen;
    this.viewport = viewport;

    const scale = this.screen.height / 1640;
    this.plane.scale.y = (this.viewport.height * (SOURCE_HEIGHT * scale)) / this.screen.height;
    this.plane.scale.x = (this.viewport.width * (SOURCE_WIDTH * scale)) / this.screen.width;
    this.program.uniforms.uPlaneSize.value = [this.plane.scale.x, this.plane.scale.y];
    this.layoutText();

    this.width = this.plane.scale.x + BASE_PADDING;
    this.widthTotal = this.width * this.length;
    this.x = this.width * this.index;
  }

  public update(scroll: ScrollState, direction: ScrollDirection): void {
    this.group.position.x = this.x - scroll.current - this.extra;
    this.applyBend();

    const speed = scroll.current - scroll.last;
    this.program.uniforms.uTime.value += 0.04;
    this.program.uniforms.uSpeed.value = speed;

    this.wrap(direction);
  }

  private applyBend(): void {
    const { x } = this.group.position;
    const halfViewport = this.viewport.width * 0.5;
    const bend = Math.abs(this.bend);
    const stageLift = (clamp(this.screen.height * 0.028, 12, 24) / this.screen.height) * this.viewport.height;

    if (bend <= 0.0001) {
      this.group.position.y = -stageLift;
      this.group.rotation.z = 0;
      return;
    }

    const radius = (halfViewport * halfViewport + bend * bend) / (2 * bend);
    const effectiveX = Math.min(Math.abs(x), halfViewport);
    const arc = radius - Math.sqrt(Math.max(radius * radius - effectiveX * effectiveX, 0));
    const angle = Math.asin(clamp(effectiveX / radius, 0, 1));

    if (this.bend > 0) {
      this.group.position.y = -arc - stageLift;
      this.group.rotation.z = -Math.sign(x) * angle;
      return;
    }

    this.group.position.y = arc - stageLift;
    this.group.rotation.z = Math.sign(x) * angle;
  }

  private createImageProgram(gl: GalleryMediaOptions['gl']): Program {
    const texture = new Texture(gl, { generateMipmaps: true });

    return new Program(gl, {
      depthTest: false,
      depthWrite: false,
      fragment: imageFragmentShader,
      transparent: true,
      uniforms: {
        tMap: { value: texture },
        uImageSize: { value: [900, 1200] },
        uPlaneSize: { value: [1, 1] },
        uSpeed: { value: 0 },
        uTime: { value: Math.random() * 100 },
      },
      vertex: imageVertexShader,
    });
  }

  private createTextMesh(gl: GalleryMediaOptions['gl'], texture: Texture): GalleryTextMesh {
    const geometry = new Plane(gl);
    const program = new Program(gl, {
      depthTest: false,
      depthWrite: false,
      fragment: textFragmentShader,
      transparent: true,
      uniforms: {
        tMap: { value: texture },
        uOpacity: { value: 1 },
      },
      vertex: textVertexShader,
    });
    const mesh = new Mesh(gl, { geometry, program });

    return { mesh, program };
  }

  private loadImage(): void {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    image.onload = () => {
      this.program.uniforms.tMap.value.image = image;
      this.program.uniforms.uImageSize.value = [image.naturalWidth, image.naturalHeight];
    };
    image.src = this.image;
  }

  private layoutText(): void {
    const roleWidth = this.plane.scale.x * 0.94;
    const roleHeight = roleWidth / META_TEXTURE_ASPECT;
    const nameWidth = this.plane.scale.x * 1.08;
    const nameHeight = nameWidth / TITLE_TEXTURE_ASPECT;
    const imageGap = this.plane.scale.y * 0.058;
    const lineGap = this.plane.scale.y * 0.024;

    this.metaText.mesh.scale.x = roleWidth;
    this.metaText.mesh.scale.y = roleHeight;
    this.metaText.mesh.position.x = 0;
    this.metaText.mesh.position.y = -this.plane.scale.y * 0.5 - imageGap - roleHeight * 0.5;

    this.nameText.mesh.scale.x = nameWidth;
    this.nameText.mesh.scale.y = nameHeight;
    this.nameText.mesh.position.x = 0;
    this.nameText.mesh.position.y = this.metaText.mesh.position.y - roleHeight * 0.5 - lineGap - nameHeight * 0.5;
  }

  private wrap(direction: ScrollDirection): void {
    const planeOffset = this.plane.scale.x * 0.5;
    const viewportOffset = this.viewport.width * 0.5;
    const isBefore = this.group.position.x + planeOffset < -viewportOffset;
    const isAfter = this.group.position.x - planeOffset > viewportOffset;

    if (direction === 'right' && isBefore) {
      this.extra -= this.widthTotal;
    }

    if (direction === 'left' && isAfter) {
      this.extra += this.widthTotal;
    }
  }
}
