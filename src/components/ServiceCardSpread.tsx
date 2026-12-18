'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ChevronRight, Clock } from 'lucide-react';
import { serviceDetails } from '../data/services';
import { projects, type Project } from '../data/projects';
import { Link } from '../lib/router';

/** Crisp compact thumbnail specifically tuned for small stacked shelf cards (zero giant overflowing pills!) */
function ShelfCardThumb({ project }: { project: Project }) {
  if (project.imageSrc) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-[10px] bg-[#0a0f1c]">
        <img
          src={project.imageSrc}
          alt={project.name}
          loading="eager"
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050811]/75 via-transparent to-transparent" />
        <span className="absolute bottom-2 left-2.5 font-mono text-[8px] font-medium uppercase tracking-wider text-white/90">
          {project.name}
        </span>
      </div>
    );
  }

  if (project.visualTheme === 'handoff') {
    return (
      <div className="flex h-full w-full flex-col justify-between overflow-hidden rounded-[10px] bg-gradient-to-br from-[#0e2159] via-[#08122d] to-[#050811] p-2.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[7px] uppercase tracking-wider text-[#38bdf8]">
            HANDOFF
          </span>
          <span className="size-1.5 rounded-full bg-emerald-400" />
        </div>
        <div className="my-auto flex flex-col gap-1">
          <div className="flex items-center justify-between rounded bg-[#102048]/95 px-2 py-1 border border-white/10">
            <span className="inline-flex items-center gap-1 text-[7px] text-white">
              <CheckCircle2 className="size-2 text-emerald-400 shrink-0" />
              Design v3
            </span>
            <span className="text-[6px] text-emerald-300">OK</span>
          </div>
          <div className="flex items-center justify-between rounded bg-[#13285c]/95 px-2 py-1 border border-[#38bdf8]/35">
            <span className="inline-flex items-center gap-1 text-[7px] text-white">
              <Clock className="size-2 text-[#38bdf8] shrink-0" />
              RBAC Flow
            </span>
            <span className="text-[6px] text-[#7dd3fc]">Rev</span>
          </div>
        </div>
        <span className="font-mono text-[6.5px] text-[#9fb2ce]">DRF · Next.js</span>
      </div>
    );
  }

  if (project.visualTheme === 'cinemaverse') {
    return (
      <div className="flex h-full w-full flex-col justify-between overflow-hidden rounded-[10px] bg-gradient-to-b from-[#13296e] via-[#091433] to-[#050811] p-2.5">
        <span className="font-mono text-[7px] uppercase tracking-wider text-[#7dd3fc]">
          CinemaVerse
        </span>
        <div className="my-auto flex flex-col items-center gap-1.5">
          <div className="h-1.5 w-3/4 rounded-t-[100%] border-t border-[#bae6fd] bg-gradient-to-b from-[#38bdf8]/50 to-transparent shadow-[0_-4px_12px_rgba(56,189,248,0.65)]" />
          <div className="grid grid-cols-6 gap-0.5">
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                className={[
                  'h-1.5 w-2 rounded-t-[2px]',
                  i === 4 || i === 5 || i === 8 ? 'bg-[#38bdf8]' : 'bg-[#1e3fd8]/75',
                ].join(' ')}
              />
            ))}
          </div>
        </div>
        <span className="font-mono text-[6.5px] text-[#9fb2ce]">VOX MAX · 3D</span>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col justify-between overflow-hidden rounded-[10px] bg-gradient-to-br from-[#102563] via-[#07112b] to-[#04060d] p-2.5">
      <span className="font-mono text-[7px] uppercase tracking-wider text-[#bae6fd]">
        Galactic Museum
      </span>
      <div className="relative my-auto flex items-center justify-center">
        <div className="size-10 rounded-full border border-dashed border-[#38bdf8]/55" />
        <div className="absolute size-6 rounded-full border border-[#a5d8ff]/40" />
        <div className="absolute size-3 rounded-full bg-gradient-to-br from-[#38bdf8] to-[#1e3fd8] shadow-[0_0_12px_#38bdf8]" />
      </div>
      <span className="font-mono text-[6.5px] text-[#9fb2ce]">NASA 2026 · 3D</span>
    </div>
  );
}

const COVER_META: Record<
  string,
  { line1: string; line2: string; watermark: string; cta: string; image: string }
> = {
  saas: {
    line1: 'Ship fast,',
    line2: 'scale cleanly.',
    watermark: 'saas',
    cta: 'DRF',
    image: '/services/saas.jpg',
  },
  webgl: {
    line1: 'Build worlds,',
    line2: 'in 60fps.',
    watermark: 'webgl',
    cta: '3D',
    image: '/services/webgl.jpg',
  },
  backend: {
    line1: 'Data first,',
    line2: 'always solid.',
    watermark: 'api',
    cta: 'SQL',
    image: '/services/backend.jpg',
  },
  crm: {
    line1: '21 modules,',
    line2: 'one hub.',
    watermark: 'crm',
    cta: 'PHP',
    image: '/services/crm.jpg',
  },
  ai: {
    line1: 'Models live,',
    line2: 'clear UI.',
    watermark: 'ai',
    cta: 'ML',
    image: '/services/ai.jpg',
  },
  rtl: {
    line1: 'AR & EN,',
    line2: 'zero shift.',
    watermark: 'rtl',
    cta: 'UX',
    image: '/services/rtl.jpg',
  },
};

/** Sleek resting cover card using bespoke dark editorial imagery matching the uploaded reference */
function RestingServiceCover({ id }: { id: string }) {
  const meta = COVER_META[id] ?? COVER_META.saas!;
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[13px] bg-[#070a10] p-3 text-white">
      {/* Generated dark cinematic background image */}
      <img
        src={meta.image}
        alt=""
        loading="eager"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
      />
      {/* Subtle dark top-left scrim so the crisp title pops cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_80%_at_18%_18%,rgba(5,7,12,0.82)_0%,rgba(5,7,12,0.32)_55%,rgba(5,7,12,0.45)_100%)]"
      />

      {/* Tiny Top Browser/App Chrome */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-white/90" />
          <span className="size-1 rounded-full bg-white/35" />
        </span>
        <span className="rounded-full bg-[#f6f8ff] px-2 py-[1px] font-mono text-[6px] font-semibold text-[#050811] shadow-sm">
          {meta.cta}
        </span>
      </div>

      {/* Crisp Left-Aligned Two-Line Editorial Title */}
      <div className="relative z-10 my-auto">
        <p className="font-display text-[11px] sm:text-[12px] font-medium leading-[1.12] tracking-[-0.02em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
          {meta.line1}
          <br />
          <span className="text-[#c5d1e3]">{meta.line2}</span>
        </p>
      </div>

      {/* Giant Subtle Translucent Watermark Word along bottom edge */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 left-2 right-2 select-none font-display text-[2.2rem] font-semibold leading-none tracking-[-0.05em] text-white/[0.16] lowercase"
      >
        {meta.watermark}
      </span>
    </div>
  );
}

/**
 * Velora CardStack-inspired resting stack geometry (offset = 10px, scale step = 0.055)
 * with wide, crisp tilted left-fan spread on hover.
 */
const STACK_OFFSET = 6;
const BACK_LAYERS = [
  {
    bg: 'bg-[#20242c]',
    rest: { x: 0, y: -STACK_OFFSET * 1, rotate: 0, scale: 0.965, opacity: 0.96 },
    hover: { x: -34, y: -12, rotate: -7, scale: 0.96, opacity: 1 },
  },
  {
    bg: 'bg-[#1a1e25]',
    rest: { x: 0, y: -STACK_OFFSET * 2, rotate: 0, scale: 0.93, opacity: 0.88 },
    hover: { x: -68, y: -20, rotate: -13, scale: 0.92, opacity: 0.95 },
  },
  {
    bg: 'bg-[#15181f]',
    rest: { x: 0, y: -STACK_OFFSET * 3, rotate: 0, scale: 0.895, opacity: 0.74 },
    hover: { x: -102, y: -28, rotate: -19, scale: 0.88, opacity: 0.88 },
  },
  {
    bg: 'bg-[#101319]',
    rest: { x: 0, y: -STACK_OFFSET * 4, rotate: 0, scale: 0.86, opacity: 0.58 },
    hover: { x: -132, y: -36, rotate: -24, scale: 0.84, opacity: 0.76 },
  },
] as const;

/**
 * Exact React Bits Pro "Card Spread Shelves" recreation:
 * - Single tight horizontal row of 6 small compact stacks
 * - Subtle dark back-card ridges peeking strictly above the cover card (zero overlap with caption!)
 * - Hovering any stack blurs/dims all siblings and dramatically fans its 4 back cards outward to the left
 */
export function ServiceCardSpread() {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <section className="relative z-10 w-full bg-[#000000] py-20 sm:py-28 text-white overflow-x-clip">
      <div className="mx-auto w-[min(1360px,93%)]">
        {/* Header matching "1,115 pieces. One library." */}
        <div className="mb-14 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-[clamp(1.9rem,3.6vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-white">
              {projects.length} flagship builds. One engineer<span className="text-[#38bdf8]">.</span>
            </h2>
            <p className="mt-2 text-sm text-[#9fb2ce]">
              Every project on the wall above comes from here, sorted onto six compact shelves.
            </p>
          </div>

          <Link
            to="/services"
            className="group inline-flex w-fit items-center gap-1.5 rounded-xl border border-white/14 bg-white/[0.04] px-4 py-2 text-xs sm:text-sm font-medium text-[#f6f8ff] transition-colors hover:border-[#38bdf8] hover:bg-white/[0.08] shrink-0"
          >
            <span>Browse all services</span>
            <ChevronRight className="size-4 text-[#38bdf8] transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Single Horizontal Row of 6 Small Compact Card Stacks */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-5">
          {serviceDetails.map((service) => {
            const related = projects.filter((p) => service.relatedProjectIds.includes(p.id));
            const deck = [
              ...related,
              ...projects.filter((p) => !related.some((r) => r.id === p.id)),
            ].slice(0, 5);

            const isHovered = activeId === service.id;
            const anyHovered = activeId !== null;

            return (
              <Link
                key={service.id}
                to={`/services/${service.slug}`}
                onMouseEnter={() => setActiveId(service.id)}
                onMouseLeave={() => setActiveId(null)}
                onFocus={() => setActiveId(service.id)}
                onBlur={() => setActiveId(null)}
                style={{
                  zIndex: isHovered ? 80 : 1,
                }}
                className={[
                  'group relative flex flex-col gap-5 transition-all duration-300 ease-out pt-7',
                  anyHovered && !isHovered ? 'opacity-25 blur-[2.5px]' : 'opacity-100',
                ].join(' ')}
              >
                {/* Fixed Aspect-Ratio Velora CardStack Wrapper (zero clipping, zero overlap with caption!) */}
                <div className="relative aspect-[16/10] w-full overflow-visible">
                  {/* 4 Stacked Back Cards (reverse order so layer 0 is right behind cover) */}
                  {[...BACK_LAYERS].reverse().map((cfg, revIdx) => {
                    const layerIdx = BACK_LAYERS.length - 1 - revIdx;
                    const cardProject = deck[layerIdx + 1] ?? deck[0]!;
                    return (
                      <motion.div
                        key={layerIdx}
                        initial={false}
                        animate={isHovered ? cfg.hover : cfg.rest}
                        transition={{
                          type: 'spring',
                          stiffness: 240,
                          damping: 22,
                          mass: 0.7,
                        }}
                        style={{
                          transformOrigin: '50% 0%',
                          zIndex: 10 - layerIdx,
                        }}
                        className={[
                          'pointer-events-none absolute inset-0 overflow-hidden rounded-[13px] border border-white/[0.11] shadow-[0_14px_34px_rgba(0,0,0,0.72)]',
                          cfg.bg,
                        ].join(' ')}
                      >
                        <div
                          className={[
                            'h-full w-full transition-opacity duration-200',
                            isHovered ? 'opacity-100' : 'opacity-0',
                          ].join(' ')}
                        >
                          <ShelfCardThumb project={cardProject} />
                        </div>
                      </motion.div>
                    );
                  })}

                  {/* Front Cover Card (sleek dark editorial UI at rest -> full project preview on hover!) */}
                  <motion.div
                    initial={false}
                    animate={
                      isHovered
                        ? { x: 8, y: -14, rotate: 2, scale: 1.18 }
                        : { x: 0, y: 0, rotate: 0, scale: 1 }
                    }
                    transition={{
                      type: 'spring',
                      stiffness: 250,
                      damping: 22,
                      mass: 0.7,
                    }}
                    style={{
                      transformOrigin: 'center bottom',
                      zIndex: 20,
                    }}
                    className={[
                      'pointer-events-none relative h-full w-full overflow-hidden rounded-[13px] border bg-[#070b14] shadow-[0_22px_52px_-12px_rgba(0,0,0,0.92)] transition-colors duration-200',
                      isHovered ? 'border-[#38bdf8]/65' : 'border-white/12',
                    ].join(' ')}
                  >
                    <RestingServiceCover id={service.id} />
                  </motion.div>
                </div>

                {/* Clean Caption Below (matches React Bits screenshot #2 & #3) */}
                <div className="flex flex-col gap-0.5 pt-1">
                  <span className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-white tabular-nums leading-none">
                    {service.number}
                  </span>
                  <div className="mt-1.5 flex items-center gap-1 text-xs sm:text-sm font-medium text-white group-hover:text-[#7dd3fc] transition-colors">
                    <span className="truncate">{service.shortCategory}</span>
                    <ChevronRight className="size-3.5 shrink-0 opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 text-[#38bdf8]" />
                  </div>
                  <p className="font-mono text-[11px] text-[#7c8da9] truncate">
                    {related.length} {related.length === 1 ? 'project' : 'projects'} ·{' '}
                    {service.title.split(' ')[0]}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
