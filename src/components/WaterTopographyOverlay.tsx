'use client';

import { useEffect, useRef } from 'react';

const RANGE = 0.95;
const FEATURE = 290;
const HILL_RADIUS = 135;
const RIPPLE_WIDTH = 58;

const PERMUTATION = (() => {
  const table = Array.from({ length: 256 }, (_, i) => i);
  let seed = 1013;
  for (let i = 255; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [table[i], table[j]] = [table[j]!, table[i]!];
  }
  return Uint8Array.from([...table, ...table]);
})();

const VERTEX = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT = `
#extension GL_OES_standard_derivatives : enable
precision highp float;

uniform sampler2D permutation;
uniform vec2 size;
uniform float dpr;
uniform float feature;
uniform float z;
uniform float step;
uniform float range;
uniform float amount;
uniform float lift;
uniform float hillRadius;
uniform vec2 hill;
uniform vec4 ripples[4];
uniform float reach;
uniform float rippleWidth;
uniform vec3 baseColor;
uniform vec3 crestColor;

float perm(float i) {
  return floor(texture2D(permutation, vec2((mod(i, 256.0) + 0.5) / 256.0, 0.5)).r * 255.0 + 0.5);
}

float fade(float t) {
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

float grad(float hash, float x, float y, float z) {
  float h = mod(hash, 16.0);
  float u = h < 8.0 ? x : y;
  float v = h < 4.0 ? y : (h == 12.0 || h == 14.0 ? x : z);
  return (mod(h, 2.0) == 0.0 ? u : -u) + (mod(floor(h / 2.0), 2.0) == 0.0 ? v : -v);
}

float noise(vec3 p) {
  vec3 cell = mod(floor(p), 256.0);
  vec3 f = p - floor(p);
  float u = fade(f.x);
  float v = fade(f.y);
  float w = fade(f.z);
  float A = perm(cell.x) + cell.y;
  float AA = perm(A) + cell.z;
  float AB = perm(A + 1.0) + cell.z;
  float B = perm(cell.x + 1.0) + cell.y;
  float BA = perm(B) + cell.z;
  float BB = perm(B + 1.0) + cell.z;
  return mix(
    mix(
      mix(grad(perm(AA), f.x, f.y, f.z), grad(perm(BA), f.x - 1.0, f.y, f.z), u),
      mix(grad(perm(AB), f.x, f.y - 1.0, f.z), grad(perm(BB), f.x - 1.0, f.y - 1.0, f.z), u),
      v
    ),
    mix(
      mix(grad(perm(AA + 1.0), f.x, f.y, f.z - 1.0), grad(perm(BA + 1.0), f.x - 1.0, f.y, f.z - 1.0), u),
      mix(grad(perm(AB + 1.0), f.x, f.y - 1.0, f.z - 1.0), grad(perm(BB + 1.0), f.x - 1.0, f.y - 1.0, f.z - 1.0), u),
      v
    ),
    w
  );
}

void main() {
  vec2 point = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / dpr;
  vec2 n = point / feature;

  // Flowing multi-octave liquid water surface drift (softer than rigid map lines)
  vec2 flow = vec2(sin(z * 1.4 + n.y * 1.2) * 0.14, cos(z * 1.1 + n.x * 1.1) * 0.14);
  float value =
    noise(vec3(n + flow, z)) * 1.05 +
    noise(vec3(n * 1.75 - flow * 0.8, z * 1.35)) * 0.42;

  // Gentle water swell / meniscus rising softly around mouse pointer
  float mouseGlow = 0.0;
  if (lift > 0.0) {
    float md = length(point - hill);
    float swell = exp(-md / hillRadius);
    value += lift * swell * (0.9 + 0.15 * sin(md * 0.08 - z * 28.0));
    mouseGlow = swell * lift * 0.55;
  }

  // Concentric water ripple rings expanding on click
  float rippleGlow = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 ripple = ripples[i];
    if (ripple.w > 0.5) {
      float d = length(point - ripple.xy) - ripple.z * reach;
      float env = (1.0 - ripple.z) * exp(-(d * d) / (2.0 * rippleWidth * rippleWidth));
      value += 0.92 * env * cos(d / rippleWidth * 2.1);
      rippleGlow = max(rippleGlow, env);
    }
  }

  value *= amount;

  float level = (value + range) / step;
  float nearest = floor(level + 0.5);
  float slope = length(vec2(dFdx(level), dFdy(level)));
  float pixels = abs(level - nearest) / max(slope, 1e-6);

  bool major = mod(nearest, 4.0) == 0.0;
  float width = (major ? 1.55 : 1.0) * dpr;

  // Anti-aliased liquid contour sheen
  float lineAlpha = slope > 1e-6
    ? clamp(width * 0.5 + 0.55 - pixels, 0.0, 1.0) * (major ? 0.58 : 0.24)
    : 0.0;

  // Soft translucent water reflection bloom near wave crests
  float sheen = clamp(lineAlpha * (0.65 + rippleGlow * 0.9 + mouseGlow * 0.65), 0.0, 0.72);
  vec3 color = mix(baseColor, crestColor, clamp((major ? 0.35 : 0.0) + rippleGlow * 0.8 + mouseGlow * 0.55, 0.0, 1.0));

  gl_FragColor = vec4(color * sheen, sheen);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

interface WaterTopographyOverlayProps {
  className?: string;
  levels?: number;
  speed?: number;
  scale?: number;
  peak?: number;
  opacity?: number;
}

/**
 * Water-adapted WebGL contour wave overlay inspired by TopographyBackground:
 * - Smooth calm slate-gray-to-pale-blue liquid contour ripples
 * - Follows mouse globally (pointer-events-none so side cards remain 100% clickable)
 * - Concentric expanding water ripples on click
 */
export function WaterTopographyOverlay({
  className = '',
  levels = 13,
  speed = 0.85,
  scale = 1.25,
  peak = 0.85,
  opacity = 0.75,
}: WaterTopographyOverlayProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return undefined;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
    });
    if (!gl || !gl.getExtension('OES_standard_derivatives')) return undefined;

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return undefined;

    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.LUMINANCE,
      256,
      1,
      0,
      gl.LUMINANCE,
      gl.UNSIGNED_BYTE,
      PERMUTATION.subarray(0, 256),
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const at = (name: string) => gl.getUniformLocation(program, name);
    const u = {
      permutation: at('permutation'),
      size: at('size'),
      dpr: at('dpr'),
      feature: at('feature'),
      z: at('z'),
      step: at('step'),
      range: at('range'),
      amount: at('amount'),
      lift: at('lift'),
      hillRadius: at('hillRadius'),
      hill: at('hill'),
      ripples: at('ripples'),
      reach: at('reach'),
      rippleWidth: at('rippleWidth'),
      baseColor: at('baseColor'),
      crestColor: at('crestColor'),
    };

    gl.uniform1i(u.permutation, 0);
    gl.uniform1f(u.range, RANGE);
    gl.uniform1f(u.hillRadius, HILL_RADIUS);
    gl.uniform1f(u.rippleWidth, RIPPLE_WIDTH);
    // Calm slate-gray slightly tinted with pale sky blue
    gl.uniform3f(u.baseColor, 0.56, 0.64, 0.74);
    gl.uniform3f(u.crestColor, 0.76, 0.87, 0.96);

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let width = 1;
    let height = 1;
    let dpr = 1;
    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    let rise = reduce ? 1 : 0;
    let visible = true;

    const ptr = { x: 0, y: 0, sx: 0, sy: 0, raised: 0, lift: 0 };
    const ripples: Array<{ x: number; y: number; progress: number }> = [];
    const rippleArr = new Float32Array(16);

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      if (ptr.lift === 0) {
        ptr.x = width / 2;
        ptr.y = height / 2;
        ptr.sx = width / 2;
        ptr.sy = height / 2;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (reduce) return;
      const rect = host.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (inside) {
        ptr.x = e.clientX - rect.left;
        ptr.y = e.clientY - rect.top;
        ptr.raised = 1;
      } else {
        ptr.raised = 0;
      }
    };

    const onDown = (e: PointerEvent) => {
      if (reduce) return;
      const rect = host.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!inside) return;
      ripples.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, progress: 0 });
      if (ripples.length > 4) ripples.shift();
    };

    const tick = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (!reduce) {
        elapsed += dt;
        if (rise < 1) rise = Math.min(1, rise + dt / 1.4);
      }

      const follow = 1 - Math.exp(-dt / 0.14);
      ptr.sx += (ptr.x - ptr.sx) * follow;
      ptr.sy += (ptr.y - ptr.sy) * follow;
      ptr.lift += (ptr.raised - ptr.lift) * (1 - Math.exp(-dt / 0.22));

      rippleArr.fill(0);
      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i]!.progress += dt / 2.4;
        if (ripples[i]!.progress >= 1) ripples.splice(i, 1);
      }
      ripples.slice(-4).forEach((r, i) => {
        rippleArr[i * 4] = r.x;
        rippleArr[i * 4 + 1] = r.y;
        rippleArr[i * 4 + 2] = r.progress;
        rippleArr[i * 4 + 3] = 1;
      });

      const w = Math.max(1, Math.round(width * dpr));
      const h = Math.max(1, Math.round(height * dpr));
      gl.viewport(0, 0, w, h);
      gl.uniform2f(u.size, w, h);
      gl.uniform1f(u.dpr, dpr);
      gl.uniform1f(u.feature, FEATURE * scale);
      gl.uniform1f(u.z, elapsed * 0.045 * speed);
      gl.uniform1f(u.step, (2 * RANGE) / Math.max(2, Math.round(levels)));
      gl.uniform1f(u.amount, rise * (2 - rise));
      gl.uniform1f(u.lift, ptr.lift * peak);
      gl.uniform2f(u.hill, ptr.sx, ptr.sy);
      gl.uniform4fv(u.ripples, rippleArr);
      gl.uniform1f(u.reach, Math.hypot(width, height) * 0.8);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) wake();
    });
    io.observe(host);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('visibilitychange', wake);

    resize();
    wake();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('visibilitychange', wake);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, [levels, peak, scale, speed]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      style={{ opacity }}
      className={['pointer-events-none absolute inset-0 overflow-hidden', className]
        .filter(Boolean)
        .join(' ')}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
