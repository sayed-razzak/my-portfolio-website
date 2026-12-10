// A swept (2,3) torus knot. The same mesh is used for the live study and its poster.
const TAU = Math.PI * 2
function spine(t) {
  const radius = 0.92 + 0.38 * Math.cos(3 * t)
  return [
    radius * Math.cos(2 * t),
    radius * Math.sin(2 * t),
    0.65 * Math.sin(3 * t),
  ]
}
const normalize = (v) => v.map((n) => n / Math.hypot(...v))
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
function mesh() {
  const vertices = [],
    indices = []
  const rings = 320,
    sides = 40
  for (let i = 0; i <= rings; i++) {
    const t = (TAU * i) / rings
    const p = spine(t),
      next = spine(t + 0.0001)
    const tangent = normalize(next.map((n, k) => n - p[k]))
    const across = normalize(cross(tangent, [0, 0, 1]))
    const up = cross(tangent, across)
    for (let j = 0; j <= sides; j++) {
      const phi = (TAU * j) / sides
      const n = across.map((v, k) => v * Math.cos(phi) + up[k] * Math.sin(phi))
      vertices.push(
        ...p.map((v, k) => v + 0.32 * n[k]),
        ...n,
        i / rings,
        j / sides,
      )
      if (i < rings && j < sides) {
        const a = i * (sides + 1) + j,
          b = a + sides + 1
        indices.push(a, b, a + 1, b, b + 1, a + 1)
      }
    }
  }
  return {
    vertices: new Float32Array(vertices),
    indices: new Uint16Array(indices),
  }
}

const vertexSource = `#version 300 es
in vec3 position, normal;
in vec2 uv;
uniform vec2 angles;
out vec3 N, P;
out vec2 coords;
vec3 rotate(vec3 p) {
  float a=angles.x, b=angles.y, c=-0.40;
  p=vec3(p.x, cos(b)*p.y-sin(b)*p.z, sin(b)*p.y+cos(b)*p.z);
  p=vec3(cos(a)*p.x+sin(a)*p.z,p.y,-sin(a)*p.x+cos(a)*p.z);
  return vec3(cos(c)*p.x-sin(c)*p.y,sin(c)*p.x+cos(c)*p.y,p.z);
}
void main(){
  P=rotate(position); N=rotate(normal); coords=uv;
  float perspective=1.0-P.z*0.095;
  gl_Position=vec4(P.xy*0.57,-P.z*0.24,perspective);
}`
const fragmentSource = `#version 300 es
precision highp float;
in vec3 N,P; in vec2 coords;
out vec4 color;
void main(){
 vec3 n=normalize(N);
 vec3 l=normalize(vec3(-0.45,0.8,1.2));
 float diff=max(0.,dot(n,l));
 float spec=pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),12.);
 float edge=pow(1.-abs(n.z),2.);
 float cool=clamp(0.50 - P.x*0.49 + P.y*0.25,0.,1.);
 vec3 metal=mix(vec3(.43,.17,.86),vec3(.32,.49,1.),cool);
 float s=coords.x*238.;
 float d=abs(fract(s)-.5);
 float aa=min(.26,fwidth(s)*.55);
 float ridge=1.-smoothstep(.16-aa,.16+aa,d);
 float shine=pow(max(0.,cos((s-.56)*6.283)),7.);
 float fine=0.86+0.14*cos(coords.y*6.283*44.);
 vec3 base=metal*(.18+.74*diff+.17*edge);
 vec3 rgb=base*(.46+.78*ridge)*fine + (0.22*diff+spec*.84+edge*.30)*shine*mix(metal,vec3(.95,.93,1.),.74);
 color=vec4(rgb,1.);
}`

export function createKnot(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  if (!gl) return null
  const program = gl.createProgram(),
    shaders = [],
    buffers = []
  function dispose() {
    buffers.forEach((b) => gl.deleteBuffer(b))
    shaders.forEach((s) => gl.deleteShader(s))
    gl.deleteProgram(program)
  }
  try {
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertexSource],
      [gl.FRAGMENT_SHADER, fragmentSource],
    ]) {
      const shader = gl.createShader(type)
      shaders.push(shader)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error('Shader unavailable')
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error('Renderer unavailable')
    gl.useProgram(program)
    const { vertices, indices } = mesh()
    for (const [target, data] of [
      [gl.ARRAY_BUFFER, vertices],
      [gl.ELEMENT_ARRAY_BUFFER, indices],
    ]) {
      const buffer = gl.createBuffer()
      buffers.push(buffer)
      gl.bindBuffer(target, buffer)
      gl.bufferData(target, data, gl.STATIC_DRAW)
    }
    for (const [name, size, offset] of [
      ['position', 3, 0],
      ['normal', 3, 12],
      ['uv', 2, 24],
    ]) {
      const attr = gl.getAttribLocation(program, name)
      gl.enableVertexAttribArray(attr)
      gl.vertexAttribPointer(attr, size, gl.FLOAT, false, 32, offset)
    }
    const angles = gl.getUniformLocation(program, 'angles')
    gl.enable(gl.DEPTH_TEST)
    return {
      dispose,
      draw(x = 0, y = 0) {
        const size = Math.round(
          canvas.clientWidth * Math.min(window.devicePixelRatio, 1.5),
        )
        if (canvas.width !== size || canvas.height !== size)
          canvas.width = canvas.height = size
        gl.viewport(0, 0, size, size)
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        gl.uniform2f(angles, 0.28 + x, -0.23 + y)
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
      },
    }
  } catch {
    dispose()
    return null
  }
}
