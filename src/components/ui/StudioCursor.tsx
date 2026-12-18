'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

type CursorMode = 'default' | 'interactive' | 'drag';

export function StudioCursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');

  const mouseX = useMotionValue(-120);
  const mouseY = useMotionValue(-120);

  const ringX = useSpring(mouseX, { stiffness: 380, damping: 28, mass: 0.3 });
  const ringY = useSpring(mouseY, { stiffness: 380, damping: 28, mass: 0.3 });

  useEffect(() => {
    const finePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!finePointer || reduce) return undefined;

    setEnabled(true);
    document.documentElement.classList.add('has-custom-cursor');

    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      const target = e.target as HTMLElement | null;
      const customMode = target
        ?.closest<HTMLElement>('[data-cursor]')
        ?.getAttribute('data-cursor');

      if (customMode === 'drag') {
        setMode('drag');
      } else if (target?.closest('a, button, input, textarea, select, [role="button"]')) {
        setMode('interactive');
      } else {
        setMode('default');
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, [mouseX, mouseY]);

  if (!enabled) return null;

  const isDrag = mode === 'drag';

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: ringX, y: ringY }}
      className={[
        'pointer-events-none fixed left-0 top-0 z-[160] hidden md:block -translate-x-1/2 -translate-y-1/2',
        isDrag ? '' : 'mix-blend-difference',
      ].join(' ')}
    >
      <div
        className={[
          'flex items-center justify-center rounded-full transition-all duration-200 ease-out',
          isDrag
            ? 'size-16 bg-[#f6f8ff] text-[#050811] shadow-[0_12px_32px_rgba(56,189,248,0.45)]'
            : mode === 'interactive'
              ? 'size-12 border border-[#38bdf8] bg-white/10'
              : 'size-9 border border-white/60 bg-transparent',
        ].join(' ')}
      >
        {isDrag ? (
          <span className="font-mono text-[11px] font-semibold tracking-wider uppercase">
            Drag
          </span>
        ) : (
          <span
            className={[
              'rounded-full transition-all duration-200',
              mode === 'interactive' ? 'size-2 bg-[#38bdf8]' : 'size-1.5 bg-white',
            ].join(' ')}
          />
        )}
      </div>
    </motion.div>
  );
}
