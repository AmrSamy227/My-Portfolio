'use client';

import type { ReactNode } from 'react';

interface HeavySheetProps {
  children: ReactNode;
  className?: string;
  /** Layer stacking order so each rounded sheet slides cleanly over the previous section */
  zIndexClass?: string;
}

/**
 * Clean overlapping rounded-sheet wrapper matching `d:\section scroll.mp4`:
 * steady crisp corners with zero scale distortion, overlapping smoothly over
 * the section beneath it with a soft natural scroll elevation.
 */
export function HeavySheet({
  children,
  className = '',
  zIndexClass = 'z-10',
}: HeavySheetProps) {
  return (
    <div
      className={[
        'relative w-full',
        zIndexClass,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}
