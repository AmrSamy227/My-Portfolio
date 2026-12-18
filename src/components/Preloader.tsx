'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AnimatedLetterA } from './ui/AnimatedLetterA';

const CURVE_EASE = [0.76, 0, 0.24, 1] as const;

export function Preloader() {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduce) {
      setProgress(100);
      const quick = window.setTimeout(() => setVisible(false), 180);
      return () => window.clearTimeout(quick);
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const duration = 1150;
    const start = performance.now();
    let raf = 0;
    let exitTimer = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Silky expo-out / cubic ease curve
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        exitTimer = window.setTimeout(() => {
          setVisible(false);
          document.body.style.overflow = prevOverflow;
        }, 180);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(exitTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <div
          key="mint-preloader-wrap"
          className="fixed inset-0 z-[240] overflow-hidden pointer-events-none select-none"
          aria-live="polite"
          aria-label="Loading portfolio"
        >
          {/* Trailing Electric Blue Curved Ribbon (Mint video exact exit sweep) */}
          <motion.div
            initial={{ y: '0%' }}
            exit={{
              y: '-115%',
              transition: { duration: 0.92, delay: 0.08, ease: CURVE_EASE },
            }}
            className="absolute inset-0 bg-gradient-to-b from-[#1e3fd8] via-[#2563eb] to-[#38bdf8] shadow-[0_24px_80px_rgba(56,189,248,0.4)]"
          >
            {/* Large curved bottom lip */}
            <svg
              viewBox="0 0 1440 120"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute left-0 right-0 -bottom-[118px] h-[120px] w-full text-[#38bdf8]"
            >
              <path d="M0,0 Q720,120 1440,0 L1440,0 L0,0 Z" fill="currentColor" />
            </svg>
          </motion.div>

          {/* Primary Obsidian Curtain Sheet with Minimal Centered AMR✦ Logo */}
          <motion.div
            initial={{ y: '0%' }}
            exit={{
              y: '-115%',
              transition: { duration: 0.8, ease: CURVE_EASE },
            }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-[#04070f]"
          >
            {/* Soft ambient glow directly behind mark */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 size-[320px] rounded-full bg-[#38bdf8]/14 blur-[110px]"
            />

            {/* Centered Motion-Graphics Letter "A" Monogram */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.08, y: -16, transition: { duration: 0.28 } }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex flex-col items-center gap-7"
            >
              <AnimatedLetterA variant="preloader" />

              {/* Ultra-clean hairline loading bar + subtle percentage */}
              <div className="flex w-44 sm:w-56 flex-col items-center gap-2.5">
                <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#1e3fd8] via-[#38bdf8] to-[#e0f2fe] transition-[width] duration-75"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="font-mono text-[11px] tabular-nums tracking-[0.22em] text-[#8fa0bd]">
                  {String(progress).padStart(2, '0')}%
                </span>
              </div>
            </motion.div>

            {/* Curved bottom lip matching the trailing blue ribbon */}
            <svg
              viewBox="0 0 1440 110"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute left-0 right-0 -bottom-[108px] h-[110px] w-full text-[#04070f]"
            >
              <path d="M0,0 Q720,110 1440,0 L1440,0 L0,0 Z" fill="currentColor" />
            </svg>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
