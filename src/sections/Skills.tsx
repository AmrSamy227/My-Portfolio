'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Grainient from '../components/Grainient';
import { Link } from '../lib/router';

const DOMAINS = [
  { number: '01', name: 'Multi-Tenant SaaS' },
  { number: '02', name: 'Real Estate & PropTech' },
  { number: '03', name: '3D Cinema & Venues' },
  { number: '04', name: 'Space & Astronomy AI' },
  { number: '05', name: 'Healthcare & Telemedicine' },
  { number: '06', name: 'Agency & Freelance Tools' },
  { number: '07', name: 'Bilingual Arabic RTL Web' },
];

function FourPointStar({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 0C12.55 6.45 17.55 11.45 24 12C17.55 12.55 12.55 17.55 12 24C11.45 17.55 6.45 12.55 0 12C6.45 11.45 11.45 6.45 12 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Skills() {
  const headlineRef = useRef<HTMLDivElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: headProgress } = useScroll({
    target: headlineRef,
    offset: ['start 90%', 'end 20%'],
  });
  const topSlide = useTransform(headProgress, [0, 1], ['8%', '-10%']);
  const bottomSlide = useTransform(headProgress, [0, 1], ['-8%', '8%']);

  const { scrollYProgress: bannerProgress } = useScroll({
    target: bannerRef,
    offset: ['start 90%', 'end 15%'],
  });
  const colUp = useTransform(bannerProgress, [0, 1], [24, -28]);
  const colDown = useTransform(bannerProgress, [0, 1], [-24, 28]);

  return (
    <section
      id="skills"
      className="relative z-50 -mt-10 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] bg-[#ffffff] text-[#070b14] pt-20 pb-28 sm:pt-28 sm:pb-36 overflow-hidden shadow-[0_-24px_60px_rgba(5,8,17,0.45)]"
    >
      {/* 1. Scroll-Linked Opposite-Sliding Giant Dual Headline (Mint PDF page 5 / video 00:30) */}
      <div ref={headlineRef} className="overflow-hidden py-4 sm:py-8 select-none">
        <motion.div
          style={{ x: topSlide }}
          className="whitespace-nowrap text-right pr-6 sm:pr-20 font-display text-[clamp(2.8rem,7.8vw,7.2rem)] font-medium leading-[1.02] tracking-[-0.04em] text-[#526077]"
        >
          Enterprise architecture.
        </motion.div>
        <motion.div
          style={{ x: bottomSlide }}
          className="whitespace-nowrap pl-6 sm:pl-20 font-display text-[clamp(2.8rem,7.8vw,7.2rem)] font-medium leading-[1.02] tracking-[-0.04em] text-[#070b14]"
        >
          Startup speed<span className="text-[#1e3fd8]">.</span>
        </motion.div>
      </div>

      <div className="mx-auto mt-14 sm:mt-20 flex w-[min(1360px,93%)] flex-col gap-20 sm:gap-24">
        {/* 2. Integrated Builder Model + 3 Dark Live-Animated Schematic Cards (video 00:31–00:34) */}
        <div className="flex flex-col gap-14">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4 pt-1.5">
              <div className="inline-flex items-center gap-2.5">
                <span className="size-2 rounded-full bg-[#1e3fd8]" />
                <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#526077]">
                  Vertical Builder Model
                </span>
              </div>
            </div>

            <div className="lg:col-span-8">
              <h3 className="font-display text-2xl sm:text-4xl font-medium tracking-[-0.025em] text-[#070b14]">
                Backend rigor makes it solid. Motion makes it unforgettable
                <span className="text-[#1e3fd8]">.</span>
              </h3>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#526077]">
                Modern tools accelerate coding, while real engineering judgment ensures normalized
                schemas, clean RBAC boundaries, and interfaces that feel fast on every device.
              </p>
            </div>
          </div>

          {/* 3 Dark Interactive Schematic Cards */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Card 1: Animated + responsive UI (Morphing viewport width 390px <-> 1280px) */}
            <div className="flex flex-col justify-between rounded-3xl bg-[#070b14] p-7 sm:p-8 text-white shadow-[0_24px_55px_-20px_rgba(7,11,20,0.35)]">
              <div className="flex h-52 flex-col items-center justify-center">
                <motion.div
                  animate={{ width: ['118px', '236px', '118px'] }}
                  transition={{ duration: 4.6, repeat: Infinity, ease: [0.65, 0, 0.35, 1] }}
                  className="flex h-40 flex-col justify-between rounded-2xl border border-white/15 bg-[#0d1426] p-3.5 shadow-[0_0_40px_rgba(56,189,248,0.14)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 font-mono text-[9px] text-[#38bdf8]">
                      <span className="size-1.5 rounded-full bg-[#38bdf8]" />
                      60 fps
                    </span>
                    <span className="h-1.5 w-6 rounded-full bg-white/15" />
                  </div>
                  <div className="my-auto flex items-center justify-center rounded-xl bg-gradient-to-br from-[#1e3fd8]/35 to-[#38bdf8]/15 py-3">
                    <FourPointStar className="size-7 text-[#38bdf8] drop-shadow-[0_0_12px_#38bdf8]" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 flex-1 rounded-full bg-[#38bdf8]/60" />
                    <span className="h-1.5 w-6 rounded-full bg-white/20" />
                  </div>
                </motion.div>
              </div>

              <div className="mt-6">
                <h4 className="font-display text-xl font-medium text-white">
                  Animated + responsive UI
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#9fb2ce]">
                  Interfaces with spring motion, WebGL shaders, and RTL precision from mobile to
                  ultrawide displays.
                </p>
              </div>
            </div>

            {/* Card 2: Zero hand-off friction (Blueprint measurement + live code tokens) */}
            <div className="flex flex-col justify-between rounded-3xl bg-[#070b14] p-7 sm:p-8 text-white shadow-[0_24px_55px_-20px_rgba(7,11,20,0.35)]">
              <div className="relative flex h-52 items-center justify-center overflow-hidden">
                <div className="flex items-center gap-4">
                  {/* Left spec token */}
                  <div className="flex flex-col items-center gap-2">
                    <span className="font-mono text-[10px] text-[#38bdf8]">320px</span>
                    <div className="h-px w-16 bg-[#38bdf8]/50" />
                    <span className="rounded-full border border-white/20 bg-white/5 px-3.5 py-1 font-mono text-[10px] text-[#e2ecfb]">
                      Get started
                    </span>
                    <span className="font-mono text-[9px] text-[#64748b]">&lt;Schema /&gt;</span>
                  </div>

                  {/* Center divider beam */}
                  <div className="relative flex h-36 w-px items-center justify-center bg-gradient-to-b from-transparent via-[#38bdf8] to-transparent">
                    <FourPointStar className="size-3.5 text-[#38bdf8]" />
                  </div>

                  {/* Right live API toggle */}
                  <div className="flex flex-col items-start gap-2.5">
                    <div className="flex items-center gap-2 rounded-xl border border-[#38bdf8]/35 bg-[#101c3d] px-3 py-2">
                      <motion.span
                        animate={{ x: [0, 14, 0] }}
                        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                        className="size-3.5 rounded-full bg-[#38bdf8] shadow-[0_0_10px_#38bdf8]"
                      />
                      <span className="w-4" />
                    </div>
                    <span className="font-mono text-[10px] text-[#7dd3fc]">&lt;DRF_API 200 /&gt;</span>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="font-display text-xl font-medium text-white">
                  Zero hand-off friction
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#9fb2ce]">
                  The same engineer models the PostgreSQL database, writes the REST API, and crafts
                  the React UI.
                </p>
              </div>
            </div>

            {/* Card 3: Full-stack engineering taste (Glowing Bento Grid) */}
            <div className="flex flex-col justify-between rounded-3xl bg-[#070b14] p-7 sm:p-8 text-white shadow-[0_24px_55px_-20px_rgba(7,11,20,0.35)]">
              <div className="flex h-52 items-center justify-center">
                <div className="relative grid grid-cols-3 gap-2.5 p-3">
                  {[0, 1, 2, 3, 4, 5].map((cell) => {
                    const featured = cell === 1;
                    return (
                      <div
                        key={cell}
                        className={[
                          'flex size-14 items-center justify-center rounded-xl border transition-all',
                          featured
                            ? 'border-[#38bdf8]/60 bg-[#122452] shadow-[0_0_28px_rgba(56,189,248,0.35)]'
                            : 'border-white/10 bg-[#0d1324]',
                        ].join(' ')}
                      >
                        {featured ? (
                          <motion.div
                            animate={{ rotate: [0, 90, 0], scale: [1, 1.12, 1] }}
                            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                          >
                            <FourPointStar className="size-6 text-[#38bdf8]" />
                          </motion.div>
                        ) : cell === 0 ? (
                          <span className="size-5 rounded-full bg-white/10" />
                        ) : null}
                      </div>
                    );
                  })}
                  <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 rounded-full bg-[#38bdf8] px-2.5 py-0.5 font-mono text-[9px] font-bold text-[#050811]">
                    Amr✦
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="font-display text-xl font-medium text-white">
                  Human engineering craft
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#9fb2ce]">
                  Every query, permission boundary, and shader uniform is tuned by someone who cares
                  how it runs and feels.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Full-Bleed Edge-to-Edge Grainient Diagonal Collage Banner (matches Mint screenshot in Amr's blue palette) */}
      <div
        ref={bannerRef}
        className="relative mt-20 sm:mt-28 w-full overflow-hidden bg-[#0b1f66] text-white"
      >
        {/* User's Grainient WebGL2 Shader Background (interactive stir + clickSwirl + silk grain) */}
        <div className="pointer-events-auto absolute inset-0 z-0">
          <Grainient
            colors={['#050811', '#0b1f66', '#1e3fd8', '#38bdf8', '#a5d8ff']}
            angle={55}
            flow={0.8}
            silk={0.35}
            grainAmount={0.08}
            type="linear"
            bands={1}
            softness={1}
            scale={1}
            speed={1}
            grainSize={1.2}
            grainAnimated
            contrast={1.08}
            saturation={1.05}
            variation={0}
            interactive
            stir={1}
            clickSwirl
            intro
            lightMode={false}
          />
        </div>

        {/* Soft left contrast veil so typography stays razor-sharp over the Grainient shader */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#050811]/70 via-[#050811]/25 to-transparent"
        />

        <div className="pointer-events-none relative z-10 grid min-h-[540px] sm:min-h-[600px] items-center lg:grid-cols-12">
          {/* Left Copy + CTA */}
          <div className="pointer-events-auto mx-auto w-[min(1360px,93%)] lg:mx-0 lg:w-auto lg:pl-[max(3.5vw,calc((100vw-1360px)/2))] lg:pr-10 py-16 sm:py-24 lg:col-span-5 flex flex-col items-start gap-6">
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#e0f2fe]">
              <span className="size-2 rounded-full bg-[#38bdf8] shadow-[0_0_10px_#38bdf8]" />
              <span>The Work</span>
            </div>

            <h3 className="font-display text-5xl sm:text-6xl lg:text-[4.25rem] font-medium leading-[1.03] tracking-[-0.038em] text-white drop-shadow-[0_10px_28px_rgba(5,8,17,0.45)]">
              06+ flagship builds.
              <br />
              One engineer<span className="text-[#a5d8ff]">.</span>
            </h3>

            <p className="max-w-md text-base sm:text-[1.08rem] leading-relaxed text-[#e6f3ff]/90">
              SaaS platforms, 21-page CRMs, 3D cinema booking engines, and NASA Space Apps
              designed and coded from first sketch to live deployment.
            </p>

            <Link
              to="/work"
              className="group inline-flex items-center gap-3.5 rounded-full bg-[#050811] py-1.5 pl-6 pr-1.5 text-sm font-medium text-white transition-transform duration-200 hover:scale-[1.02] shadow-[0_16px_40px_-10px_rgba(5,8,17,0.65)]"
            >
              <span>View all projects</span>
              <span className="flex size-9 items-center justify-center rounded-full bg-[#38bdf8] text-[#050811] transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="size-4" />
              </span>
            </Link>
          </div>

          {/* Right Overflowing Tilted Mosaic of Amr's Projects (Edge-to-Edge like Mint!) */}
          <div className="relative h-[360px] sm:h-[460px] lg:h-[620px] lg:col-span-7 overflow-hidden">
            <div
              className="pointer-events-none absolute -right-12 -left-4 lg:-right-28 lg:left-2 -top-16 -bottom-16 grid grid-cols-3 gap-4 sm:gap-5 -rotate-[11deg] scale-105"
              aria-hidden="true"
            >
              <motion.div style={{ y: colUp }} className="flex flex-col gap-4 sm:gap-5">
                <div className="h-44 sm:h-56 overflow-hidden rounded-2xl border border-white/25 bg-[#060b19] shadow-2xl">
                  <img
                    src="/projects/findora.jpg"
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex h-44 sm:h-56 flex-col justify-between rounded-2xl border border-white/20 bg-gradient-to-br from-[#07122e] to-[#050811] p-5 shadow-2xl">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#38bdf8]">
                    01 · HANDOFF
                  </span>
                  <div>
                    <p className="font-display text-lg font-semibold text-white">Multi-Tenant SaaS</p>
                    <p className="mt-1 font-mono text-[10px] text-[#9fb2ce]">Django REST + Next.js</p>
                  </div>
                </div>
                <div className="h-44 sm:h-56 overflow-hidden rounded-2xl border border-white/25 bg-[#060b19] shadow-2xl">
                  <img
                    src="/projects/careos.jpg"
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
              </motion.div>

              <motion.div style={{ y: colDown }} className="flex flex-col gap-4 sm:gap-5 -mt-12">
                <div className="flex h-44 sm:h-56 flex-col justify-between rounded-2xl border border-[#7dd3fc]/35 bg-gradient-to-br from-[#0d225c] to-[#060c1d] p-5 shadow-2xl">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#7dd3fc]">
                    03 · CINEMAVERSE
                  </span>
                  <div>
                    <p className="font-display text-lg font-semibold text-white">VOX MAX 360° 3D</p>
                    <p className="mt-1 font-mono text-[10px] text-[#bae6fd]">Three.js · Arabic RTL</p>
                  </div>
                </div>
                <div className="h-44 sm:h-56 overflow-hidden rounded-2xl border border-white/25 bg-[#060b19] shadow-2xl">
                  <img
                    src="/projects/exoneural.jpg"
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex h-44 sm:h-56 flex-col justify-between rounded-2xl border border-white/20 bg-gradient-to-br from-[#0a1a46] to-[#050811] p-5 shadow-2xl">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#38bdf8]">
                    02 · FINDORA
                  </span>
                  <div>
                    <p className="font-display text-lg font-semibold text-white">21-Page PropTech CRM</p>
                    <p className="mt-1 font-mono text-[10px] text-[#9fb2ce]">PHP 8 · MySQL · Maps</p>
                  </div>
                </div>
              </motion.div>

              <motion.div style={{ y: colUp }} className="flex flex-col gap-4 sm:gap-5 mt-8">
                <div className="h-44 sm:h-56 overflow-hidden rounded-2xl border border-white/25 bg-[#060b19] shadow-2xl">
                  <img
                    src="/projects/careos.jpg"
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex h-44 sm:h-56 flex-col justify-between rounded-2xl border border-[#38bdf8]/40 bg-gradient-to-br from-[#0f255f] to-[#050914] p-5 shadow-2xl">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#bae6fd]">
                    04 · NASA 2026
                  </span>
                  <div>
                    <p className="font-display text-lg font-semibold text-white">Galactic Museum 3D</p>
                    <p className="mt-1 font-mono text-[10px] text-[#9fb2ce]">Mars Rover · Three.js</p>
                  </div>
                </div>
                <div className="h-44 sm:h-56 overflow-hidden rounded-2xl border border-white/25 bg-[#060b19] shadow-2xl">
                  <img
                    src="/projects/findora.jpg"
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Tech-Heavy Domains Hairline Grid (Mint PDF page 6 / video 00:37–00:40) */}
      <div className="mx-auto mt-20 sm:mt-28 w-[min(1360px,93%)]">
        <div className="flex flex-col gap-12">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="mb-4 inline-flex items-center gap-2.5">
                <span className="size-2 rounded-full bg-[#1e3fd8]" />
                <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#526077]">
                  Domains
                </span>
              </div>
              <h3 className="font-display text-[clamp(2.1rem,4.5vw,3.9rem)] font-medium leading-[1.06] tracking-[-0.032em] text-[#070b14]">
                Hands-on builds across
                <br />
                tech-heavy domains<span className="text-[#1e3fd8]">.</span>
              </h3>
            </div>

            <div className="lg:col-span-4 lg:pb-1">
              <p className="max-w-sm text-sm sm:text-base leading-relaxed text-[#526077]">
                From agency SaaS and real estate CRMs to 3D cinema halls, healthcare portals, and
                NASA space-data challenges.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#e2e8f0]">
            {DOMAINS.map((domain) => (
              <div
                key={domain.number}
                className="group flex h-40 sm:h-44 flex-col justify-between border-r border-b border-[#e2e8f0] bg-white p-6 transition-colors duration-200 hover:bg-[#38bdf8]"
              >
                <span className="font-mono text-xs text-[#64748b] transition-colors group-hover:text-[#050811]/75">
                  {domain.number}
                </span>
                <span className="font-display text-lg font-medium text-[#070b14] transition-colors group-hover:text-[#050811]">
                  {domain.name}
                </span>
              </div>
            ))}

            {/* Final Dark CTA Cell */}
            <a
              href="#contact"
              className="group flex h-40 sm:h-44 flex-col justify-between border-r border-b border-[#070b14] bg-[#070b14] p-6 text-white transition-colors duration-200 hover:bg-[#1e3fd8]"
            >
              <span className="size-2 rounded-full bg-[#38bdf8]" />
              <span className="inline-flex items-center gap-2 font-display text-lg font-medium">
                Your product? Let&apos;s talk
                <ArrowRight className="size-4 text-[#38bdf8] transition-transform group-hover:translate-x-1 group-hover:text-white" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
