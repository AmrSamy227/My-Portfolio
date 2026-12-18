const MARQUEE_WORDS = [
  { label: 'Full-Stack', filled: false },
  { label: 'SaaS & RBAC', filled: true },
  { label: 'Three.js 3D', filled: false },
  { label: 'Django REST', filled: true },
  { label: 'Next.js', filled: false },
  { label: 'NASA Space Apps', filled: true },
  { label: 'PostgreSQL', filled: false },
  { label: 'Motion Craft', filled: true },
];

export function MarqueeStrip() {
  const repeated = [...MARQUEE_WORDS, ...MARQUEE_WORDS];

  return (
    <div
      className="marquee-wrapper relative overflow-hidden bg-transparent py-10 sm:py-14 select-none"
      aria-label="Capabilities marquee"
      style={{
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
        maskImage:
          'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
      }}
    >
      <div className="marquee-track flex items-center gap-10 sm:gap-14">
        {repeated.map((item, idx) => (
          <span
            key={`${item.label}-${idx}`}
            className="shrink-0 font-display text-5xl sm:text-7xl lg:text-[5.75rem] font-bold leading-none tracking-[-0.035em] transition-colors duration-300"
            style={
              item.filled
                ? { color: 'rgba(165, 216, 255, 0.16)' }
                : {
                    color: 'transparent',
                    WebkitTextStroke: '1px rgba(165, 216, 255, 0.28)',
                  }
            }
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
