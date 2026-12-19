'use client';

import { useEffect, useRef } from 'react';

interface AsciiEyePortraitProps {
  src?: string;
  className?: string;
  /** Approximate pixel cell spacing in CSS px */
  cellSize?: number;
}

// Ordered from lightest to densest glyph (skipping tiny faint dots so even shadows read crisply)
const RAMP = ' .:-=+*#%@';

// Exact normalized eye socket coordinates calibrated to /amr-portrait-cutout.png (566x737)
const EYES = [
  { cx: 0.247, cy: 0.495, rx: 0.044, ry: 0.019, bright: 1.0 },
  { cx: 0.491, cy: 0.488, rx: 0.049, ry: 0.02, bright: 0.86 },
] as const;

type CellSample = {
  col: number;
  row: number;
  nx: number;
  ny: number;
  lum: number;
  alpha: number;
  eyeIndex: number; // -1 if not inside eye socket, else 0 or 1
};

export function AsciiEyePortrait({
  src = '/amr-portrait-cutout.png',
  className = '',
  cellSize = 4.6,
}: AsciiEyePortraitProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const img = new Image();
    img.crossOrigin = 'anonymous';

    let disposed = false;
    let raf = 0;
    let width = 1;
    let height = 1;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let samples: CellSample[] = [];
    let imgReady = false;

    // Gaze vector in [-1, 1] (smoothed)
    const gaze = { x: 0, y: 0, tx: 0, ty: 0 };
    // Mouse local normalized position for subtle glyph hover shimmer
    const pointer = { nx: -2, ny: -2, active: false };
    let blinkAmount = 0; // 0 = open, 1 = closed
    let nextBlinkAt = performance.now() + 2800;

    // Offscreen sampler canvas
    const sampler = document.createElement('canvas');
    const sctx = sampler.getContext('2d', { willReadFrequently: true });

    const buildGrid = () => {
      width = Math.max(120, container.clientWidth);
      height = Math.max(160, container.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      if (!imgReady || !sctx) return;

      const stepX = Math.max(3.6, width < 300 ? cellSize * 0.92 : cellSize);
      const stepY = stepX * 1.15;
      cols = Math.max(40, Math.floor(width / stepX));
      rows = Math.max(52, Math.floor(height / stepY));

      sampler.width = cols;
      sampler.height = rows;
      sctx.clearRect(0, 0, cols, rows);

      // Fit portrait inside grid preserving aspect ratio (object-contain, object-center)
      const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const boxAspect = width / Math.max(1, height);
      let drawW = cols;
      let drawH = rows;
      let offX = 0;
      let offY = 0;
      if (boxAspect > imgAspect) {
        drawH = rows;
        drawW = Math.round(rows * (imgAspect / (stepX / stepY)));
        offX = Math.floor((cols - drawW) / 2);
      } else {
        drawW = cols;
        drawH = Math.round(cols / (imgAspect * (stepY / stepX)));
        offY = Math.floor((rows - drawH) / 2);
      }

      sctx.drawImage(img, offX, offY, drawW, drawH);
      const pixels = sctx.getImageData(0, 0, cols, rows).data;

      const nextSamples: CellSample[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = (r * cols + c) * 4;
          const a = pixels[i + 3] / 255;
          if (a < 0.08) continue;

          const lumRaw =
            (0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]) / 255;

          // Subtle edge boost from neighbors so facial contours (lips, nose, jawline, brow) pop cleanly
          const lumR = c + 1 < cols ? pixels[(r * cols + c + 1) * 4] / 255 : lumRaw;
          const lumD = r + 1 < rows ? pixels[((r + 1) * cols + c) * 4] / 255 : lumRaw;
          const edge = Math.min(0.24, (Math.abs(lumRaw - lumR) + Math.abs(lumRaw - lumD)) * 0.85);

          // Strong shadow lift so the dark right half of the face & hair remain clearly visible
          const lum = Math.min(1, Math.pow(lumRaw, 0.48) * 0.95 + edge + 0.16);

          // Normalized position relative to portrait image bounds
          const nx = (c - offX) / Math.max(1, drawW);
          const ny = (r - offY) / Math.max(1, drawH);

          let eyeIndex = -1;
          for (let e = 0; e < EYES.length; e++) {
            const eye = EYES[e];
            const dx = (nx - eye.cx) / eye.rx;
            const dy = (ny - eye.cy) / eye.ry;
            if (dx * dx + dy * dy <= 1.15) {
              eyeIndex = e;
              break;
            }
          }

          nextSamples.push({ col: c, row: r, nx, ny, lum, alpha: a, eyeIndex });
        }
      }
      samples = nextSamples;
    };

    img.onload = () => {
      if (disposed) return;
      imgReady = true;
      buildGrid();
    };
    img.src = src;

    const draw = (now: number) => {
      if (disposed) return;
      raf = requestAnimationFrame(draw);

      if (!imgReady || samples.length === 0) return;

      // Smooth gaze interpolation; if idle on mobile, add subtle organic micro-look
      if (!reduce) {
        gaze.x += (gaze.tx - gaze.x) * 0.14;
        gaze.y += (gaze.ty - gaze.y) * 0.14;

        if (now > nextBlinkAt) {
          const elapsed = now - nextBlinkAt;
          if (elapsed < 190) {
            blinkAmount = Math.sin((elapsed / 190) * Math.PI);
          } else {
            blinkAmount = 0;
            nextBlinkAt = now + 3400 + Math.random() * 2400;
          }
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const stepX = width / Math.max(1, cols);
      const stepY = height / Math.max(1, rows);
      const fontSize = Math.max(5.5, stepX * 1.24);

      ctx.font = `600 ${fontSize.toFixed(1)}px "Geist Mono", ui-monospace, SFMono-Regular, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Draw portrait ASCII glyphs (excluding eye sockets which we draw dynamically)
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        if (s.eyeIndex !== -1) continue;

        const px = (s.col + 0.5) * stepX;
        const py = (s.row + 0.5) * stepY;

        let lum = s.lum;
        if (pointer.active && !reduce) {
          const pdx = s.nx - pointer.nx;
          const pdy = s.ny - pointer.ny;
          const dist2 = pdx * pdx + pdy * pdy;
          if (dist2 < 0.025) {
            const boost = (1 - dist2 / 0.025) * 0.25;
            lum = Math.min(1, lum + boost);
          }
        }

        const charIdx = Math.min(
          RAMP.length - 1,
          Math.max(2, Math.floor(lum * (RAMP.length - 1))),
        );
        const ch = RAMP[charIdx];

        // Map luminance to crisp readable palette: royal sky -> bright cyan -> ice white
        let color: string;
        if (lum > 0.72) {
          color = `rgba(248, 250, 255, ${(s.alpha * 0.98).toFixed(2)})`;
        } else if (lum > 0.48) {
          color = `rgba(147, 217, 255, ${(s.alpha * 0.94).toFixed(2)})`;
        } else if (lum > 0.28) {
          color = `rgba(72, 168, 252, ${(s.alpha * 0.88).toFixed(2)})`;
        } else {
          color = `rgba(59, 130, 246, ${(s.alpha * 0.76).toFixed(2)})`;
        }

        ctx.fillStyle = color;
        ctx.fillText(ch, px, py);
      }

      // Draw dynamic mouse-tracking eyes
      const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const boxAspect = width / Math.max(1, height);
      const renderW = boxAspect > imgAspect ? height * imgAspect : width;
      const renderH = boxAspect > imgAspect ? height : width / imgAspect;
      const renderOffX = (width - renderW) / 2;
      const renderOffY = (height - renderH) / 2;

      for (let e = 0; e < EYES.length; e++) {
        const eye = EYES[e];
        const ex = renderOffX + eye.cx * renderW;
        const ey = renderOffY + eye.cy * renderH;
        const erx = eye.rx * renderW;
        const ery = eye.ry * renderH * Math.max(0.12, 1 - blinkAmount * 0.88);

        // Soft glowing eye sclera backdrop in ASCII dots
        for (let i = 0; i < samples.length; i++) {
          const s = samples[i];
          if (s.eyeIndex !== e) continue;
          const px = (s.col + 0.5) * stepX;
          const py = (s.row + 0.5) * stepY;

          // Check vertical blink squeeze
          if (Math.abs(py - ey) > ery * 1.1) {
            ctx.fillStyle = `rgba(56, 189, 248, ${(0.55 * eye.bright).toFixed(2)})`;
            ctx.fillText('-', px, py);
          } else {
            ctx.fillStyle = `rgba(219, 234, 254, ${(0.82 * eye.bright).toFixed(2)})`;
            ctx.fillText('·', px, py);
          }
        }

        // Moving pupil/iris following cursor inside eye bounds
        if (blinkAmount < 0.72) {
          const maxMoveX = erx * 0.46;
          const maxMoveY = ery * 0.36;
          const pupilX = ex + gaze.x * maxMoveX;
          const pupilY = ey + gaze.y * maxMoveY;

          // Glowing cyan iris ring
          ctx.save();
          ctx.shadowColor = 'rgba(56, 189, 248, 0.95)';
          ctx.shadowBlur = 12;
          ctx.fillStyle = `rgba(125, 211, 252, ${(0.98 * eye.bright).toFixed(2)})`;
          ctx.font = `700 ${Math.round(fontSize * 1.9)}px "Geist Mono", monospace`;
          ctx.fillText('@', pupilX, pupilY);

          // Crisp dark pupil core + specular catchlight
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#050811';
          ctx.beginPath();
          ctx.arc(pupilX, pupilY, Math.max(2.6, fontSize * 0.42), 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(
            pupilX - Math.max(1.4, fontSize * 0.2),
            pupilY - Math.max(1.4, fontSize * 0.2),
            Math.max(1.2, fontSize * 0.18),
            0,
            Math.PI * 2,
          );
          ctx.fill();
          ctx.restore();
        }
      }
    };

    const updateGazeFromClient = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      // Anchor gaze center near the eyes (37% from left, 49% from top of portrait box)
      const originX = rect.left + rect.width * 0.37;
      const originY = rect.top + rect.height * 0.49;
      const dx = (clientX - originX) / Math.max(180, window.innerWidth * 0.42);
      const dy = (clientY - originY) / Math.max(160, window.innerHeight * 0.42);
      gaze.tx = Math.max(-1, Math.min(1, dx));
      gaze.ty = Math.max(-1, Math.min(1, dy));

      pointer.nx = (clientX - rect.left) / Math.max(1, rect.width);
      pointer.ny = (clientY - rect.top) / Math.max(1, rect.height);
      pointer.active =
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom;
    };

    const onPointerMove = (e: PointerEvent) => {
      updateGazeFromClient(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        updateGazeFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const ro = new ResizeObserver(buildGrid);
    ro.observe(container);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    raf = requestAnimationFrame(draw);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [src, cellSize]);

  return (
    <div
      ref={containerRef}
      className={['relative h-full w-full select-none', className].filter(Boolean).join(' ')}
      aria-label="Interactive ASCII portrait of Amr Sami"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
