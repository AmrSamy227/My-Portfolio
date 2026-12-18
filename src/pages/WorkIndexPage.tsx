'use client';

import { CheckCircle2, Clock } from 'lucide-react';
import { type Project } from '../data/projects';
import { ConcaveWallHero } from '../components/ConcaveWallHero';
import { ServiceCardSpread } from '../components/ServiceCardSpread';
import { ConcaveCarousel } from '../components/ConcaveCarousel';
import { Contact } from '../sections/Contact';

export function ProjectVisualCard({
  project,
  aspectClass = 'aspect-[16/10]',
}: {
  project: Project;
  aspectClass?: string;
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
          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />
        <span className="absolute top-3 left-3 rounded-full bg-[#050811]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-white backdrop-blur-md">
          {project.status}
        </span>
      </div>
    );
  }

  if (project.visualTheme === 'handoff') {
    return (
      <div
        className={[
          'relative flex w-full flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#0b1b4a] via-[#08122d] to-[#050811] p-5 sm:p-6 shadow-[0_20px_50px_-20px_rgba(7,11,20,0.25)]',
          aspectClass,
        ].join(' ')}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#e2ecfb]">
            {project.status}
          </span>
          <span className="font-mono text-[10px] text-[#38bdf8]">DRF · PG</span>
        </div>

        <div className="my-auto mx-auto w-full max-w-[360px] rounded-xl border border-white/12 bg-[#0a142d]/90 p-3.5 shadow-2xl">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0f1d40] px-3 py-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0" />
                <span className="text-[11px] font-medium text-white">Brand System v3</span>
              </div>
              <span className="rounded-md bg-emerald-400/15 px-1.5 py-0.5 font-mono text-[9px] text-emerald-300">
                Approved
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[#38bdf8]/40 bg-[#132654] px-3 py-2">
              <div className="flex items-center gap-2">
                <Clock className="size-3.5 text-[#38bdf8] shrink-0" />
                <span className="text-[11px] font-medium text-white">Tenant Invite Flow</span>
              </div>
              <span className="rounded-md bg-[#38bdf8]/20 px-1.5 py-0.5 font-mono text-[9px] text-[#bae6fd]">
                In Review
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[9px] text-[#9fb2ce]">
          <span>Next.js · TypeScript</span>
          <span className="text-[#7dd3fc]">Multi-Tenant SaaS</span>
        </div>
      </div>
    );
  }

  if (project.visualTheme === 'cinemaverse') {
    const seats = Array.from({ length: 21 }, (_, i) => i);
    const best = [9, 10, 11];
    const taken = [2, 5, 15, 16];
    return (
      <div
        className={[
          'relative flex w-full flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-[#11245e] via-[#091330] to-[#050811] p-5 sm:p-6',
          aspectClass,
        ].join(' ')}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-white">
            {project.status}
          </span>
          <span className="font-mono text-[10px] text-[#38bdf8]">Three.js</span>
        </div>
        <div className="my-auto flex flex-col items-center gap-3 py-2">
          <div className="h-2.5 w-3/4 rounded-t-[100%] border-t-2 border-[#bae6fd] bg-gradient-to-b from-[#38bdf8]/45 to-transparent shadow-[0_-8px_24px_rgba(56,189,248,0.65)]" />
          <div
            className="grid grid-cols-7 gap-1.5"
            style={{ transform: 'perspective(260px) rotateX(24deg)' }}
          >
            {seats.map((s) => (
              <span
                key={s}
                className={[
                  'h-2.5 w-3.5 rounded-t-sm',
                  best.includes(s)
                    ? 'bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]'
                    : taken.includes(s)
                      ? 'bg-white/12'
                      : 'bg-[#1e3fd8]/75',
                ].join(' ')}
              />
            ))}
          </div>
        </div>
        <div className="flex justify-between font-mono text-[9px] text-[#9fb2ce]">
          <span>VOX MAX &amp; IMAX</span>
          <span className="text-[#7dd3fc]">360° Orbit</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={[
        'relative flex w-full flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#0f2154] via-[#071026] to-[#04060d] p-5 sm:p-6',
        aspectClass,
      ].join(' ')}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full border border-[#38bdf8]/35 bg-[#38bdf8]/10 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#bae6fd]">
          Space Apps 26
        </span>
        <span className="font-mono text-[10px] text-[#a5d8ff]">3D Dev</span>
      </div>
      <div className="relative my-auto flex items-center justify-center py-4">
        <div className="size-24 rounded-full border border-dashed border-[#38bdf8]/40" />
        <div className="absolute size-16 rounded-full border border-[#a5d8ff]/35" />
        <div className="absolute size-8 rounded-full bg-gradient-to-br from-[#38bdf8] to-[#1e3fd8] shadow-[0_0_24px_rgba(56,189,248,0.65)]" />
      </div>
      <div className="flex justify-between font-mono text-[9px] text-[#9fb2ce]">
        <span>Mars Rover &amp; Ingenuity</span>
        <span className="text-[#7dd3fc]">Three.js</span>
      </div>
    </div>
  );
}

export function WorkIndexPage() {
  const scrollToGallery = () => {
    document.getElementById('work-gallery')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#f6f8ff]">
      {/* 1. Concave Curved Moving Project Wall Hero */}
      <ConcaveWallHero onBrowseClick={scrollToGallery} />

      {/* 2. Services Card Spread Shelves (hover to fan out each service's projects) */}
      <ServiceCardSpread />

      {/* 3. Whole Projects Showcase in 3D Concave Carousel */}
      <ConcaveCarousel />

      {/* 4. Interactive Contact Section */}
      <Contact />
    </div>
  );
}
