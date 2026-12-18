'use client';

import { useEffect, useRef, type HTMLAttributes } from 'react';

export interface VoxelArcProps extends HTMLAttributes<HTMLDivElement> {
  /** Animation speed multiplier */
  speed?: number;
  /** Interactive hover wake & click water ripples */
  mouseInteraction?: boolean;
}

const MAX_RIPPLES = 6;
const MAX_TRAIL = 14;
const RIPPLE_LIFE = 2.6;
const TRAIL_LIFE = 0.85;
const TRAIL_STEP = 0.025;

const VERT_BG = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG_BG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform float uAspect;
uniform vec2 uMouse;
uniform vec4 uRipples[${MAX_RIPPLES}];

void main() {
  vec2 uv = vUv;
  float x = (uv.x - 0.5) * uAspect * 0.62;
  float arcY = 0.34 - 0.14 * x * x + uMouse.y * 0.015;
  float d = uv.y - arcY;

  float bandUp = exp(-max(d, 0.0) * 4.8);
  float bandDown = exp(-max(-d, 0.0) * 6.5);
  float glow = mix(bandDown * 0.55, bandUp, step(0.0, d));

  float side = exp(-pow((uv.x - 0.5) * 1.45, 2.0));
  float haze = glow * (0.55 + 0.45 * side);

  vec3 skyTop = vec3(0.02, 0.031, 0.067);
  vec3 horizonDeep = vec3(0.035, 0.065, 0.19);
  vec3 horizonRim = vec3(0.11, 0.21, 0.50);

  vec3 col = skyTop;
  col = mix(col, horizonDeep, clamp(haze * 0.9, 0.0, 1.0));
  col += horizonRim * exp(-abs(d) * 11.5) * side * 0.42;

  // Soft ambient flash beneath expanding click ripples
  vec2 ndc = uv * 2.0 - 1.0;
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 rp = uRipples[i];
    if (rp.w <= 0.001) continue;
    vec2 diff = (ndc - rp.xy) * vec2(uAspect, 1.0);
    float dist = length(diff);
    float radius = rp.z * 0.72;
    float ring = exp(-pow((dist - radius) / 0.14, 2.0)) * rp.w;
    col += vec3(0.14, 0.36, 0.85) * ring * 0.22;
  }

  float topFade = smoothstep(1.0, 0.62, uv.y);
  float botFade = smoothstep(0.0, 0.12, uv.y);
  col = mix(skyTop, col, topFade * botFade);

  outColor = vec4(col, 1.0);
}`;

const VERT_VOXEL = `#version 300 es
precision highp float;

uniform float uTime;
uniform float uAspect;
uniform vec2 uMouse;
uniform float uCols;
uniform float uRows;
uniform float uDpr;
uniform vec4 uRipples[${MAX_RIPPLES}];
uniform vec4 uTrail[${MAX_TRAIL}];

out float vLight;
out float vHeight;
out float vAlpha;
out float vDepth;
out float vBackSlope;
out float vInteract;

float waveField(vec2 p, float t) {
  float a = sin(p.x * 0.62 + t * 0.45 + cos(p.y * 0.48 - t * 0.28) * 0.95);
  float b = cos(p.y * 0.85 - t * 0.42 + sin(p.x * 0.35 + t * 0.2) * 0.7);
  float c = sin((p.x * 1.15 - p.y * 0.92) + t * 0.32) * 0.45;
  float d = cos((p.x * 1.75 + p.y * 1.45) - t * 0.55) * 0.22;
  float h = (a * 0.52 + b * 0.54 + c + d) * 0.55;
  return h + 0.16 * max(h, 0.0) * max(h, 0.0);
}

void main() {
  int id = gl_InstanceID;
  float col = mod(float(id), uCols);
  float row = floor(float(id) / uCols);

  float u = col / (uCols - 1.0) - 0.5;
  float v = row / (uRows - 1.0);

  float worldWidth = max(24.0, 22.0 * uAspect);
  float x = u * worldWidth;
  float z = mix(2.2, 23.5, pow(v, 1.32));

  vec2 wp = vec2(x, z);
  float h = waveField(wp, uTime);

  float eps = 0.22;
  float hx = waveField(wp + vec2(eps, 0.0), uTime);
  float hz = waveField(wp + vec2(0.0, eps), uTime);
  vec3 normal = normalize(vec3(-(hx - h) / eps * 1.25, 1.0, -(hz - h) / eps * 1.35));

  float arcNorm = x / (worldWidth * 0.5);
  float domeDrop = arcNorm * arcNorm * 1.45 + (z - 2.2) * 0.04;
  float y = h * 1.08 - domeDrop - 2.35;

  float camX = uMouse.x * 0.55;
  float camY = 1.95 - uMouse.y * 0.22;
  vec3 rel = vec3(x - camX, y - camY, z);

  float fovScale = 1.35;
  float sx = (rel.x / rel.z) * (fovScale / uAspect);
  float sy = (rel.y / rel.z) * fovScale - 0.01;

  // Interactive ocean displacement in screen space (exact hit under pointer)
  vec2 ndc = vec2(sx, sy);
  float dispY = 0.0;
  float interact = 0.0;

  // 1) Smooth hover water wake trailing behind the cursor
  for (int i = 0; i < ${MAX_TRAIL}; i++) {
    vec4 pt = uTrail[i];
    if (pt.z <= 0.001) continue;
    vec2 diff = (ndc - pt.xy) * vec2(uAspect, 1.0);
    float dist = length(diff);
    float wake = exp(-dist * dist / 0.032) * pt.z;
    // Slight ring crest + buoyant lift like brushing water
    float crest = sin(dist * 26.0 - uTime * 4.5) * wake;
    dispY += wake * 0.075 + crest * 0.025;
    interact = max(interact, wake * 0.95);
  }

  // 2) Concentric expanding ocean shockwave ripples on click/tap
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 rp = uRipples[i];
    if (rp.w <= 0.001) continue;
    vec2 diff = (ndc - rp.xy) * vec2(uAspect, 1.0);
    float dist = length(diff);
    float waveFront = rp.z * 0.72;
    float env = exp(-pow((dist - waveFront) / 0.145, 2.0)) * rp.w;
    float ringOsc = cos((dist - waveFront) * 32.0);
    // Secondary trailing harmonic ripple
    float env2 = exp(-pow((dist - waveFront * 0.72) / 0.11, 2.0)) * rp.w * 0.5;
    float ringOsc2 = cos((dist - waveFront * 0.72) * 38.0);
    dispY += (ringOsc * env * 0.11) + (ringOsc2 * env2 * 0.06);
    interact = max(interact, (env * (0.55 + 0.45 * max(ringOsc, 0.0)) + env2 * 0.55));
  }

  sy += dispY;
  gl_Position = vec4(sx, sy, 0.0, 1.0);

  float hn = clamp((h + 0.72) / 1.55, 0.0, 1.0);
  vec3 keyDir = normalize(vec3(-0.18, 0.78, 0.58));
  float diff = clamp(dot(normal, keyDir), 0.0, 1.0);
  float rim = pow(clamp(1.0 - max(normal.y, 0.0), 0.0, 1.0), 1.6);

  vBackSlope = smoothstep(-0.3, 0.55, normal.z);
  vLight = clamp(diff * 0.72 + hn * 0.55 + rim * 0.16 + interact * 0.65, 0.0, 1.0);
  vHeight = hn;
  vDepth = v;
  vInteract = clamp(interact, 0.0, 1.0);

  float farFade = smoothstep(1.0, 0.62, v);
  float nearFade = smoothstep(0.0, 0.05, v);
  float edgeX = smoothstep(1.02, 0.76, abs(sx));
  vAlpha = farFade * nearFade * edgeX;

  float basePt = mix(4.6, 1.15, pow(v, 0.72)) * uDpr;
  gl_PointSize = clamp(basePt * (0.86 + hn * 0.34 + vInteract * 0.38), 1.0, 7.2 * uDpr);
}`;

const FRAG_VOXEL = `#version 300 es
precision highp float;

in float vLight;
in float vHeight;
in float vAlpha;
in float vDepth;
in float vBackSlope;
in float vInteract;

out vec4 outColor;

void main() {
  vec2 c = abs(gl_PointCoord - 0.5) * 2.0;
  float box = max(c.x, c.y);
  float roundBox = length(max(c - 0.45, 0.0)) + min(max(c.x, c.y), 0.45);
  float shape = 1.0 - smoothstep(0.72, 1.0, mix(box, roundBox, 0.5));
  if (shape < 0.05) discard;

  vec3 valley = vec3(0.045, 0.032, 0.18);
  vec3 royal  = vec3(0.11, 0.24, 0.82);
  vec3 sky    = vec3(0.42, 0.62, 1.0);
  vec3 crest  = vec3(0.86, 0.93, 1.0);
  vec3 cyanFlash = vec3(0.62, 0.90, 1.0);

  float t = clamp(vLight * (0.55 + 0.45 * vBackSlope), 0.0, 1.0);
  vec3 col = mix(valley, royal, smoothstep(0.08, 0.50, t));
  col = mix(col, sky, smoothstep(0.46, 0.78, t));
  col = mix(col, crest, smoothstep(0.74, 0.98, t));

  // Luminous seafoam cyan shimmer where user hovers or clicks
  col = mix(col, cyanFlash, vInteract * 0.48);

  vec3 mist = vec3(0.18, 0.32, 0.68);
  col = mix(col, mist, smoothstep(0.55, 1.0, vDepth) * 0.42 * (1.0 - vInteract * 0.5));

  float lumAlpha = mix(0.24, 1.0, smoothstep(0.05, 0.65, t));
  float a = clamp(shape * vAlpha * max(lumAlpha, vInteract * 0.9), 0.0, 1.0);
  outColor = vec4(col * a, a);
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function linkProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

type WavePoint = { x: number; y: number; age: number };

export function VoxelArc({
  speed = 1,
  mouseInteraction = true,
  className = '',
  ...rest
}: VoxelArcProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl2', {
      alpha: false,
      antialias: true,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
    });
    if (!container || !canvas || !gl) return undefined;

    const bgProg = linkProgram(gl, VERT_BG, FRAG_BG);
    const voxProg = linkProgram(gl, VERT_VOXEL, FRAG_VOXEL);
    if (!bgProg || !voxProg) return undefined;

    const vao = gl.createVertexArray();
    const COLS = 230;
    const ROWS = 96;
    const COUNT = COLS * ROWS;

    const bgLoc = {
      uAspect: gl.getUniformLocation(bgProg, 'uAspect'),
      uMouse: gl.getUniformLocation(bgProg, 'uMouse'),
      uRipples: gl.getUniformLocation(bgProg, 'uRipples'),
    };
    const voxLoc = {
      uTime: gl.getUniformLocation(voxProg, 'uTime'),
      uAspect: gl.getUniformLocation(voxProg, 'uAspect'),
      uMouse: gl.getUniformLocation(voxProg, 'uMouse'),
      uCols: gl.getUniformLocation(voxProg, 'uCols'),
      uRows: gl.getUniformLocation(voxProg, 'uRows'),
      uDpr: gl.getUniformLocation(voxProg, 'uDpr'),
      uRipples: gl.getUniformLocation(voxProg, 'uRipples'),
      uTrail: gl.getUniformLocation(voxProg, 'uTrail'),
    };

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let width = 1;
    let height = 1;
    let dpr = 1;
    let time = 18.2;
    let raf = 0;
    let last = 0;
    let visible = true;
    let disposed = false;

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const ripples: WavePoint[] = [];
    const trail: WavePoint[] = [];
    const rippleData = new Float32Array(MAX_RIPPLES * 4);
    const trailData = new Float32Array(MAX_TRAIL * 4);

    const updateWaves = (dt: number) => {
      for (const r of ripples) r.age += dt;
      while (ripples.length && ripples[ripples.length - 1].age > RIPPLE_LIFE) ripples.pop();
      for (let i = 0; i < MAX_RIPPLES; i++) {
        const r = ripples[i];
        if (!r) {
          rippleData[i * 4 + 3] = 0;
          continue;
        }
        const k = r.age / RIPPLE_LIFE;
        const envelope = Math.min(1, r.age / 0.08) * (1 - k) * (1 - k);
        rippleData.set([r.x, r.y, r.age, envelope], i * 4);
      }

      for (const pt of trail) pt.age += dt;
      while (trail.length && trail[trail.length - 1].age > TRAIL_LIFE) trail.pop();
      for (let i = 0; i < MAX_TRAIL; i++) {
        const pt = trail[i];
        if (!pt) {
          trailData[i * 4 + 2] = 0;
          continue;
        }
        const k = 1 - pt.age / TRAIL_LIFE;
        trailData.set([pt.x, pt.y, k * k, 0], i * 4);
      }
    };

    const draw = () => {
      const aspect = width / Math.max(1, height);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindVertexArray(vao);

      // 1) Atmospheric horizon background + subtle ripple glow
      gl.disable(gl.BLEND);
      gl.useProgram(bgProg);
      gl.uniform1f(bgLoc.uAspect, aspect);
      gl.uniform2f(bgLoc.uMouse, mouse.x, mouse.y);
      gl.uniform4fv(bgLoc.uRipples, rippleData);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // 2) Dense GPU instanced micro-voxel ocean with live ripples
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(voxProg);
      gl.uniform1f(voxLoc.uTime, time);
      gl.uniform1f(voxLoc.uAspect, aspect);
      gl.uniform2f(voxLoc.uMouse, mouse.x, mouse.y);
      gl.uniform1f(voxLoc.uCols, COLS);
      gl.uniform1f(voxLoc.uRows, ROWS);
      gl.uniform1f(voxLoc.uDpr, dpr);
      gl.uniform4fv(voxLoc.uRipples, rippleData);
      gl.uniform4fv(voxLoc.uTrail, trailData);
      gl.drawArraysInstanced(gl.POINTS, 0, 1, COUNT);
    };

    const resize = () => {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      draw();
    };

    const frame = (now: number) => {
      raf = 0;
      if (disposed || !visible || document.hidden) return;
      const dt = last ? Math.min(0.05, Math.max(0.001, (now - last) / 1000)) : 1 / 60;
      last = now;
      if (!reduce) time += dt * speed;
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      updateWaves(dt);
      draw();
      if (!reduce || ripples.length > 0 || trail.length > 0) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf && !disposed && visible && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    const getNdc = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      const u = (e.clientX - rect.left) / Math.max(1, rect.width);
      const v = 1 - (e.clientY - rect.top) / Math.max(1, rect.height);
      return { inside, x: u * 2 - 1, y: v * 2 - 1 };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!mouseInteraction) return;
      const p = getNdc(e);
      if (!p.inside) {
        mouse.tx = 0;
        mouse.ty = 0;
        return;
      }
      mouse.tx = p.x;
      mouse.ty = p.y;
      if (reduce) return;

      const head = trail[0];
      const gap = head ? Math.hypot(p.x - head.x, p.y - head.y) : Infinity;
      if (gap < TRAIL_STEP) return;
      trail.unshift({ x: p.x, y: p.y, age: 0 });
      if (trail.length > MAX_TRAIL) trail.pop();
      wake();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!mouseInteraction || reduce) return;
      const p = getNdc(e);
      if (!p.inside) return;
      ripples.unshift({ x: p.x, y: p.y, age: 0 });
      if (ripples.length > MAX_RIPPLES) ripples.pop();
      wake();
    };

    const onVisibility = () => {
      last = 0;
      wake();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) wake();
    });
    io.observe(container);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    resize();
    wake();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(bgProg);
      gl.deleteProgram(voxProg);
    };
  }, [speed, mouseInteraction]);

  return (
    <div
      ref={containerRef}
      className={['relative h-full w-full overflow-hidden bg-[#050811] cursor-pointer', className]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" aria-hidden="true" />
    </div>
  );
}

export default VoxelArc;
