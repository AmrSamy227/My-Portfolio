'use client';

import { useId } from 'react';
import { motion } from 'framer-motion';

interface AnimatedLetterAProps {
  /** 'preloader' plays the full signature draw choreography; 'transition' plays a snappier curtain-wipe version */
  variant?: 'preloader' | 'transition';
  className?: string;
}

const EASE_FLOW = [0.22, 1, 0.36, 1] as const;

/**
 * Extracted continuous-tube "A" ribbon from Amr's custom AMR✦ logo,
 * animated with flowing single-stroke path drawing, luminous inner pulse,
 * and the signature electric 4-point star spark in Amr's blue palette.
 */
export function AnimatedLetterA({
  variant = 'preloader',
  className = '',
}: AnimatedLetterAProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `a-rib-grad-${uid}`;
  const sheenId = `a-rib-sheen-${uid}`;
  const starGradId = `a-rib-star-${uid}`;
  const glowId = `a-rib-glow-${uid}`;

  const isFast = variant === 'transition';
  const mainDur = isFast ? 0.42 : 0.92;
  const loopDur = isFast ? 0.32 : 0.65;
  const loopDelay = isFast ? 0.14 : 0.34;
  const starDelay = isFast ? 0.18 : 0.6;

  // Exact extracted rounded-ribbon "A" geometry matching MintWordmark
  const outerRibbon =
    'M 28 96 L 68 42 C 77 29 98 33 98 51 L 98 96';
  const innerLoop =
    'M 28 96 C 21 104 28 112 38 106 L 70 80 C 79 73 91 80 91 91 L 91 98';

  return (
    <div
      className={[
        'relative inline-flex items-center justify-center select-none',
        className || (isFast ? 'size-28 sm:size-32' : 'size-36 sm:size-44'),
      ].join(' ')}
      aria-hidden="true"
    >
      {/* Ambient Radial Halo */}
      <motion.div
        initial={{ opacity: 0, scale: 0.65 }}
        animate={{ opacity: [0.35, 0.7, 0.48], scale: [0.92, 1.08, 1] }}
        transition={{ duration: isFast ? 0.4 : 1.1, ease: EASE_FLOW }}
        className="pointer-events-none absolute inset-2 rounded-full bg-[#38bdf8]/22 blur-2xl"
      />

      {/* Subtle Outer Dashed Orbit Ring */}
      <motion.svg
        viewBox="0 0 136 136"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        initial={{ opacity: 0, rotate: -40 }}
        animate={{ opacity: 0.45, rotate: 320 }}
        transition={{
          opacity: { duration: 0.45 },
          rotate: { duration: 11, repeat: Infinity, ease: 'linear' },
        }}
      >
        <circle
          cx="68"
          cy="68"
          r="60"
          stroke={`url(#${gradId})`}
          strokeWidth="1"
          strokeDasharray="5 12"
          strokeLinecap="round"
        />
      </motion.svg>

      {/* Main Extracted Continuous Ribbon "A" + Floating 4-Point Star */}
      <svg
        viewBox="0 0 136 136"
        fill="none"
        className="relative z-10 h-full w-full overflow-visible drop-shadow-[0_14px_34px_rgba(56,189,248,0.38)]"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="26" x2="0" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="44%" stopColor="#e6f3ff" />
            <stop offset="72%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#1e3fd8" />
          </linearGradient>

          <linearGradient id={sheenId} x1="20" y1="100" x2="108" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#a5d8ff" />
          </linearGradient>

          <radialGradient id={starGradId} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#7dd3fc" />
            <stop offset="100%" stopColor="#1e3fd8" />
          </radialGradient>

          <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Faint Ghost Guide Track (subtle architectural preview before stroke arrives) */}
        <path
          d={outerRibbon}
          stroke="rgba(165, 216, 255, 0.1)"
          strokeWidth="19"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={innerLoop}
          stroke="rgba(165, 216, 255, 0.08)"
          strokeWidth="16"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Animated Outer Tube Ribbon */}
        <motion.path
          d={outerRibbon}
          stroke={`url(#${gradId})`}
          strokeWidth="19"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: mainDur, ease: EASE_FLOW }}
        />

        {/* Animated Inner Loop Ribbon */}
        <motion.path
          d={innerLoop}
          stroke={`url(#${gradId})`}
          strokeWidth="16"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: loopDur, delay: loopDelay, ease: EASE_FLOW }}
        />

        {/* Luminous Traveling Highlight Stroke sweeping smoothly along the ribbon */}
        <motion.path
          d={outerRibbon}
          stroke={`url(#${sheenId})`}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0.2, pathOffset: 0, opacity: 0 }}
          animate={{
            pathLength: [0.16, 0.28, 0.16],
            pathOffset: [0, 0.85, 0],
            opacity: [0, 0.95, 0],
          }}
          transition={{
            duration: isFast ? 0.65 : 1.7,
            delay: loopDelay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Signature Glowing 4-Point Star sparking above right apex */}
        <motion.g
          style={{ transformOrigin: '108px 26px' }}
          initial={{ scale: 0, rotate: -70, opacity: 0 }}
          animate={{
            scale: [0, 1.24, 1],
            rotate: [0, 12, 0],
            opacity: 1,
          }}
          transition={{ duration: 0.62, delay: starDelay, ease: EASE_FLOW }}
        >
          <path
            d="M 108 6 C 110 18 116 24 128 26 C 116 28 110 34 108 46 C 106 34 100 28 88 26 C 100 24 106 18 108 6 Z"
            fill={`url(#${starGradId})`}
            filter={`url(#${glowId})`}
          />
        </motion.g>
      </svg>
    </div>
  );
}
