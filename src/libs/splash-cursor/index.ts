/* eslint-disable complexity, max-lines */

interface SplashCursorColor {
  r: number;
  g: number;
  b: number;
}

interface SplashCursorOptions {
  SIM_RESOLUTION?: number;
  DYE_RESOLUTION?: number;
  DENSITY_DISSIPATION?: number;
  VELOCITY_DISSIPATION?: number;
  PRESSURE?: number;
  PRESSURE_ITERATIONS?: number;
  CURL?: number;
  SPLAT_RADIUS?: number;
  SPLAT_FORCE?: number;
  COLOR_UPDATE_SPEED?: number;
  COLOR?: string;
  RAINBOW_MODE?: boolean;
}

interface PointerState {
  x: number;
  y: number;
  previousX: number;
  previousY: number;
  deltaX: number;
  deltaY: number;
  moved: boolean;
  initialized: boolean;
  color: SplashCursorColor;
}

type GL = WebGLRenderingContext | WebGL2RenderingContext;

interface TextureFormat {
  internalFormat: number;
  format: number;
}

interface WebGLExtensions {
  formatRGBA: TextureFormat;
  halfFloatTexType: number;
  supportLinearFiltering: boolean;
}

interface FrameBuffer {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
}

interface DoubleFrameBuffer {
  read: FrameBuffer;
  write: FrameBuffer;
  width: number;
  height: number;
}

interface RenderProgram {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
}

const vertexShaderSource = `
  precision highp float;
  attribute vec2 aPosition;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform vec2 texelSize;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const splatShaderSource = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform float aspectRatio;
  uniform vec2 point;
  uniform vec3 color;
  uniform float radius;
  void main() {
    vec2 offset = vUv - point;
    offset.x *= aspectRatio;
    vec3 splat = exp(-dot(offset, offset) / radius) * color;
    vec3 base = texture2D(uTarget, vUv).rgb;
    gl_FragColor = vec4(base + splat, 1.0);
  }
`;

const advectionShaderSource = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 texelSize;
  uniform float dt;
  uniform float dissipation;
  void main() {
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    vec2 coordinate = vUv - velocity * texelSize * dt;
    gl_FragColor = texture2D(uSource, coordinate) / (1.0 + dissipation * dt);
  }
`;

const divergenceShaderSource = `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  void main() {
    float L = texture2D(uVelocity, vL).x;
    float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y;
    float B = texture2D(uVelocity, vB).y;
    gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
  }
`;

const curlShaderSource = `
  precision highp float;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  void main() {
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
  }
`;

const vorticityShaderSource = `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform float curl;
  uniform float dt;
  void main() {
    float L = abs(texture2D(uCurl, vL).x);
    float R = abs(texture2D(uCurl, vR).x);
    float T = abs(texture2D(uCurl, vT).x);
    float B = abs(texture2D(uCurl, vB).x);
    float C = texture2D(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(T - B, R - L);
    force /= length(force) + 0.0001;
    force *= curl * C;
    vec2 velocity = texture2D(uVelocity, vUv).xy + force * dt;
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

const pressureShaderSource = `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    float divergence = texture2D(uDivergence, vUv).x;
    gl_FragColor = vec4((L + R + T + B - divergence) * 0.25, 0.0, 0.0, 1.0);
  }
`;

const clearShaderSource = `
  precision mediump float;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float value;
  void main() {
    gl_FragColor = value * texture2D(uTexture, vUv);
  }
`;

const gradientShaderSource = `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

const displayShaderSource = `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uTexture;
  void main() {
    vec3 color = texture2D(uTexture, vUv).rgb;
    vec3 L = texture2D(uTexture, vL).rgb;
    vec3 R = texture2D(uTexture, vR).rgb;
    vec3 T = texture2D(uTexture, vT).rgb;
    vec3 B = texture2D(uTexture, vB).rgb;
    vec3 dx = R - L;
    vec3 dy = T - B;
    vec3 normal = normalize(vec3(dx.r + dy.r, dx.g + dy.g, length(vec2(dx.b, dy.b)) + 0.0001));
    float light = clamp(dot(normal, vec3(0.0, 0.0, 1.0)) + 0.7, 0.7, 1.0);
    color *= light;
    gl_FragColor = vec4(color, max(max(color.r, color.g), color.b));
  }
`;

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(Math.max(value, minimum), maximum);
}

function hexToColor(value: string): SplashCursorColor {
  const normalized = value.replace('#', '').trim();
  const expanded =
    normalized.length === 3
      ? normalized
          .split('')
          .map((digit) => `${digit}${digit}`)
          .join('')
      : normalized;
  const parsed = Number.parseInt(expanded, 16);
  if (!Number.isFinite(parsed)) {
    return { r: 0.18, g: 0.48, b: 0.62 };
  }
  return {
    r: ((parsed >> 16) & 255) / 255,
    g: ((parsed >> 8) & 255) / 255,
    b: (parsed & 255) / 255,
  };
}

function compileShader(gl: GL, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) {
    return null;
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: GL, fragmentSource: string): RenderProgram | null {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertexShader || !fragmentShader) {
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    return null;
  }
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const uniformCount = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let index = 0; index < uniformCount; index += 1) {
    const info = gl.getActiveUniform(program, index);
    if (info) {
      uniforms[info.name] = gl.getUniformLocation(program, info.name);
    }
  }
  return { program, uniforms };
}

function getSupportedFormat(gl: GL, internalFormat: number, format: number, type: number): TextureFormat | null {
  const texture = gl.createTexture();
  const frameBuffer = gl.createFramebuffer();
  if (!texture || !frameBuffer) {
    return null;
  }
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, frameBuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  const supported = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.deleteTexture(texture);
  gl.deleteFramebuffer(frameBuffer);
  return supported ? { internalFormat, format } : null;
}

function getExtensions(gl: GL, isWebGL2: boolean): WebGLExtensions | null {
  const webgl2 = gl as WebGL2RenderingContext;
  const halfFloat = isWebGL2 ? null : gl.getExtension('OES_texture_half_float');
  const halfFloatTexType = isWebGL2 ? webgl2.HALF_FLOAT : halfFloat?.HALF_FLOAT_OES;
  if (!halfFloatTexType) {
    return null;
  }
  if (isWebGL2) {
    gl.getExtension('EXT_color_buffer_float');
    const formatRGBA = getSupportedFormat(gl, webgl2.RGBA16F, gl.RGBA, halfFloatTexType);
    if (!formatRGBA) {
      return null;
    }
    return {
      formatRGBA,
      halfFloatTexType,
      supportLinearFiltering: Boolean(gl.getExtension('OES_texture_float_linear')),
    };
  }
  const formatRGBA = getSupportedFormat(gl, gl.RGBA, gl.RGBA, halfFloatTexType);
  if (!formatRGBA) {
    return null;
  }
  return {
    formatRGBA,
    halfFloatTexType,
    supportLinearFiltering: Boolean(gl.getExtension('OES_texture_half_float_linear')),
  };
}

function createFrameBuffer(
  gl: GL,
  width: number,
  height: number,
  textureFormat: TextureFormat,
  textureType: number,
  filtering: number,
): FrameBuffer {
  const texture = gl.createTexture();
  const framebuffer = gl.createFramebuffer();
  if (!texture || !framebuffer) {
    throw new Error('Unable to create Splash Cursor frame buffer.');
  }
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtering);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtering);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    textureFormat.internalFormat,
    width,
    height,
    0,
    textureFormat.format,
    textureType,
    null,
  );
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { texture, framebuffer, width, height };
}

function createDoubleFrameBuffer(
  gl: GL,
  width: number,
  height: number,
  textureFormat: TextureFormat,
  textureType: number,
  filtering: number,
): DoubleFrameBuffer {
  return {
    read: createFrameBuffer(gl, width, height, textureFormat, textureType, filtering),
    write: createFrameBuffer(gl, width, height, textureFormat, textureType, filtering),
    width,
    height,
  };
}

function deleteFrameBuffer(gl: GL, target: FrameBuffer): void {
  gl.deleteTexture(target.texture);
  gl.deleteFramebuffer(target.framebuffer);
}

function deleteDoubleFrameBuffer(gl: GL, target: DoubleFrameBuffer): void {
  deleteFrameBuffer(gl, target.read);
  deleteFrameBuffer(gl, target.write);
}

function swap(target: DoubleFrameBuffer): void {
  const current = target.read;
  target.read = target.write;
  target.write = current;
}

function getResolution(canvas: HTMLCanvasElement, resolution: number): { width: number; height: number } {
  const aspectRatio = Math.max(canvas.clientWidth, 1) / Math.max(canvas.clientHeight, 1);
  const base = Math.max(32, Math.round(resolution));
  return aspectRatio > 1
    ? { width: Math.round(base * aspectRatio), height: base }
    : { width: base, height: Math.round(base / Math.max(aspectRatio, 0.1)) };
}

export function createSplashCursor(canvas: HTMLCanvasElement, options: SplashCursorOptions = {}): () => void {
  const contextOptions = { alpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false };
  const gl = (canvas.getContext('webgl2', contextOptions) ??
    canvas.getContext('webgl', contextOptions) ??
    canvas.getContext('experimental-webgl', contextOptions)) as GL | null;
  if (!gl) {
    return () => undefined;
  }
  const extensions = getExtensions(gl, gl instanceof WebGL2RenderingContext);
  if (!extensions) {
    return () => undefined;
  }

  const config = {
    SIM_RESOLUTION: options.SIM_RESOLUTION ?? 128,
    DYE_RESOLUTION: options.DYE_RESOLUTION ?? 1440,
    DENSITY_DISSIPATION: options.DENSITY_DISSIPATION ?? 3.5,
    VELOCITY_DISSIPATION: options.VELOCITY_DISSIPATION ?? 2,
    PRESSURE: options.PRESSURE ?? 0.1,
    PRESSURE_ITERATIONS: options.PRESSURE_ITERATIONS ?? 20,
    CURL: options.CURL ?? 3,
    SPLAT_RADIUS: options.SPLAT_RADIUS ?? 0.2,
    SPLAT_FORCE: options.SPLAT_FORCE ?? 6000,
    COLOR_UPDATE_SPEED: options.COLOR_UPDATE_SPEED ?? 10,
    COLOR: options.COLOR ?? '#35799e',
    RAINBOW_MODE: options.RAINBOW_MODE ?? false,
  };
  if (!extensions.supportLinearFiltering) {
    config.DYE_RESOLUTION = 256;
  }
  const pointer: PointerState = {
    x: 0.5,
    y: 0.5,
    previousX: 0.5,
    previousY: 0.5,
    deltaX: 0,
    deltaY: 0,
    moved: false,
    initialized: false,
    color: hexToColor(config.COLOR),
  };
  const programs = {
    splat: createProgram(gl, splatShaderSource),
    advection: createProgram(gl, advectionShaderSource),
    divergence: createProgram(gl, divergenceShaderSource),
    curl: createProgram(gl, curlShaderSource),
    vorticity: createProgram(gl, vorticityShaderSource),
    clear: createProgram(gl, clearShaderSource),
    pressure: createProgram(gl, pressureShaderSource),
    gradient: createProgram(gl, gradientShaderSource),
    display: createProgram(gl, displayShaderSource),
  };
  if (Object.values(programs).some((program) => program === null)) {
    return () => undefined;
  }
  const quad = gl.createBuffer();
  if (!quad) {
    return () => undefined;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

  let velocity: DoubleFrameBuffer;
  let dye: DoubleFrameBuffer;
  let divergence: FrameBuffer;
  let curl: FrameBuffer;
  let pressure: DoubleFrameBuffer;
  let animationFrame = 0;
  let disposed = false;
  let lastTime = performance.now();
  let colorTimer = 0;
  let canvasWidth = 1;
  let canvasHeight = 1;
  let buffersInitialized = false;

  const bindProgram = (program: RenderProgram): void => {
    gl.useProgram(program.program);
    const position = gl.getAttribLocation(program.program, 'aPosition');
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  };
  const setTexture = (program: RenderProgram, name: string, texture: WebGLTexture, unit: number): void => {
    const location = program.uniforms[name];
    if (location) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(location, unit);
    }
  };
  const setFloat = (program: RenderProgram, name: string, value: number): void => {
    const location = program.uniforms[name];
    if (location) {
      gl.uniform1f(location, value);
    }
  };
  const setVector2 = (program: RenderProgram, name: string, x: number, y: number): void => {
    const location = program.uniforms[name];
    if (location) {
      gl.uniform2f(location, x, y);
    }
  };
  const setVector3 = (program: RenderProgram, name: string, color: SplashCursorColor): void => {
    const location = program.uniforms[name];
    if (location) {
      gl.uniform3f(location, color.r, color.g, color.b);
    }
  };
  const blit = (target: FrameBuffer | null): void => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
    gl.viewport(0, 0, target?.width ?? canvasWidth, target?.height ?? canvasHeight);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };
  const setTexelSize = (program: RenderProgram, target: FrameBuffer | DoubleFrameBuffer): void => {
    setVector2(program, 'texelSize', 1 / target.width, 1 / target.height);
  };
  const initializeBuffers = (): void => {
    if (buffersInitialized) {
      deleteDoubleFrameBuffer(gl, velocity);
      deleteDoubleFrameBuffer(gl, dye);
      deleteFrameBuffer(gl, divergence);
      deleteFrameBuffer(gl, curl);
      deleteDoubleFrameBuffer(gl, pressure);
    }
    const sim = getResolution(canvas, config.SIM_RESOLUTION);
    const dyeSize = getResolution(canvas, config.DYE_RESOLUTION);
    const filtering = extensions.supportLinearFiltering ? gl.LINEAR : gl.NEAREST;
    velocity = createDoubleFrameBuffer(
      gl,
      sim.width,
      sim.height,
      extensions.formatRGBA,
      extensions.halfFloatTexType,
      filtering,
    );
    dye = createDoubleFrameBuffer(
      gl,
      dyeSize.width,
      dyeSize.height,
      extensions.formatRGBA,
      extensions.halfFloatTexType,
      filtering,
    );
    divergence = createFrameBuffer(
      gl,
      sim.width,
      sim.height,
      extensions.formatRGBA,
      extensions.halfFloatTexType,
      gl.NEAREST,
    );
    curl = createFrameBuffer(gl, sim.width, sim.height, extensions.formatRGBA, extensions.halfFloatTexType, gl.NEAREST);
    pressure = createDoubleFrameBuffer(
      gl,
      sim.width,
      sim.height,
      extensions.formatRGBA,
      extensions.halfFloatTexType,
      gl.NEAREST,
    );
    buffersInitialized = true;
  };
  const resize = (): void => {
    const nextWidth = Math.max(1, Math.floor(canvas.clientWidth * Math.min(globalThis.devicePixelRatio || 1, 1.25)));
    const nextHeight = Math.max(1, Math.floor(canvas.clientHeight * Math.min(globalThis.devicePixelRatio || 1, 1.25)));
    if (nextWidth === canvasWidth && nextHeight === canvasHeight) {
      return;
    }
    canvasWidth = nextWidth;
    canvasHeight = nextHeight;
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    initializeBuffers();
  };
  const splat = (x: number, y: number, dx: number, dy: number, color: SplashCursorColor): void => {
    const program = programs.splat as RenderProgram;
    bindProgram(program);
    setFloat(program, 'aspectRatio', canvasWidth / canvasHeight);
    setVector2(program, 'point', x, y);
    const aspectRatio = canvasWidth / canvasHeight;
    setFloat(program, 'radius', Math.max((config.SPLAT_RADIUS / 100) * Math.max(aspectRatio, 1), 0.0001));
    setTexture(program, 'uTarget', velocity.read.texture, 0);
    setVector3(program, 'color', { r: dx, g: dy, b: 0 });
    blit(velocity.write);
    swap(velocity);
    setTexture(program, 'uTarget', dye.read.texture, 0);
    setVector3(program, 'color', color);
    blit(dye.write);
    swap(dye);
  };
  const step = (dt: number): void => {
    const advection = programs.advection as RenderProgram;
    bindProgram(advection);
    setTexelSize(advection, velocity);
    setFloat(advection, 'dt', dt);
    setFloat(advection, 'dissipation', config.VELOCITY_DISSIPATION);
    setTexture(advection, 'uVelocity', velocity.read.texture, 0);
    setTexture(advection, 'uSource', velocity.read.texture, 1);
    blit(velocity.write);
    swap(velocity);
    setTexelSize(advection, dye);
    setFloat(advection, 'dissipation', config.DENSITY_DISSIPATION);
    setTexture(advection, 'uVelocity', velocity.read.texture, 0);
    setTexture(advection, 'uSource', dye.read.texture, 1);
    blit(dye.write);
    swap(dye);

    const curlProgram = programs.curl as RenderProgram;
    bindProgram(curlProgram);
    setTexelSize(curlProgram, curl);
    setTexture(curlProgram, 'uVelocity', velocity.read.texture, 0);
    blit(curl);

    const vorticity = programs.vorticity as RenderProgram;
    bindProgram(vorticity);
    setTexelSize(vorticity, velocity);
    setFloat(vorticity, 'curl', config.CURL);
    setFloat(vorticity, 'dt', dt);
    setTexture(vorticity, 'uVelocity', velocity.read.texture, 0);
    setTexture(vorticity, 'uCurl', curl.texture, 1);
    blit(velocity.write);
    swap(velocity);

    const divergenceProgram = programs.divergence as RenderProgram;
    bindProgram(divergenceProgram);
    setTexelSize(divergenceProgram, divergence);
    setTexture(divergenceProgram, 'uVelocity', velocity.read.texture, 0);
    blit(divergence);

    const pressureProgram = programs.pressure as RenderProgram;
    const clearProgram = programs.clear as RenderProgram;
    bindProgram(clearProgram);
    setTexture(clearProgram, 'uTexture', pressure.read.texture, 0);
    setFloat(clearProgram, 'value', config.PRESSURE);
    blit(pressure.write);
    swap(pressure);

    bindProgram(pressureProgram);
    setTexelSize(pressureProgram, pressure);
    setTexture(pressureProgram, 'uDivergence', divergence.texture, 0);
    for (let index = 0; index < config.PRESSURE_ITERATIONS; index += 1) {
      setTexture(pressureProgram, 'uPressure', pressure.read.texture, 1);
      blit(pressure.write);
      swap(pressure);
    }

    const gradient = programs.gradient as RenderProgram;
    bindProgram(gradient);
    setTexelSize(gradient, velocity);
    setTexture(gradient, 'uPressure', pressure.read.texture, 0);
    setTexture(gradient, 'uVelocity', velocity.read.texture, 1);
    blit(velocity.write);
    swap(velocity);
  };
  const render = (): void => {
    const display = programs.display as RenderProgram;
    bindProgram(display);
    setTexelSize(display, dye);
    setTexture(display, 'uTexture', dye.read.texture, 0);
    blit(null);
  };
  const updateColor = (dt: number): void => {
    colorTimer += dt * config.COLOR_UPDATE_SPEED;
    if (colorTimer < 1) {
      return;
    }
    colorTimer = 0;
    if (config.RAINBOW_MODE) {
      pointer.color = {
        r: 0.5 + Math.sin(performance.now() * 0.001) * 0.35,
        g: 0.5 + Math.sin(performance.now() * 0.001 + 2) * 0.35,
        b: 0.5 + Math.sin(performance.now() * 0.001 + 4) * 0.35,
      };
    }
  };
  const handlePointerMove = (event: PointerEvent): void => {
    const bounds = canvas.getBoundingClientRect();
    const nextX = clamp((event.clientX - bounds.left) / Math.max(bounds.width, 1), 0, 1);
    const nextY = clamp(1 - (event.clientY - bounds.top) / Math.max(bounds.height, 1), 0, 1);
    if (!pointer.initialized) {
      pointer.x = nextX;
      pointer.y = nextY;
      pointer.previousX = nextX;
      pointer.previousY = nextY;
      pointer.initialized = true;
      return;
    }
    pointer.deltaX = nextX - pointer.x;
    pointer.deltaY = nextY - pointer.y;
    pointer.previousX = pointer.x;
    pointer.previousY = pointer.y;
    pointer.x = nextX;
    pointer.y = nextY;
    pointer.moved = Math.abs(pointer.deltaX) + Math.abs(pointer.deltaY) > 0.0001;
  };
  const handlePointerLeave = (): void => {
    pointer.moved = false;
    pointer.deltaX = 0;
    pointer.deltaY = 0;
  };
  const frame = (time: number): void => {
    if (disposed) {
      return;
    }
    const dt = Math.min((time - lastTime) / 1000, 0.016);
    lastTime = time;
    resize();
    updateColor(dt);
    if (pointer.moved) {
      splat(
        pointer.x,
        pointer.y,
        pointer.deltaX * config.SPLAT_FORCE,
        pointer.deltaY * config.SPLAT_FORCE,
        pointer.color,
      );
      pointer.moved = false;
    }
    step(dt);
    render();
    animationFrame = globalThis.requestAnimationFrame(frame);
  };

  canvas.style.width = '100%';
  canvas.style.height = '100%';
  gl.clearColor(0, 0, 0, 0);
  gl.disable(gl.BLEND);
  initializeBuffers();
  globalThis.addEventListener('resize', resize, { passive: true });
  globalThis.addEventListener('pointermove', handlePointerMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', handlePointerLeave, { passive: true });
  animationFrame = globalThis.requestAnimationFrame(frame);

  return (): void => {
    disposed = true;
    globalThis.cancelAnimationFrame(animationFrame);
    globalThis.removeEventListener('resize', resize);
    globalThis.removeEventListener('pointermove', handlePointerMove);
    document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
    Object.values(programs).forEach((program) => {
      if (program) {
        gl.deleteProgram(program.program);
      }
    });
    if (buffersInitialized) {
      deleteDoubleFrameBuffer(gl, velocity);
      deleteDoubleFrameBuffer(gl, dye);
      deleteFrameBuffer(gl, divergence);
      deleteFrameBuffer(gl, curl);
      deleteDoubleFrameBuffer(gl, pressure);
    }
    gl.deleteBuffer(quad);
  };
}
