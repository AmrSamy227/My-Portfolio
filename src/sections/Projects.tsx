'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { projects, type Project, type ProjectCategory } from '../data/projects';
import { Link } from '../lib/router';

const FILTERS: ('All' | ProjectCategory)[] = ['All', 'Full-Stack', '3D & WebGL', 'AI & Space'];

/** Asymmetric editorial aspect ratios matching Mint PDF pages 2–4 */
const EDITORIAL_ASPECTS = [
  'aspect-[16/11]',
  'aspect-[4/4.35]',
  'aspect-[4/4.55]',
  'aspect-[16/11]',
  'aspect-[16/10.5]',
  'aspect-[4/4.3]',
];

function EditorialProjectArtwork({
  project,
  aspectClass,
}: {
  project: Project;
  aspectClass: string;
}) {
  if (project.imageSrc) {
    return (
      <div
        className={[
          'relative w-full overflow-hidden rounded-2xl bg-[#070d1d] shadow-[0_20px_50px_-20px_rgba(7,11,20,0.22)]',
          aspectClass,
        ].join(' ')}
      >
        <img
          src={project.imageSrc}
          alt={`${project.name} preview`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050811]/45 via-transparent to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-40" />
        <span className="absolute top-4 left-4 rounded-full bg-[#050811]/80 px-3.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#f6f8ff] backdrop-blur-md">
          {project.status}
        </span>
      </div>
    );
  }

  if (project.visualTheme === 'handoff') {
    return (
      <div
        className={[
          'relative flex w-full flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b1b4a] via-[#08122d] to-[#050811] p-6 sm:p-8 shadow-[0_20px_50px_-20px_rgba(7,11,20,0.25)]',
          aspectClass,
        ].join(' ')}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-[#38bdf8]/20 blur-[80px]"
        />
        <div className="relative z-10 flex items-center justify-between">
          <span className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#e2ecfb]">
            {project.status}
          </span>
          <span className="font-mono text-[11px] text-[#38bdf8]">Django REST · PostgreSQL</span>
        </div>

        {/* Floating Multi-Tenant Approval Workspace Mockup */}
        <div className="relative z-10 my-auto mx-auto w-full max-w-[440px] rounded-2xl border border-white/12 bg-[#0a142d]/90 p-4 sm:p-5 shadow-2xl backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">
          <div className="mb-3.5 flex items-center justify-between border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-[#38bdf8]" />
              <span className="size-2.5 rounded-full bg-white/20" />
              <span className="ml-1.5 font-mono text-[11px] text-[#cbd8ec]">
                handoff.app / studio-cairo
              </span>
            </div>
            <span className="rounded-full bg-[#38bdf8]/15 px-2.5 py-0.5 font-mono text-[10px] text-[#38bdf8]">
              RBAC · OWNER
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0f1d40] px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
                <span className="text-xs sm:text-sm font-medium text-white">
                  Design System &amp; Web UI v3
                </span>
              </div>
              <span className="rounded-md bg-emerald-400/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                Approved
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#38bdf8]/40 bg-[#132654] px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <Clock className="size-4 text-[#38bdf8] shrink-0" />
                <span className="text-xs sm:text-sm font-medium text-white">
                  Multi-Tenant Invite Flow
                </span>
              </div>
              <span className="rounded-md bg-[#38bdf8]/20 px-2 py-0.5 font-mono text-[10px] text-[#bae6fd]">
                Client Review
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between font-mono text-[11px] text-[#9fb2ce]">
          <span>Next.js · TypeScript · React Query</span>
          <span className="text-[#7dd3fc]">Multi-Tenant SaaS</span>
        </div>
      </div>
    );
  }

  if (project.visualTheme === 'cinemaverse') {
    const seats = Array.from({ length: 28 }, (_, i) => i);
    const best = [10, 11, 12, 17, 18];
    const taken = [2, 5, 15, 22, 23];
    return (
      <div
        className={[
          'relative flex w-full flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-[#11245e] via-[#091330] to-[#050811] p-6 sm:p-8 shadow-[0_20px_50px_-20px_rgba(7,11,20,0.25)]',
          aspectClass,
        ].join(' ')}
      >
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#f6f8ff]">
            {project.status}
          </span>
          <span className="font-mono text-[11px] text-[#38bdf8]">Three.js · RTL</span>
        </div>

        {/* 3D Curved IMAX Screen + Perspective Seat Bowl */}
        <div className="my-auto flex flex-col items-center gap-5 py-4">
          <div className="h-4 w-4/5 rounded-t-[100%] border-t-2 border-[#bae6fd] bg-gradient-to-b from-[#38bdf8]/45 to-transparent shadow-[0_-10px_36px_rgba(56,189,248,0.7)]" />
          <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#a5d8ff]/80">
            VOX MAX · 360° HALL VIEW
          </span>
          <div
            className="grid grid-cols-7 gap-2 pt-1 transition-transform duration-700 group-hover:scale-110"
            style={{ transform: 'perspective(300px) rotateX(26deg)' }}
          >
            {seats.map((s) => {
              const isBest = best.includes(s);
              const isTaken = taken.includes(s);
              return (
                <span
                  key={s}
                  className={[
                    'h-3.5 w-5 rounded-t-md transition-all',
                    isBest
                      ? 'bg-[#38bdf8] shadow-[0_0_12px_#38bdf8]'
                      : isTaken
                        ? 'bg-white/12'
                        : 'bg-[#1e3fd8]/75',
                  ].join(' ')}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[11px] text-[#9fb2ce]">
          <span>Smart Best-Seat Engine</span>
          <span className="text-[#7dd3fc]">Egyptian Cinema UX</span>
        </div>
      </div>
    );
  }

  // Galactic Museum — NASA Space Apps 2026 3D Rover & Ingenuity Scene
  return (
    <div
      className={[
        'relative flex w-full flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f2154] via-[#071026] to-[#04060d] p-6 sm:p-8 shadow-[0_20px_50px_-20px_rgba(7,11,20,0.25)]',
        aspectClass,
      ].join(' ')}
    >
      <div className="flex items-center justify-between">
        <span className="rounded-full border border-[#38bdf8]/35 bg-[#38bdf8]/10 px-3.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#bae6fd]">
          NASA Space Apps 2026
        </span>
        <span className="font-mono text-[11px] text-[#a5d8ff]">Lead 3D Dev</span>
      </div>

      <div className="relative my-auto flex items-center justify-center py-6">
        <div className="size-40 sm:size-48 rounded-full border border-dashed border-[#38bdf8]/40 transition-transform duration-1000 group-hover:rotate-45" />
        <div className="absolute size-28 sm:size-32 rounded-full border border-[#a5d8ff]/35 transition-transform duration-700 group-hover:-rotate-45" />
        <div className="absolute size-14 rounded-full bg-gradient-to-br from-[#38bdf8] to-[#1e3fd8] shadow-[0_0_40px_rgba(56,189,248,0.65)]" />
        <span className="absolute translate-x-16 -translate-y-10 rounded-lg border border-[#38bdf8]/35 bg-[#050811]/85 px-2.5 py-1 font-mono text-[10px] text-[#7dd3fc] backdrop-blur-md">
          INGENUITY · MARS 3D
        </span>
      </div>

      <div className="flex items-center justify-between font-mono text-[11px] text-[#9fb2ce]">
        <span>Abandoned, Not Forgotten</span>
        <span className="text-[#7dd3fc]">Three.js · WebGL</span>
      </div>
    </div>
  );
}

export function Projects() {
  const [filter, setFilter] = useState<'All' | ProjectCategory>('All');

  const visibleProjects =
    filter === 'All' ? projects : projects.filter((p) => p.category === filter);

  const leftCol = visibleProjects.filter((_, i) => i % 2 === 0);
  const rightCol = visibleProjects.filter((_, i) => i % 2 === 1);

  const renderCard = (project: Project, aspectClass: string) => (
    <motion.article
      key={project.id}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl"
    >
      <Link
        to={`/work/${project.id}`}
        data-cursor="view"
        aria-label={`Open case study for ${project.name}`}
        className="group flex flex-col gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1e3fd8] rounded-2xl"
      >
        <EditorialProjectArtwork project={project} aspectClass={aspectClass} />

        {/* Clean Editorial Caption Underneath (Mint PDF pages 2–3) */}
        <div className="flex items-start justify-between gap-4 pt-1">
          <div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-xs text-[#64748b]">{project.number}</span>
              <h3 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.02em] text-[#070b14] transition-colors group-hover:text-[#1e3fd8]">
                {project.name}
              </h3>
            </div>
            <p className="mt-1 pl-6 text-sm text-[#526077]">{project.subtitle}</p>
          </div>

          <div className="hidden sm:flex flex-wrap justify-end gap-1.5 pt-1 max-w-[210px]">
            {project.technologies.slice(0, 2).map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-[#070b14]/12 bg-white px-2.5 py-0.5 font-mono text-[10px] text-[#334155]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </Link>
    </motion.article>
  );

  return (
    <section
      id="projects"
      className="relative z-30 -mt-10 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] bg-gradient-to-b from-[#ffffff] via-[#f8fafc] to-[#ebeff6] text-[#070b14] pt-20 pb-28 sm:pt-28 sm:pb-36 shadow-[0_-24px_60px_rgba(5,8,17,0.4)]"
    >
      <div className="mx-auto w-[min(1360px,93%)]">
        {/* Header: "Make it shipped." + Right Description */}
        <div className="mb-12 sm:mb-16 grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h2 className="font-display text-[clamp(2.5rem,5.6vw,4.85rem)] font-medium leading-[1.04] tracking-[-0.038em] text-[#070b14]">
              Make it{' '}
              <span className="bg-gradient-to-r from-[#1e3fd8] via-[#0284c7] to-[#38bdf8] bg-clip-text text-transparent">
                shipped.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-4 lg:pb-1">
            <p className="max-w-sm text-sm sm:text-base leading-relaxed text-[#526077]">
              SaaS platforms, multi-tenant CRMs, 3D cinema venues, and NASA Space Apps built from
              first table to final frame.
            </p>
          </div>
        </div>

        {/* Minimal Editorial Filter Pills */}
        <div className="mb-14 flex flex-wrap items-center gap-2">
          {FILTERS.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={[
                  'rounded-full border px-4 py-2 font-mono text-xs transition-all cursor-pointer',
                  active
                    ? 'border-[#070b14] bg-[#070b14] text-white shadow-sm'
                    : 'border-[#070b14]/15 bg-white/80 text-[#475569] hover:border-[#1e3fd8] hover:text-[#1e3fd8]',
                ].join(' ')}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 2-Column Asymmetric Staggered Editorial Showcase */}
        <div className="grid gap-12 md:grid-cols-12 md:gap-10 lg:gap-16">
          {/* Left Column (Wider landscape & tall portrait rhythm) */}
          <div className="flex flex-col gap-16 sm:gap-24 md:col-span-7">
            {leftCol.map((proj) => {
              const globalIdx = projects.findIndex((p) => p.id === proj.id);
              return renderCard(proj, EDITORIAL_ASPECTS[globalIdx] ?? 'aspect-[16/11]');
            })}
          </div>

          {/* Right Column (Offset downward for editorial breathing room) */}
          <div className="flex flex-col gap-16 sm:gap-24 md:col-span-5 md:mt-28 lg:mt-36">
            {rightCol.map((proj) => {
              const globalIdx = projects.findIndex((p) => p.id === proj.id);
              return renderCard(proj, EDITORIAL_ASPECTS[globalIdx] ?? 'aspect-[4/4.3]');
            })}
          </div>
        </div>

        {/* Bottom Centered Dark Pill CTA (Mint PDF page 4) */}
        <div className="mt-20 sm:mt-24 flex justify-center">
          <Link
            to="/work"
            className="group inline-flex items-center gap-3.5 rounded-full bg-[#070b14] py-1.5 pl-6 pr-1.5 text-sm font-medium text-white transition-transform duration-200 hover:scale-[1.02] shadow-[0_16px_40px_-12px_rgba(7,11,20,0.4)]"
          >
            <span>View all projects</span>
            <span className="flex size-9 items-center justify-center rounded-full bg-[#38bdf8] text-[#050811] transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight className="size-4" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
