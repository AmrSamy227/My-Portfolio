'use client';

import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight, ArrowUpRight, CheckCircle2, Sparkles } from 'lucide-react';
import ColorBends from '../components/ColorBends';
import { serviceDetails } from '../data/services';
import { Link } from '../lib/router';

type Discipline = {
  id: string;
  slug: string;
  number: string;
  title: string;
  tags: string[];
  targetHref: string;
  previewKind: 'saas' | 'webgl' | 'backend' | 'crm' | 'ai' | 'rtl';
};

const DISCIPLINES: Discipline[] = serviceDetails.map((s) => ({
  id: s.id,
  slug: s.slug,
  number: s.number,
  title: s.title,
  tags: s.tags,
  targetHref: `/services/${s.slug}`,
  previewKind: s.previewKind,
}));

/** Bespoke live animated micro-app card floating with the pointer (inspired by Mint 00:07–00:16) */
function DisciplinePreviewCard({ kind }: { kind: Discipline['previewKind'] }) {
  if (kind === 'saas') {
    return (
      <div className="flex h-full w-full flex-col justify-between rounded-2xl bg-[#070d1f] p-5 text-white border border-[#38bdf8]/30">
        <div className="flex items-center justify-between font-mono text-[10px] text-[#7dd3fc]">
          <span>HANDOFF · RBAC</span>
          <span className="size-2 rounded-full bg-[#38bdf8] animate-pulse" />
        </div>
        <div className="flex flex-col items-center gap-3 text-center my-auto">
          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="flex size-16 items-center justify-center rounded-full border border-[#38bdf8]/40 bg-[#1e3fd8]/30 shadow-[0_0_30px_rgba(56,189,248,0.4)]"
          >
            <CheckCircle2 className="size-7 text-[#38bdf8]" />
          </motion.div>
          <p className="font-display text-lg font-semibold">One-click approval.</p>
          <p className="text-xs text-[#9fb2ce]">Multi-tenant isolation &amp; role invites</p>
        </div>
        <div className="rounded-xl bg-white/5 px-3 py-2 font-mono text-[10px] text-[#a5d8ff] flex justify-between">
          <span>Tenant: studio_cairo</span>
          <span className="text-emerald-400">200 OK</span>
        </div>
      </div>
    );
  }

  if (kind === 'webgl') {
    return (
      <div className="flex h-full w-full flex-col justify-between rounded-2xl bg-gradient-to-b from-[#1e3fd8] via-[#122788] to-[#060b19] p-5 text-white">
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#bae6fd]">
          Three.js · 360° Orbit
        </span>
        <div className="relative my-auto flex items-center justify-center py-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
            className="size-28 rounded-full border border-dashed border-[#7dd3fc]/60"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
            className="absolute size-16 rounded-full border border-white/50"
          />
          <div className="absolute size-4 rounded-full bg-[#f6f8ff] shadow-[0_0_20px_#38bdf8]" />
        </div>
        <div className="text-center">
          <p className="font-display text-base font-semibold">VOX MAX &amp; Mars Rover</p>
          <p className="font-mono text-[10px] text-[#bae6fd]">Real-time WebGL2 Scenes</p>
        </div>
      </div>
    );
  }

  if (kind === 'backend') {
    return (
      <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl bg-[#040711] p-5 text-white border border-white/15">
        <div className="font-mono text-[9px] leading-relaxed text-[#38bdf8]/35 select-none">
          0101 SELECT tenant_id, role FROM memberships WHERE active = true LIMIT 64; 200 OK 11ms
          INDEX idx_tenant_ lookup
        </div>
        <div className="my-auto text-center">
          <motion.p
            initial={{ opacity: 0.6 }}
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="font-mono text-2xl font-bold tracking-tight text-[#f6f8ff]"
          >
            14.2 <span className="text-[#38bdf8]">ms</span>
          </motion.p>
          <p className="mt-1 font-mono text-[11px] text-[#9fb2ce]">PostgreSQL + DRF Query</p>
        </div>
        <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[10px] text-[#7dd3fc]">
          <span>JWT · RBAC</span>
          <span>Strict Schema</span>
        </div>
      </div>
    );
  }

  if (kind === 'crm') {
    return (
      <div className="flex h-full w-full flex-col justify-between rounded-2xl bg-[#f8fafc] p-5 text-[#070b14]">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold uppercase text-[#1e3fd8]">
            FINDORA · 21 PAGES
          </span>
          <span className="rounded-full bg-[#1e3fd8]/10 px-2 py-0.5 font-mono text-[9px] text-[#1e3fd8]">
            Live CRM
          </span>
        </div>
        <div className="my-auto flex flex-col gap-2">
          {[78, 92, 64].map((w, i) => (
            <div key={i} className="rounded-xl bg-[#e2e8f0]/70 p-2.5">
              <div className="mb-1.5 flex justify-between font-mono text-[9px] text-[#475569]">
                <span>Pipeline 0{i + 1}</span>
                <span>{w}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white">
                <motion.div
                  initial={{ width: '15%' }}
                  animate={{ width: `${w}%` }}
                  transition={{ duration: 0.9, delay: i * 0.1 }}
                  className="h-full rounded-full bg-gradient-to-r from-[#1e3fd8] to-[#38bdf8]"
                />
              </div>
            </div>
          ))}
        </div>
        <p className="font-display text-sm font-semibold text-[#070b14]">
          Command Center &amp; Maps
        </p>
      </div>
    );
  }

  if (kind === 'ai') {
    return (
      <div className="flex h-full w-full flex-col justify-between rounded-2xl bg-[#0b132b] p-5 text-white border border-[#38bdf8]/30">
        <div className="flex items-center justify-between font-mono text-[10px] text-[#a5d8ff]">
          <span>NASA SPACE APPS</span>
          <Sparkles className="size-3.5 text-[#38bdf8]" />
        </div>
        <div className="my-auto flex flex-col items-center gap-2 text-center">
          <span className="rounded-full bg-[#38bdf8]/15 px-3 py-1 font-mono text-[10px] text-[#38bdf8]">
            Kepler Transit ML
          </span>
          <p className="font-display text-3xl font-bold text-white">98.4%</p>
          <p className="text-xs text-[#9fb2ce]">Exoplanet candidate confidence</p>
        </div>
        <div className="rounded-xl bg-white/5 px-3 py-2 text-center font-mono text-[10px] text-[#7dd3fc]">
          Galactic Problem Solver
        </div>
      </div>
    );
  }

  // rtl & motion
  return (
    <div className="flex h-full w-full flex-col justify-between rounded-2xl bg-[#ffffff] p-5 text-[#070b14]">
      <div className="flex items-center justify-between font-mono text-[10px] text-[#64748b]">
        <span>BILINGUAL UX</span>
        <span className="text-[#1e3fd8] font-semibold">EN ↔ عربي</span>
      </div>
      <div className="my-auto flex flex-col items-center gap-2 text-center">
        <p className="font-display text-4xl font-bold tracking-tight text-[#070b14]">
          Aa <span className="text-[#1e3fd8]">ض</span>
        </p>
        <span className="rounded-md bg-[#070b14] px-2.5 py-1 font-mono text-[10px] text-white">
          RTL + 60fps Spring Motion
        </span>
      </div>
      <p className="text-center text-xs text-[#475569]">
        Zero layout shift across locales
      </p>
    </div>
  );
}

export function Services() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const ptrX = useMotionValue(0);
  const ptrY = useMotionValue(0);
  const smoothX = useSpring(ptrX, { stiffness: 260, damping: 26, mass: 0.4 });
  const smoothY = useSpring(ptrY, { stiffness: 260, damping: 26, mass: 0.4 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    ptrX.set(e.clientX - rect.left);
    ptrY.set(e.clientY - rect.top);
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      className="relative z-20 -mt-10 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] bg-[#060913] text-[#f6f8ff] pt-20 pb-28 sm:pt-28 sm:pb-36 overflow-hidden shadow-[0_-24px_60px_rgba(5,8,17,0.65)]"
    >
      {/* Ambient ColorBends Shader Glow in Hero Palette */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[440px] opacity-30">
        <ColorBends
          colors={['#1e3fd8', '#f6f8ff', '#a5d8ff', '#38bdf8']}
          rotation={90}
          speed={0.18}
          scale={1.1}
          frequency={1}
          warpStrength={1}
          mouseInfluence={0.8}
          noise={0.12}
          parallax={0.4}
          iterations={1}
          intensity={1.35}
          bandWidth={6}
          transparent
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060913]/40 via-[#060913]/75 to-[#060913]" />
      </div>

      {/* Section Header */}
      <div className="relative z-10 mx-auto mb-14 sm:mb-20 grid w-[min(1360px,93%)] gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <div className="mb-5 inline-flex items-center gap-2.5">
            <span className="size-2 rounded-full bg-[#38bdf8] shadow-[0_0_10px_#38bdf8]" />
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#9fb2ce]">
              My Expertise
            </span>
          </div>
          <h2 className="font-display text-[clamp(2.35rem,5.2vw,4.6rem)] font-medium leading-[1.04] tracking-[-0.035em] text-[#f6f8ff]">
            Six disciplines.
            <br />
            One engineer<span className="text-[#38bdf8]">.</span>
          </h2>
        </div>

        <div className="lg:col-span-4 lg:pb-2">
          <p className="max-w-sm text-sm sm:text-base leading-relaxed text-[#9fb2ce]">
            One integrated builder from relational database design to WebGL shaders — nothing gets
            lost between architecture and execution.
          </p>
        </div>
      </div>

      {/* Full-Bleed Interactive Discipline Rows + Cursor-Following Live Card */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoveredIndex(null)}
        className="relative z-10 border-t border-white/10"
      >
        {DISCIPLINES.map((item, idx) => {
          const isHovered = hoveredIndex === idx;
          return (
            <Link
              key={item.id}
              to={item.targetHref}
              onMouseEnter={() => setHoveredIndex(idx)}
              onFocus={() => setHoveredIndex(idx)}
              onBlur={() => setHoveredIndex(null)}
              className="group relative block border-b border-white/10 overflow-hidden transition-colors duration-300"
            >
              {/* Full-bleed sky-blue highlight sweep matching Mint video 00:07–00:16 */}
              <span
                aria-hidden="true"
                className={[
                  'pointer-events-none absolute inset-0 bg-gradient-to-r from-[#38bdf8] via-[#67d4ff] to-[#38bdf8] transition-opacity duration-300',
                  isHovered ? 'opacity-100' : 'opacity-0',
                ].join(' ')}
              />

              <div className="relative z-10 mx-auto grid w-[min(1360px,93%)] items-center gap-6 py-7 sm:py-9 lg:grid-cols-12">
                {/* Left: Mono Number + Split-Roll Title */}
                <div className="flex items-baseline gap-6 sm:gap-10 lg:col-span-6">
                  <span
                    className={[
                      'font-mono text-xs transition-colors duration-200',
                      isHovered ? 'text-[#050811]/75 font-semibold' : 'text-[#8fa0bd]',
                    ].join(' ')}
                  >
                    {item.number}
                  </span>

                  <div className="relative overflow-hidden py-0.5">
                    <h3
                      className={[
                        'font-display text-2xl sm:text-4xl lg:text-[2.5rem] font-medium leading-[1.12] tracking-[-0.025em] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                        isHovered
                          ? '-translate-y-full text-[#050811]'
                          : 'translate-y-0 text-[#f6f8ff]',
                      ].join(' ')}
                    >
                      {item.title}
                    </h3>
                    <span
                      aria-hidden="true"
                      className={[
                        'pointer-events-none absolute inset-0 py-0.5 font-display text-2xl sm:text-4xl lg:text-[2.5rem] font-medium leading-[1.12] tracking-[-0.025em] text-[#050811] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                        isHovered ? 'translate-y-0' : 'translate-y-full',
                      ].join(' ')}
                    >
                      {item.title}
                    </span>
                  </div>
                </div>

                {/* Middle-Right: 2 Rows of Capability Pills */}
                <div className="flex flex-wrap gap-2 lg:col-span-5">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className={[
                        'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 whitespace-nowrap',
                        isHovered
                          ? 'border-[#050811]/25 bg-[#050811]/5 text-[#050811]'
                          : 'border-white/14 bg-white/[0.02] text-[#cbd8ec]',
                      ].join(' ')}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Far Right: Circular Arrow Button */}
                <div className="hidden lg:flex justify-end lg:col-span-1">
                  <span
                    className={[
                      'flex size-11 items-center justify-center rounded-full border transition-all duration-300',
                      isHovered
                        ? 'border-[#050811] bg-[#050811] text-[#38bdf8] scale-105'
                        : 'border-white/18 bg-transparent text-[#f6f8ff]',
                    ].join(' ')}
                  >
                    {isHovered ? (
                      <ArrowUpRight className="size-4" />
                    ) : (
                      <ArrowRight className="size-4" />
                    )}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}

        {/* Floating Cursor-Following Live Micro-App Card (Desktop) */}
        <motion.div
          aria-hidden="true"
          style={{ x: smoothX, y: smoothY }}
          className="pointer-events-none absolute left-0 top-0 z-30 hidden lg:block -translate-x-1/2 -translate-y-1/2"
        >
          <AnimatePresence mode="wait">
            {hoveredIndex !== null && (
              <motion.div
                key={DISCIPLINES[hoveredIndex].id}
                initial={{ opacity: 0, scale: 0.86, rotate: -3 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.88, rotate: 2 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="h-[315px] w-[245px] rounded-2xl shadow-[0_30px_70px_-15px_rgba(5,8,17,0.85)]"
              >
                <DisciplinePreviewCard kind={DISCIPLINES[hoveredIndex].previewKind} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
