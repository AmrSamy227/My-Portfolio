import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const LAYERS = [
  {
    index: 0,
    number: '1',
    plateLabel: 'Your data & schema',
    title: 'Design the data foundation',
    description:
      'Multi-tenant PostgreSQL & MySQL schemas, indexed relations, RBAC tables, and clean migrations built to scale safely from day one.',
  },
  {
    index: 1,
    number: '2',
    plateLabel: 'APIs & logic layer',
    title: 'Wire APIs & real-time logic',
    description:
      'Django REST, Flask ML pipelines, FastAPI, and PHP 8 endpoints with JWT authentication, invitations, and predictable JSON contracts.',
  },
  {
    index: 2,
    number: '3',
    plateLabel: 'Finished interface',
    title: 'Ship motion & 3D interfaces',
    description:
      'Next.js, TypeScript, React Query, Three.js WebGL scenes, and Framer Motion — crisp RTL & responsive UX crafted for every frame.',
  },
];

// Fixed dot-matrix coords for middle layer neural glow (purely decorative)
const DOT_GRID = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  lit: [4, 7, 9, 12, 14, 18, 21, 24].includes(i),
}));

export function ThreeLayers() {
  const [active, setActive] = useState(1);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % LAYERS.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="grid gap-14 lg:grid-cols-12 lg:items-center">
      {/* Left: Stacked 3D Isometric Glass Layers */}
      <div
        className="relative flex min-h-[360px] sm:min-h-[440px] items-center justify-center lg:col-span-6 select-none"
        style={{ perspective: '1200px' }}
      >
        {/* Ambient radial blue glow behind active plate */}
        <motion.div
          aria-hidden="true"
          animate={{ y: active === 2 ? -64 : active === 1 ? 0 : 64 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute size-72 rounded-full bg-[#38bdf8]/22 blur-[90px]"
        />

        <div
          className="relative w-[260px] sm:w-[340px] h-[240px] sm:h-[280px]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Layer 0: Bottom — Data & Storage */}
          <motion.button
            type="button"
            onClick={() => setActive(0)}
            aria-label="Inspect layer 1: Data and schema"
            animate={{
              y: active === 0 ? 52 : 74,
              scale: active === 0 ? 1.04 : 0.96,
              opacity: active === 0 ? 1 : 0.42,
            }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transform: 'rotateX(56deg) rotateZ(-36deg)',
              transformStyle: 'preserve-3d',
            }}
            className={[
              'absolute inset-x-0 top-12 mx-auto h-[170px] sm:h-[210px] w-full rounded-2xl border p-5 text-left transition-shadow duration-500 cursor-pointer focus:outline-none',
              active === 0
                ? 'z-30 border-[#38bdf8] bg-gradient-to-br from-[#0e2046]/95 to-[#060c1d]/95 shadow-[0_0_55px_-8px_rgba(56,189,248,0.65)]'
                : 'z-10 border-[var(--border)] bg-[#080e1c]/90',
            ].join(' ')}
          >
            <div className="grid grid-cols-3 gap-2.5 h-[72%]">
              {[0, 1, 2, 3, 4, 5].map((cell) => (
                <div
                  key={cell}
                  className={[
                    'rounded-lg border transition-colors',
                    active === 0 && (cell === 1 || cell === 4)
                      ? 'border-[#38bdf8]/60 bg-[#38bdf8]/20'
                      : 'border-white/5 bg-white/[0.03]',
                  ].join(' ')}
                />
              ))}
            </div>
            <span className="mt-3 block font-mono text-[11px] text-[#a5d8ff]">
              {LAYERS[0].plateLabel}
            </span>
          </motion.button>

          {/* Layer 1: Middle — APIs & Logic (Dot-matrix neural grid matching reference) */}
          <motion.button
            type="button"
            onClick={() => setActive(1)}
            aria-label="Inspect layer 2: APIs and logic"
            animate={{
              y: active === 1 ? -6 : active === 0 ? -12 : 12,
              scale: active === 1 ? 1.04 : 0.97,
              opacity: active === 1 ? 1 : 0.45,
            }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transform: 'rotateX(56deg) rotateZ(-36deg)',
              transformStyle: 'preserve-3d',
            }}
            className={[
              'absolute inset-x-0 top-12 mx-auto h-[170px] sm:h-[210px] w-full rounded-2xl border p-5 text-left transition-shadow duration-500 cursor-pointer focus:outline-none',
              active === 1
                ? 'z-30 border-[#38bdf8] bg-gradient-to-br from-[#0e2046]/95 to-[#060c1d]/95 shadow-[0_0_55px_-8px_rgba(56,189,248,0.75)]'
                : 'z-20 border-[var(--border)] bg-[#080e1c]/90',
            ].join(' ')}
          >
            <div className="grid grid-cols-7 gap-3 pt-2 h-[72%] place-items-center">
              {DOT_GRID.map((dot) => (
                <span
                  key={dot.id}
                  className={[
                    'rounded-full transition-all duration-500',
                    dot.lit && active === 1
                      ? 'size-2 bg-[#a5d8ff] shadow-[0_0_12px_#38bdf8]'
                      : 'size-1 bg-[#38bdf8]/30',
                  ].join(' ')}
                />
              ))}
            </div>
            <span className="mt-3 block font-mono text-[11px] text-[#a5d8ff]">
              {LAYERS[1].plateLabel}
            </span>
          </motion.button>

          {/* Layer 2: Top — UI & 3D Animation */}
          <motion.button
            type="button"
            onClick={() => setActive(2)}
            aria-label="Inspect layer 3: Finished interface"
            animate={{
              y: active === 2 ? -64 : -78,
              scale: active === 2 ? 1.04 : 0.96,
              opacity: active === 2 ? 1 : 0.42,
            }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transform: 'rotateX(56deg) rotateZ(-36deg)',
              transformStyle: 'preserve-3d',
            }}
            className={[
              'absolute inset-x-0 top-12 mx-auto h-[170px] sm:h-[210px] w-full rounded-2xl border p-5 text-left transition-shadow duration-500 cursor-pointer focus:outline-none',
              active === 2
                ? 'z-30 border-[#38bdf8] bg-gradient-to-br from-[#0e2046]/95 to-[#060c1d]/95 shadow-[0_0_55px_-8px_rgba(56,189,248,0.65)]'
                : 'z-20 border-[var(--border)] bg-[#080e1c]/90',
            ].join(' ')}
          >
            <div className="flex flex-col gap-3 pt-2 h-[72%]">
              <span
                className={[
                  'h-2 w-1/3 rounded-full transition-colors',
                  active === 2 ? 'bg-[#38bdf8] shadow-[0_0_10px_#38bdf8]' : 'bg-[#38bdf8]/40',
                ].join(' ')}
              />
              <span className="h-2 w-full rounded-full bg-white/10" />
              <span className="h-2 w-5/6 rounded-full bg-white/10" />
              <span className="h-2 w-4/6 rounded-full bg-white/10" />
              <span className="h-2 w-3/4 rounded-full bg-white/5" />
            </div>
            <span className="mt-3 block font-mono text-[11px] text-[#a5d8ff]">
              {LAYERS[2].plateLabel}
            </span>
          </motion.button>
        </div>
      </div>

      {/* Right: Editorial Heading + Interactive Numbered Steps */}
      <div className="flex flex-col gap-10 lg:col-span-6">
        <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#f6f8ff] leading-[1.08]">
          Three layers between a database and shipped animation
        </h2>

        <div className="flex flex-col gap-6">
          {LAYERS.map((layer) => {
            const isActive = active === layer.index;
            return (
              <button
                key={layer.number}
                type="button"
                onClick={() => setActive(layer.index)}
                className="group flex items-start gap-4 text-left cursor-pointer focus:outline-none"
              >
                <span
                  className={[
                    'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold transition-all duration-300',
                    isActive
                      ? 'bg-[#38bdf8] text-[#050811] shadow-[0_0_20px_rgba(56,189,248,0.65)]'
                      : 'border border-[var(--border)] bg-[#0c1324] text-[var(--muted-foreground)] group-hover:border-[#38bdf8]/50',
                  ].join(' ')}
                >
                  {layer.number}
                </span>
                <div className="flex flex-col gap-1.5">
                  <h3
                    className={[
                      'font-display text-base sm:text-lg font-semibold transition-colors duration-300',
                      isActive ? 'text-[#f6f8ff]' : 'text-[#8fa0bd]/60 group-hover:text-[#cfdcef]',
                    ].join(' ')}
                  >
                    {layer.title}
                  </h3>
                  <p
                    className={[
                      'text-sm leading-relaxed transition-colors duration-300 max-w-md',
                      isActive ? 'text-[#b9cce8]' : 'text-[#8fa0bd]/40',
                    ].join(' ')}
                  >
                    {layer.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
