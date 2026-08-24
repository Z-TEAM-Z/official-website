import { Mesh, Program, Texture, Transform } from 'ogl';
import type { OGLRenderingContext, Plane } from 'ogl';
import type { KnowledgeMotionItem } from '@/data/knowledge-motion-items';
import { createCardTexture } from './card-texture';
import { cardFragmentShader, cardVertexShader } from './shaders';
import type { CardLayout } from './types';

export class KnowledgeCardPlane {
  private readonly group: Transform;
  private readonly mesh: Mesh;
  private readonly program: Program;

  public constructor(
    gl: OGLRenderingContext,
    geometry: Plane,
    scene: Transform,
    item: KnowledgeMotionItem,
    index: number,
  ) {
    const texture = new Texture(gl, {
      generateMipmaps: true,
      image: createCardTexture(item, index),
      premultiplyAlpha: true,
    });

    this.program = new Program(gl, {
      cullFace: null,
      depthTest: true,
      depthWrite: true,
      fragment: cardFragmentShader,
      transparent: true,
      uniforms: {
        tMap: { value: texture },
        uBend: { value: 0 },
        uOpacity: { value: 1 },
        uTime: { value: 0 },
        uTwist: { value: 0 },
      },
      vertex: cardVertexShader,
    });

    this.group = new Transform();
    this.group.setParent(scene);
    this.mesh = new Mesh(gl, { geometry, program: this.program });
    this.mesh.setParent(this.group);
  }

  public setLayout(layout: CardLayout, time: number): void {
    this.group.position.x = layout.x;
    this.group.position.y = layout.y;
    this.group.position.z = layout.z;
    this.group.rotation.x = layout.rotationX;
    this.group.rotation.y = layout.rotationY;
    this.group.rotation.z = layout.rotationZ;
    this.mesh.scale.x = layout.width;
    this.mesh.scale.y = layout.height;
    this.program.uniforms.uBend.value = layout.bend;
    this.program.uniforms.uOpacity.value = layout.opacity;
    this.program.uniforms.uTime.value = time;
    this.program.uniforms.uTwist.value = layout.twist ?? 0;
  }
}
