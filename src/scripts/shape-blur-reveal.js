const vertexShader = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() { v_uv = a_position * .5 + .5; gl_Position = vec4(a_position, 0., 1.); }`;

const fragmentShader = `#version 300 es
precision highp float;
uniform vec2 u_resolution;
uniform vec2 u_center;
uniform float u_progress;
uniform float u_time;
in vec2 v_uv;
out vec4 outputColor;
float roundBox(vec2 p, vec2 b, float radius) {
  vec2 distance = abs(p) - b + radius;
  return length(max(distance, 0.)) + min(max(distance.x, distance.y), 0.) - radius;
}
void main() {
  vec2 aspect = vec2(u_resolution.x / u_resolution.y, 1.);
  vec2 p = (v_uv - u_center) * aspect;
  float pulse = sin(p.y * 26. + u_time * 2.4) * .012 + cos(p.x * 21. - u_time * 1.8) * .01;
  float radius = mix(.015, 1.45, u_progress) + pulse;
  float shape = roundBox(p, vec2(radius * .82, radius * .57), radius * .22);
  float edge = 1. - smoothstep(-.035, .075, shape);
  float glow = 1. - smoothstep(.0, .24, abs(shape));
  vec3 color = mix(vec3(.08, .22, .68), vec3(.65, .83, 1.), .58 + pulse * 12.);
  outputColor = vec4(color * (edge + glow * .48), edge * .34 + glow * .2);
}`;

function shader(gl, type, source) {
  const item = gl.createShader(type);
  if (!item) {
    return null;
  }
  gl.shaderSource(item, source);
  gl.compileShader(item);
  return gl.getShaderParameter(item, gl.COMPILE_STATUS) ? item : null;
}

export function createShapeBlur(canvas, item) {
  if (
    !(canvas instanceof HTMLCanvasElement) ||
    !(item instanceof HTMLElement) ||
    globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false });
  if (!gl) {
    return;
  }
  const program = gl.createProgram();
  const vertex = shader(gl, gl.VERTEX_SHADER, vertexShader);
  const fragment = shader(gl, gl.FRAGMENT_SHADER, fragmentShader);
  if (!program || !vertex || !fragment) {
    return;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    return;
  }
  const buffer = gl.createBuffer();
  if (!buffer) {
    return;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const updateSize = () => {
    const ratio = Math.min(globalThis.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
  };
  updateSize();
  globalThis.addEventListener('resize', updateSize, { passive: true });
  const start = performance.now();
  const render = (time) => {
    const styles = getComputedStyle(item);
    const progress = Number.parseFloat(styles.getPropertyValue('--shape-reveal-progress')) || 0;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), canvas.width, canvas.height);
    gl.uniform2f(
      gl.getUniformLocation(program, 'u_center'),
      Number.parseFloat(styles.getPropertyValue('--shape-reveal-x')) / 100 || 0.5,
      Number.parseFloat(styles.getPropertyValue('--shape-reveal-y')) / 100 || 0.5,
    );
    gl.uniform1f(gl.getUniformLocation(program, 'u_progress'), progress);
    gl.uniform1f(gl.getUniformLocation(program, 'u_time'), (time - start) / (100 * 10));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(render);
  };
  requestAnimationFrame(render);
}
