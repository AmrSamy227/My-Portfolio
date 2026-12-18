import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  strength?: number;
  ariaLabel?: string;
}

export function MagneticButton({
  children,
  className = '',
  href,
  target,
  rel,
  onClick,
  variant = 'primary',
  strength = 0.22,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setPos({
      x: (e.clientX - cx) * strength,
      y: (e.clientY - cy) * strength,
    });
  };

  const reset = () => setPos({ x: 0, y: 0 });

  const base =
    'group inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] cursor-pointer select-none whitespace-nowrap';

  const variants = {
    primary:
      'bg-[#f4f7ff] text-[#050811] hover:bg-[#38bdf8] hover:text-[#050811] shadow-[0_0_28px_-8px_rgba(56,189,248,0.55)]',
    secondary:
      'border border-[var(--border-strong)] bg-[#0c1324]/70 text-[#f4f7ff] backdrop-blur-md hover:border-[#38bdf8]/60 hover:bg-[#111a30]/90',
    ghost: 'text-[var(--muted-foreground)] hover:text-[#f4f7ff] px-3',
  };

  const classes = [base, variants[variant], className].filter(Boolean).join(' ');

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: 'spring', stiffness: 280, damping: 20, mass: 0.35 }}
      className="inline-block"
    >
      {href ? (
        <a href={href} target={target} rel={rel} className={classes} aria-label={ariaLabel} onClick={onClick}>
          {children}
        </a>
      ) : (
        <button type="button" className={classes} onClick={onClick} aria-label={ariaLabel}>
          {children}
        </button>
      )}
    </motion.div>
  );
}
