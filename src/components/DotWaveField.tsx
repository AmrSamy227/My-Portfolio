'use client';

import { useEffect, useRef } from 'react';

interface DotWaveFieldProps {
  className?: string;
  dotColor?: string;
  highlightColor?: string;
  opacity?: number;
  speed?: number;
}

interface Ripple {
  x: number;
  y: number;
  age: number;
}

/** Smooth, interactive flowing dot-matrix contour wave field matching the uploaded reference */
export function DotWaveField({
  className = '',
  dotColor = '125, 211, 252', // #7dd3fc
  highlightColor = '224, 242, 254', // #e0f2fe
  opacity = 0.85,
  speed = 0.65,
}: DotWaveFieldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const pointer = { x: -9999, y: -9999, sx: -9999, sy: -9999, active: false };
    const ripples: Ripple[] = [];

    let width = 1;
    let height = 1;
    let dpr = 1;
    let raf = 0;
    let last = 0;
    let time = 0;
    let visible = true;

    const resize = () => {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const sampleWave = (nx: number, ny: number, t: number) => {
      // Multi-frequency organic wave field yielding flowing contour ribbons & dark valleys
      const w1 = Math.sin(nx * 4.4 + t * 0.75 + Math.cos(ny * 3.1 - t * 0.4) * 1.15);
      const w2 = Math.cos(ny * 5.2 - t * 0.6 + Math.sin(nx * 2.8 + t * 0.5) * 1.3);
      const w3 = Math.sin((nx + ny) * 3.6 - t * 0.45);
      return (w1 * 0.46 + w2 * 0.34 + w3 * 0.2);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const gapX = width < 640 ? 22 : 24;
      const gapY = width < 640 ? 15 : 16;
      const cols = Math.ceil(width / gapX) + 2;
      const rows = Math.ceil(height / gapY) + 3;
      const offsetX = (width - (cols - 1) * gapX) * 0.5;
      const offsetY = (height - (rows - 1) * gapY) * 0.5;
      const amp = width < 640 ? 18 : 26;

      for (let r = 0; r < rows; r++) {
        const baseY = offsetY + r * gapY;
        const ny = baseY / Math.max(1, height);

        for (let c = 0; c < cols; c++) {
          const baseX = offsetX + c * gapX;
          const nx = baseX / Math.max(1, width);

          let field = sampleWave(nx, ny, time);
          let dispX = 0;
          let dispY = field * amp;
          let boost = 0;

          // Interactive cursor magnetic swell & bend
          if (pointer.active) {
            const dx = baseX - pointer.sx;
            const dy = baseY - pointer.sy;
            const distSq = dx * dx + dy * dy;
            const radius = 175;
            if (distSq < radius * radius) {
              const dist = Math.sqrt(distSq);
              const falloff = (1 - dist / radius);
              const smooth = falloff * falloff * (3 - 2 * falloff);
              const inv = dist > 0.001 ? 1 / dist : 0;
              dispX += dx * inv * smooth * 14;
              dispY += dy * inv * smooth * 14 - smooth * 10;
              field += smooth * 0.7;
              boost = Math.max(boost, smooth);
            }
          }

          // Click wave ripples
          for (let i = 0; i < ripples.length; i++) {
            const rip = ripples[i];
            const dx = baseX - rip.x;
            const dy = baseY - rip.y;
            const dist = Math.hypot(dx, dy);
            const ringRadius = rip.age * 360;
            const ringWidth = 56;
            const band = 1 - Math.abs(dist - ringRadius) / ringWidth;
            if (band > 0) {
              const fade = Math.max(0, 1 - rip.age / 1.8);
              const pulse = Math.sin(band * Math.PI) * fade;
              dispY -= pulse * 18;
              field += pulse * 0.85;
              boost = Math.max(boost, pulse);
            }
          }

          // Normalize elevation into dot size & alpha (dark valleys vs bright ridges)
          const level = Math.max(0, Math.min(1, (field + 0.85) / 1.7));
          const intensity = Math.pow(level, 1.55);

          if (intensity < 0.05 && boost < 0.05) continue;

          const px = baseX + dispX;
          const py = baseY + dispY;
          const radius = 0.75 + intensity * 2.9 + boost * 1.15;
          const alpha = Math.min(1, (0.08 + intensity * 0.88 + boost * 0.25) * opacity);

          ctx.beginPath();
          ctx.arc(px, py, radius, 0, Math.PI * 2);
          ctx.fillStyle =
            boost > 0.35
              ? `rgba(${highlightColor}, ${alpha})`
              : `rgba(${dotColor}, ${alpha})`;
          ctx.fill();
        }
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = last ? Math.min(0.05, Math.max(0.001, (now - last) / 1000)) : 1 / 60;
      last = now;

      if (!reduce) {
        time += dt * speed;
      }

      if (pointer.active) {
        const follow = 1 - Math.exp(-dt / 0.09);
        pointer.sx += (pointer.x - pointer.sx) * follow;
        pointer.sy += (pointer.y - pointer.sy) * follow;
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].age += dt;
        if (ripples[i].age > 1.8) ripples.splice(i, 1);
      }

      draw();
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf && visible && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (inside) {
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (!pointer.active) {
          pointer.sx = x;
          pointer.sy = y;
        }
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reduce) return;
      const rect = container.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!inside) return;
      ripples.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, age: 0 });
      if (ripples.length > 4) ripples.shift();
      wake();
    };

    const onVisibility = () => {
      if (!document.hidden) wake();
    };

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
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
    draw();
    if (!reduce) wake();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [dotColor, highlightColor, opacity, speed]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={['pointer-events-none absolute inset-0 overflow-hidden', className]
        .filter(Boolean)
        .join(' ')}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
