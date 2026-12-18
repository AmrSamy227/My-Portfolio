'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const MAX_TRAIL = 16;
const MAX_CLICKS = 4;

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;

const FRAG = /* glsl */ `
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform float uPointerInside;
uniform vec4 uTrail[${MAX_TRAIL}]; // xy = uv, z = life [0..1], w = strength
uniform vec4 uClicks[${MAX_CLICKS}]; // xy = uv, z = age (s), w = active

varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // Subtle ambient liquid surface breathing
  float ambient = sin(p.x * 5.0 + uTime * 0.7) * cos(p.y * 4.2 - uTime * 0.55) * 0.012;

  // Water displacement & caustic ripple ring field driven ONLY by the overlay
  float ripple = 0.0;
  float caustic = 0.0;
  float clearMask = 0.0;

  // Smooth lens clarity opening around current pointer position
  if (uPointerInside > 0.01) {
    vec2 ptr = (uPointer - 0.5) * vec2(aspect, 1.0);
    float d = length(p - ptr);
    float wake = exp(-d * d / 0.14);
    clearMask = max(clearMask, wake * uPointerInside);
    caustic += exp(-pow((d - 0.14) / 0.035, 2.0)) * 0.35 * uPointerInside;
  }

  // Trailing water wake rings following mouse movement
  for (int i = 0; i < ${MAX_TRAIL}; i++) {
    vec4 s = uTrail[i];
    if (s.z <= 0.001) continue;
    vec2 sp = (s.xy - 0.5) * vec2(aspect, 1.0);
    float d = length(p - sp);
    float radius = (1.0 - s.z) * 0.24;
    float ring = exp(-pow((d - radius) / 0.032, 2.0)) * s.z * s.w;
    ripple += ring * sin((d - radius) * 55.0 - uTime * 6.0);
    caustic += ring * 0.55;
    clearMask = max(clearMask, exp(-d * d / 0.05) * s.z * 0.7);
  }

  // Expanding water drop rings on click
  for (int i = 0; i < ${MAX_CLICKS}; i++) {
    vec4 c = uClicks[i];
    if (c.w <= 0.001) continue;
    vec2 cp = (c.xy - 0.5) * vec2(aspect, 1.0);
    float d = length(p - cp);
    float radius = c.z * 0.55;
    float fade = max(0.0, 1.0 - c.z / 1.6);
    float ring = exp(-pow((d - radius) / 0.038, 2.0)) * fade;
    ripple += ring * sin((d - radius) * 60.0);
    caustic += ring * 0.85;
    clearMask = max(clearMask, ring * 0.9);
  }

  // Dark liquid radial vignette (lighter than before so the 3D museum wall glows through)
  vec2 centered = (uv - 0.5) * vec2(1.12, 1.16);
  float distCenter = length(centered + vec2(ripple * 0.04, ripple * 0.03));
  float centerShade = smoothstep(0.68, 0.0, distCenter) * 0.58;
  float edgeShade = smoothstep(0.45, 0.98, distCenter) * 0.42;

  float baseAlpha = clamp(0.18 + centerShade + edgeShade + ambient, 0.0, 0.82);

  // Water wake cuts a crisp translucent window through the dark overlay
  float finalAlpha = baseAlpha * (1.0 - clearMask * 0.68);

  // Subtle icy-blue caustic shimmer strictly on the water ripple crests
  vec3 darkWater = vec3(0.008, 0.016, 0.038);
  vec3 shimmerColor = vec3(0.22, 0.74, 0.97); // #38bdf8
  vec3 col = mix(darkWater, shimmerColor, clamp(caustic * 0.42, 0.0, 0.55));
  float shimmerAlpha = clamp(caustic * 0.24, 0.0, 0.28);

  out_color:
  gl_FragColor = vec4(col * max(finalAlpha, shimmerAlpha), clamp(max(finalAlpha, shimmerAlpha), 0.0, 0.86));
}
`;

interface WaterRippleOverlayProps {
  className?: string;
}

/**
 * Three.js GLSL liquid water overlay that sits over the 3D museum wall.
 * The mouse ripples, refracts, and clears the dark water overlay itself —
 * leaving the underlying project cards crisp and unwarped.
 */
export function WaterRippleOverlay({ className = '' }: WaterRippleOverlayProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);

    const trailUniform = Array.from({ length: MAX_TRAIL }, () => new THREE.Vector4(0.5, 0.5, 0, 0));
    const clicksUniform = Array.from({ length: MAX_CLICKS }, () => new THREE.Vector4(0.5, 0.5, 0, 0));

    // Remove stray label token if present before compiling shader
    const fragmentShader = FRAG.replace('out_color:', '');

    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader,
      uniforms: {
        uResolution: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uPointerInside: { value: 0 },
        uTrail: { value: trailUniform },
        uClicks: { value: clicksUniform },
      },
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
      depthTest: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch {
      geometry.dispose();
      material.dispose();
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const resize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer?.setSize(w, h, false);
      (material.uniforms.uResolution.value as THREE.Vector2).set(w, h);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const trail: Array<{ x: number; y: number; life: number; strength: number }> = [];
    const clicks: Array<{ x: number; y: number; age: number }> = [];
    const pointerTarget = { x: 0.5, y: 0.5, inside: 0, lastX: 0.5, lastY: 0.5 };
    const pointerSmooth = { x: 0.5, y: 0.5, inside: 0 };

    let trailTimer = 0;
    let raf = 0;
    let last = performance.now();
    let elapsed = 0;

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      pointerTarget.inside = inside ? 1 : 0;
      if (inside) {
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
        const ny = 1 - (e.clientY - rect.top) / Math.max(1, rect.height);
        pointerTarget.x = nx;
        pointerTarget.y = ny;

        if (!reduce) {
          const speed = Math.hypot(nx - pointerTarget.lastX, ny - pointerTarget.lastY);
          if (speed > 0.008 && trailTimer <= 0) {
            trail.unshift({ x: nx, y: ny, life: 1, strength: Math.min(1, speed * 14 + 0.35) });
            if (trail.length > MAX_TRAIL) trail.pop();
            trailTimer = 0.045;
          }
          pointerTarget.lastX = nx;
          pointerTarget.lastY = ny;
        }
      }
    };

    const onDown = (e: PointerEvent) => {
      if (reduce) return;
      const rect = host.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
        const ny = 1 - (e.clientY - rect.top) / Math.max(1, rect.height);
        clicks.unshift({ x: nx, y: ny, age: 0 });
        if (clicks.length > MAX_CLICKS) clicks.pop();
      }
    };

    const onLeave = () => {
      pointerTarget.inside = 0;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      if (!reduce) elapsed += dt;
      if (trailTimer > 0) trailTimer -= dt;

      const lerpAmt = 1 - Math.exp(-dt / 0.09);
      pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * lerpAmt;
      pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * lerpAmt;
      pointerSmooth.inside += (pointerTarget.inside - pointerSmooth.inside) * (1 - Math.exp(-dt / 0.14));

      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].life -= dt * 0.92;
        if (trail[i].life <= 0) trail.splice(i, 1);
      }

      for (let i = clicks.length - 1; i >= 0; i--) {
        clicks[i].age += dt;
        if (clicks[i].age > 1.6) clicks.splice(i, 1);
      }

      for (let i = 0; i < MAX_TRAIL; i++) {
        const t = trail[i];
        if (t) trailUniform[i].set(t.x, t.y, t.life, t.strength);
        else trailUniform[i].set(0.5, 0.5, 0, 0);
      }

      for (let i = 0; i < MAX_CLICKS; i++) {
        const c = clicks[i];
        if (c) clicksUniform[i].set(c.x, c.y, c.age, 1);
        else clicksUniform[i].set(0.5, 0.5, 0, 0);
      }

      material.uniforms.uTime.value = elapsed;
      (material.uniforms.uPointer.value as THREE.Vector2).set(pointerSmooth.x, pointerSmooth.y);
      material.uniforms.uPointerInside.value = pointerSmooth.inside;

      renderer?.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      geometry.dispose();
      material.dispose();
      renderer?.dispose();
      renderer?.forceContextLoss();
      if (renderer?.domElement && renderer.domElement.parentElement === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={['pointer-events-none absolute inset-0 overflow-hidden', className]
        .filter(Boolean)
        .join(' ')}
    />
  );
}
