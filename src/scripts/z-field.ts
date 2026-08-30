const vertexShaderSource = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const fragmentShaderSource = `
  precision highp float;
  uniform sampler2D u_mask;
  uniform vec2 u_resolution;
  uniform float u_time;
  varying vec2 v_uv;

  float hash21(vec2 coordinates) {
    coordinates = fract(coordinates * vec2(123.34, 456.21));
    coordinates += dot(coordinates, coordinates + 45.32);
    return fract(coordinates.x * coordinates.y);
  }
  float valueNoise(vec2 coordinates) {
    vec2 cell = floor(coordinates);
    vec2 local = fract(coordinates);
    local = local * local * (3.0 - 2.0 * local);
    return mix(mix(hash21(cell), hash21(cell + vec2(1.0, 0.0)), local.x), mix(hash21(cell + vec2(0.0, 1.0)), hash21(cell + 1.0), local.x), local.y);
  }
  float fbm(vec2 coordinates) {
    float result = 0.0;
    float amplitude = 0.52;
    for (int octave = 0; octave < 4; octave++) {
      result += valueNoise(coordinates) * amplitude;
      coordinates = coordinates * 2.03 + vec2(17.2, -11.7);
      amplitude *= 0.5;
    }
    return result;
  }
  float liquidHeight(vec2 coordinates, float time) {
    vec2 turbulence = vec2(fbm(coordinates * 1.8 + vec2(time * 0.12, -time * 0.07)), fbm(coordinates * 1.8 + vec2(-time * 0.09, time * 0.11)));
    vec2 warpedCoordinates = coordinates + (turbulence - 0.5) * 1.12;
    float broadFlow = fbm(warpedCoordinates * 2.15 + vec2(-time * 0.1, time * 0.065));
    float mineralDetail = fbm(warpedCoordinates * 7.5 - vec2(time * 0.21, time * 0.15));
    return broadFlow * 0.78 + mineralDetail * 0.32 + sin((warpedCoordinates.x * 5.1 + warpedCoordinates.y * 3.2) + time * 0.62) * 0.11;
  }
  float erodedMask(vec2 coordinates, vec2 texel) {
    vec2 offset = texel * 1.75;
    float center = texture2D(u_mask, coordinates).a;
    float horizontal = min(
      texture2D(u_mask, coordinates + vec2(offset.x, 0.0)).a,
      texture2D(u_mask, coordinates - vec2(offset.x, 0.0)).a
    );
    float vertical = min(
      texture2D(u_mask, coordinates + vec2(0.0, offset.y)).a,
      texture2D(u_mask, coordinates - vec2(0.0, offset.y)).a
    );
    return min(center, min(horizontal, vertical));
  }
  void main() {
    float mask = texture2D(u_mask, v_uv).a;
    vec2 texel = 1.0 / u_resolution;
    float roundedMask = smoothstep(0.18, 0.74, mask);
    if (roundedMask < 0.002) discard;
    float time = u_time;
    vec2 point = v_uv - 0.5;
    point.x *= u_resolution.x / u_resolution.y;
    vec2 materialCoordinates = point * 2.05;
    float height = liquidHeight(materialCoordinates, time);
    float sampleDistance = 0.014;
    vec3 normal = normalize(vec3((height - liquidHeight(materialCoordinates + vec2(sampleDistance, 0.0), time)) * 6.6, (height - liquidHeight(materialCoordinates + vec2(0.0, sampleDistance), time)) * 6.6, 0.78));
    vec3 lightDirection = normalize(vec3(cos(time * 0.48) * 0.62, 0.34 + sin(time * 0.36) * 0.42, 0.95));
    float diffuse = max(dot(normal, lightDirection), 0.0);
    float specular = pow(max(dot(reflect(-lightDirection, normal), vec3(0.0, 0.0, 1.0)), 0.0), 24.0);
    float colorFlow = smoothstep(0.24, 1.0, height + diffuse * 0.22);
    vec3 cyan = vec3(0.10, 0.86, 0.90);
    vec3 color = mix(vec3(0.0, 0.035, 0.20), vec3(0.012, 0.145, 0.83), colorFlow);
    color = mix(color, cyan, smoothstep(0.66, 1.02, height + diffuse * 0.36));
    color *= 0.57 + diffuse * 0.75;
    color += vec3(0.20, 0.92, 1.0) * specular * 1.24;
    float pixelNoise = hash21(floor(gl_FragCoord.xy));
    float insetMask = erodedMask(v_uv, texel);
    float innerEdge = (1.0 - smoothstep(0.08, 0.62, insetMask)) * smoothstep(0.04, 0.46, roundedMask);
    float edgeRetention = mix(1.0, step(pixelNoise, 0.76), innerEdge);
    float alpha = roundedMask * edgeRetention;
    color = mix(color, vec3(0.12, 0.90, 0.94), innerEdge * 0.14);
    gl_FragColor = vec4(max(color + (pixelNoise - 0.5) * 0.20, vec3(0.0)), alpha);
  }
`;

interface MaterialRenderer {
  draw: (time: number) => void;
  resize: (width: number, height: number, pixelRatio: number) => void;
}

function createShader(context: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = context.createShader(type);
  if (!shader) {
    return null;
  }
  context.shaderSource(shader, source);
  context.compileShader(shader);
  if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
    context.deleteShader(shader);
    return null;
  }
  return shader;
}
function paintItalicMask(mask: HTMLCanvasElement, pixelRatio: number) {
  const context = mask.getContext('2d');
  const glyph = document.createElement('canvas');
  glyph.width = mask.width;
  glyph.height = mask.height;
  const glyphContext = glyph.getContext('2d');
  if (!context || !glyphContext) {
    return;
  }
  const width = mask.width / pixelRatio;
  const height = mask.height / pixelRatio;
  glyphContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  glyphContext.clearRect(0, 0, width, height);
  glyphContext.fillStyle = '#ffffff';
  const fontSize = Math.min(height * 0.9, width * 0.82);
  glyphContext.font = `italic 700 ${fontSize}px Georgia, 'Times New Roman', serif`;
  glyphContext.textAlign = 'center';
  glyphContext.textBaseline = 'middle';
  glyphContext.fillText('Z', width * 0.49, height * 0.49);

  const rounding = Math.max(5, Math.min(width, height) * 0.012);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, width, height);
  context.filter = `blur(${rounding}px)`;
  context.drawImage(glyph, 0, 0, width, height);
  context.filter = 'none';
}

function createMaterialRenderer(canvas: HTMLCanvasElement): MaterialRenderer | null {
  const context = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true });
  if (!context) {
    return null;
  }
  const vertexShader = createShader(context, context.VERTEX_SHADER, vertexShaderSource);
  const fragmentShader = createShader(context, context.FRAGMENT_SHADER, fragmentShaderSource);
  const program = context.createProgram();
  if (!vertexShader || !fragmentShader || !program) {
    return null;
  }
  context.attachShader(program, vertexShader);
  context.attachShader(program, fragmentShader);
  context.linkProgram(program);
  context.deleteShader(vertexShader);
  context.deleteShader(fragmentShader);
  if (!context.getProgramParameter(program, context.LINK_STATUS)) {
    context.deleteProgram(program);
    return null;
  }

  const positionLocation = context.getAttribLocation(program, 'a_position');
  const resolutionLocation = context.getUniformLocation(program, 'u_resolution');
  const timeLocation = context.getUniformLocation(program, 'u_time');
  const maskLocation = context.getUniformLocation(program, 'u_mask');
  const buffer = context.createBuffer();
  const texture = context.createTexture();
  const mask = document.createElement('canvas');
  if (positionLocation < 0 || !resolutionLocation || !timeLocation || !maskLocation || !buffer || !texture) {
    context.deleteProgram(program);
    return null;
  }

  context.bindBuffer(context.ARRAY_BUFFER, buffer);
  context.bufferData(
    context.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    context.STATIC_DRAW,
  );
  context.bindTexture(context.TEXTURE_2D, texture);
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MIN_FILTER, context.LINEAR);
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MAG_FILTER, context.LINEAR);
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_S, context.CLAMP_TO_EDGE);
  context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_T, context.CLAMP_TO_EDGE);

  return {
    resize(width, height, pixelRatio) {
      canvas.width = Math.max(1, Math.floor(width * pixelRatio));
      canvas.height = Math.max(1, Math.floor(height * pixelRatio));
      mask.width = canvas.width;
      mask.height = canvas.height;
      paintItalicMask(mask, pixelRatio);
      context.viewport(0, 0, canvas.width, canvas.height);
      context.pixelStorei(context.UNPACK_FLIP_Y_WEBGL, true);
      context.bindTexture(context.TEXTURE_2D, texture);
      context.texImage2D(context.TEXTURE_2D, 0, context.RGBA, context.RGBA, context.UNSIGNED_BYTE, mask);
    },
    draw(time) {
      context.clearColor(0, 0, 0, 0);
      context.clear(context.COLOR_BUFFER_BIT);
      context.useProgram(program);
      context.bindBuffer(context.ARRAY_BUFFER, buffer);
      context.enableVertexAttribArray(positionLocation);
      context.vertexAttribPointer(positionLocation, 2, context.FLOAT, false, 0, 0);
      context.activeTexture(context.TEXTURE0);
      context.bindTexture(context.TEXTURE_2D, texture);
      context.uniform1i(maskLocation, 0);
      context.uniform2f(resolutionLocation, canvas.width, canvas.height);
      context.uniform1f(timeLocation, time * 0.001);
      context.drawArrays(context.TRIANGLES, 0, 6);
    },
  };
}

const activeFields = new Map<HTMLElement, () => void>();

const initialize = () => {
  for (const field of document.querySelectorAll<HTMLElement>('[data-z-field]')) {
    if (activeFields.has(field)) {
      continue;
    }

    const canvas = field.querySelector<HTMLCanvasElement>('[data-z-field-canvas]');
    if (!(canvas instanceof HTMLCanvasElement) || !(canvas.parentElement instanceof HTMLElement)) {
      continue;
    }
    const visual = canvas.parentElement;
    const renderer = createMaterialRenderer(canvas);
    if (!renderer) {
      continue;
    }
    const reduceMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pixelRatio = Math.min(
      globalThis.devicePixelRatio || 1,
      globalThis.matchMedia('(max-width: 680px)').matches ? 1.25 : 1.5,
    );
    let animationFrame = 0;
    let isVisible = true;
    const draw = (time: number) => {
      animationFrame = 0;
      renderer.draw(time);
      if (!reduceMotion && isVisible && !document.hidden) {
        animationFrame = requestAnimationFrame(draw);
      }
    };
    const startAnimation = () => {
      if (!reduceMotion && isVisible && !document.hidden && !animationFrame) {
        animationFrame = requestAnimationFrame(draw);
      }
    };
    const stopAnimation = () => {
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    };
    const resize = () => {
      renderer.resize(visual.clientWidth, visual.clientHeight, pixelRatio);
      renderer.draw(0);
    };
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = Boolean(entry?.isIntersecting);
      if (!isVisible) {
        stopAnimation();
        return;
      }
      startAnimation();
    });
    const resizeObserver = new ResizeObserver(resize);
    const syncDocumentVisibility = () => {
      if (document.hidden) {
        stopAnimation();
        return;
      }
      startAnimation();
    };

    resize();
    observer.observe(visual);
    resizeObserver.observe(visual);
    document.addEventListener('visibilitychange', syncDocumentVisibility);
    startAnimation();

    activeFields.set(field, () => {
      stopAnimation();
      document.removeEventListener('visibilitychange', syncDocumentVisibility);
      observer.disconnect();
      resizeObserver.disconnect();
      activeFields.delete(field);
    });
  }
};

const cleanup = () => {
  for (const dispose of activeFields.values()) {
    dispose();
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize, { once: true });
} else {
  initialize();
}
document.addEventListener('astro:page-load', initialize);
document.addEventListener('astro:before-swap', cleanup);
globalThis.addEventListener('pagehide', cleanup, { once: true });
