export const cardVertexShader = `
  precision highp float;

  attribute vec3 position;
  attribute vec2 uv;

  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  uniform float uBend;
  uniform float uTime;
  uniform float uTwist;

  varying vec2 vUv;
  varying float vRibbonShade;

  void main() {
    vUv = uv;

    vec3 p = position;
    float across = uv.x - 0.5;
    float vertical = uv.y - 0.5;
    float arc = across * 3.14159265;
    float curve = 1.0 - cos(arc);
    float crossWave = sin(arc);

    p.z += curve * uBend;
    p.z += crossWave * vertical * uTwist;
    p.y += crossWave * uTwist * 0.08;
    p.z += sin(uv.x * 6.2831853 + uv.y * 1.7 + uTime * 0.42) * abs(uBend) * 0.008;

    vRibbonShade = 1.0 - curve * min(abs(uBend) * 0.16, 0.16);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const cardFragmentShader = `
  precision highp float;

  uniform sampler2D tMap;
  uniform float uOpacity;

  varying vec2 vUv;
  varying float vRibbonShade;

  void main() {
    vec2 textureUv = vUv;

    if (!gl_FrontFacing) {
      textureUv.x = 1.0 - textureUv.x;
    }

    vec4 color = texture2D(tMap, textureUv);

    if (color.a < 0.02) {
      discard;
    }

    gl_FragColor = vec4(color.rgb * vRibbonShade, color.a * uOpacity);
  }
`;
