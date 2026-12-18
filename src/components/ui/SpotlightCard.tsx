import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';

interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

export function SpotlightCard({ children, className = '', onMouseMove, onMouseLeave, ...rest }: SpotlightCardProps) {
  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--spot-x', `${x}px`);
    e.currentTarget.style.setProperty('--spot-y', `${y}px`);
    e.currentTarget.style.setProperty('--spot-opacity', '1');
    onMouseMove?.(e);
  };

  const handleMouseLeave = (e: MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--spot-opacity', '0');
    onMouseLeave?.(e);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={[
        'spotlight-surface rounded-2xl border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur-sm transition-colors duration-300 hover:border-[var(--border-strong)]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
