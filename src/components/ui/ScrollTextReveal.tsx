'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';

interface ScrollTextRevealProps {
  text: string;
  accentWords?: string[];
  eyebrow?: string;
  className?: string;
}

function Word({
  word,
  range,
  progress,
  isAccent,
}: {
  word: string;
  range: [number, number];
  progress: MotionValue<number>;
  isAccent: boolean;
}) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  const y = useTransform(progress, range, [6, 0]);

  return (
    <motion.span
      style={{ opacity, y }}
      className={[
        'inline-block transition-colors',
        isAccent
          ? 'bg-gradient-to-r from-[#a5d8ff] to-[#38bdf8] bg-clip-text text-transparent'
          : 'text-[#f6f8ff]',
      ].join(' ')}
    >
      {word}
    </motion.span>
  );
}

export function ScrollTextReveal({
  text,
  accentWords = [],
  eyebrow = 'Studio Manifesto',
  className = '',
}: ScrollTextRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 82%', 'end 42%'],
  });

  const words = text.split(' ');
  const accentSet = new Set(accentWords.map((w) => w.toLowerCase()));

  return (
    <section
      ref={containerRef}
      className={['relative py-20 sm:py-28 bg-[#050811]', className].filter(Boolean).join(' ')}
    >
      <div className="mx-auto flex w-[min(1120px,92%)] flex-col gap-6">
        <div className="flex items-center gap-3">
          <span className="size-1.5 rounded-full bg-[#38bdf8]" aria-hidden="true" />
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#38bdf8]">
            {eyebrow}
          </span>
        </div>

        <p className="flex flex-wrap gap-x-[0.32em] gap-y-2 font-display text-2xl sm:text-4xl lg:text-[3.1rem] font-semibold leading-[1.18] tracking-[-0.025em]">
          {words.map((word, i) => {
            const start = i / words.length;
            const end = start + 1 / words.length;
            const clean = word.replace(/[.,—!?]/g, '').toLowerCase();
            return (
              <Word
                key={`${word}-${i}`}
                word={word}
                range={[start, end]}
                progress={scrollYProgress}
                isAccent={accentSet.has(clean)}
              />
            );
          })}
        </p>
      </div>
    </section>
  );
}

export default ScrollTextReveal;
