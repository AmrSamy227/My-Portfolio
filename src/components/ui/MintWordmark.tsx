import { useId } from 'react';

interface MintWordmarkProps {
  className?: string;
}

/**
 * Custom continuous-tube rounded AMR✦ wordmark recreated from the user's logo,
 * adapted to Amr Sami's Ice White → Sky Blue → Royal Blue palette.
 */
export function MintWordmark({ className = '' }: MintWordmarkProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `amr-logo-grad-${uid}`;
  const starGradId = `amr-star-grad-${uid}`;
  const starGlowId = `amr-star-glow-${uid}`;

  return (
    <span className={['inline-flex items-center select-none', className].filter(Boolean).join(' ')}>
      <svg
        viewBox="0 0 368 122"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="AMR"
        className="h-[1.35em] w-auto overflow-visible"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="26" x2="0" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="42%" stopColor="#eef6ff" />
            <stop offset="68%" stopColor="#7dd3fc" />
            <stop offset="100%" stopColor="#1e3fd8" />
          </linearGradient>

          <radialGradient id={starGradId} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#7dd3fc" />
            <stop offset="100%" stopColor="#1e3fd8" />
          </radialGradient>

          <filter id={starGlowId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Continuous Rounded Ribbon Letter: A */}
        <path
          d="M 22 96 L 62 44 C 71 32 90 36 90 52 L 90 96 C 90 100 94 103 99 101"
          stroke={`url(#${gradId})`}
          strokeWidth="17"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Inner Diagonal Loop Stroke completing the distinctive A ribbon */}
        <path
          d="M 22 96 C 17 102 24 108 32 103 L 64 79 C 72 73 84 79 84 89 L 84 97"
          stroke={`url(#${gradId})`}
          strokeWidth="14.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Continuous Rounded Ribbon Letter: M */}
        <path
          d="M 122 98 L 122 50 C 122 33 152 33 152 50 L 152 88 C 152 102 174 102 174 88 L 174 50 C 174 33 204 33 204 50 L 204 98"
          stroke={`url(#${gradId})`}
          strokeWidth="17"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Bold Rounded Letter: R */}
        <path
          d="M 236 42 L 274 42 C 296 42 296 72 274 72 L 252 72 C 244 72 241 78 241 85 L 241 98"
          stroke={`url(#${gradId})`}
          strokeWidth="17"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Curved Sweeping R Leg */}
        <path
          d="M 262 72 C 276 72 284 82 294 98"
          stroke={`url(#${gradId})`}
          strokeWidth="17"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Signature Glowing 4-Point Star above R */}
        <path
          d="M 332 4 C 334.5 18 342 25.5 356 28 C 342 30.5 334.5 38 332 52 C 329.5 38 322 30.5 308 28 C 322 25.5 329.5 18 332 4 Z"
          fill={`url(#${starGradId})`}
          filter={`url(#${starGlowId})`}
        />
      </svg>
    </span>
  );
}
