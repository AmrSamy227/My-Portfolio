'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';

type MilestoneSlide = {
  index: string;
  mutedLead: string;
  brightCore: string;
  title: string;
  context: string;
};

const MILESTONE_SLIDES: MilestoneSlide[] = [
  {
    index: '01',
    mutedLead:
      'Led primary Three.js scene engineering for NASA Space Apps 2026, bringing the Mars Rover and Ingenuity helicopter into ',
    brightCore: 'an interactive 3D browser museum',
    title: 'Lead 3D Web Developer',
    context: 'NASA Space Apps 2026 · Galactic Museum',
  },
  {
    index: '02',
    mutedLead:
      'Connected a React interface to a Flask machine-learning inference pipeline on NASA Kepler transit data — earning the ',
    brightCore: 'Galactic Problem Solver award',
    title: 'Full-Stack & ML Integration',
    context: 'NASA Space Apps Cairo 2025 · ExoNeural',
  },
  {
    index: '03',
    mutedLead:
      'Completed intensive PHP & MySQL engineering at ITI, optimizing relational workflows by 60% before building a ',
    brightCore: '21-page multi-tenant CRM solo',
    title: 'ITI Full-Stack Alumni',
    context: 'Information Technology Institute · FINDORA CRM',
  },
  {
    index: '04',
    mutedLead:
      'Engineered multi-tenant RBAC, token invitations, and PostgreSQL isolation in Django REST + Next.js to replace ',
    brightCore: 'scattered agency approval threads',
    title: 'SaaS Product Architect',
    context: 'HANDOFF · Production Multi-Tenant Backend',
  },
];

export function Experience() {
  const [current, setCurrent] = useState(0);

  const prev = () =>
    setCurrent((c) => (c - 1 + MILESTONE_SLIDES.length) % MILESTONE_SLIDES.length);
  const next = () => setCurrent((c) => (c + 1) % MILESTONE_SLIDES.length);

  const slide = MILESTONE_SLIDES[current];
  const progressPct = ((current + 1) / MILESTONE_SLIDES.length) * 100;

  return (
    <section
      id="experience"
      className="relative z-[60] -mt-10 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] bg-[#060913] text-[#f6f8ff] pt-24 pb-32 sm:pt-32 sm:pb-40 overflow-hidden shadow-[0_-24px_60px_rgba(5,8,17,0.65)]"
    >
      {/* Subtle Radial Studio Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 size-[520px] rounded-full bg-[#1e3fd8]/15 blur-[140px]"
      />

      <div className="relative z-10 mx-auto flex w-[min(1060px,92%)] flex-col items-center text-center">
        {/* Eyebrow */}
        <div className="mb-5 inline-flex items-center gap-2.5">
          <span className="size-2 rounded-full bg-[#38bdf8] shadow-[0_0_10px_#38bdf8]" />
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#9fb2ce]">
            Proven Track Record
          </span>
        </div>

        <h2 className="font-display text-[clamp(2rem,4.5vw,3.75rem)] font-medium leading-[1.08] tracking-[-0.032em] text-[#f6f8ff]">
          Validated in hackathons &amp; code<span className="text-[#38bdf8]">.</span>
        </h2>

        {/* Decorative Accent Mark (Mint PDF p.6–7) */}
        <div
          aria-hidden="true"
          className="mt-12 mb-6 font-display text-5xl sm:text-6xl font-bold leading-none text-[#38bdf8] select-none"
        >
          ✦
        </div>

        {/* Two-Tone Editorial Slide Statement */}
        <div className="min-h-[210px] sm:min-h-[190px] flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.index}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <p className="max-w-4xl font-display text-[clamp(1.45rem,2.9vw,2.55rem)] font-medium leading-[1.24] tracking-[-0.025em]">
                <span className="text-[#7c8da9]">{slide.mutedLead}</span>
                <span className="text-[#f6f8ff]">{slide.brightCore}</span>
                <span className="text-[#38bdf8]">.</span>
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 text-xs sm:text-sm">
                <span className="font-medium text-[#f6f8ff]">{slide.title}</span>
                <span className="size-1.5 rounded-full bg-[#38bdf8]" />
                <span className="text-[#8fa0bd]">{slide.context}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Controls: Prev Circle · 01 / 04 + Glowing Progress Bar · Next Circle */}
        <div className="mt-12 flex items-center gap-5 sm:gap-7">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous milestone"
            className="group flex size-11 items-center justify-center rounded-full border border-white/18 bg-transparent text-[#f6f8ff] transition-all duration-200 hover:border-[#38bdf8] hover:bg-[#38bdf8] hover:text-[#050811] cursor-pointer"
          >
            <ArrowLeft className="size-4" />
          </button>

          <div className="flex items-center gap-4">
            <span className="font-mono text-xs tabular-nums text-[#9fb2ce]">
              {slide.index} / 0{MILESTONE_SLIDES.length}
            </span>
            <div className="h-[2px] w-32 sm:w-48 overflow-hidden rounded-full bg-white/12">
              <motion.div
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="h-full bg-[#38bdf8] shadow-[0_0_10px_#38bdf8]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={next}
            aria-label="Next milestone"
            className="group flex size-11 items-center justify-center rounded-full border border-white/18 bg-transparent text-[#f6f8ff] transition-all duration-200 hover:border-[#38bdf8] hover:bg-[#38bdf8] hover:text-[#050811] cursor-pointer"
          >
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
