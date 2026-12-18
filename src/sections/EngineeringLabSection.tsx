'use client';

import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowRight, Cpu, Layers, Terminal } from 'lucide-react';
import Aurora from '../components/Aurora';
import { EngineeringLab } from '../components/EngineeringLab';
import { StackHub } from '../components/StackHub';
import { skillGroups } from '../data/skills';

const WHAT_I_BUILD = [
  'Multi-tenant SaaS',
  'Real estate CRMs',
  '3D Three.js venues',
  'Django & FastAPI backends',
  'NASA Space Apps',
  'ML inference platforms',
  'Design systems',
  'Arabic RTL interfaces',
  'Interactive WebGL sites',
];

const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Schema',
    description:
      'Model normalized PostgreSQL or MySQL tables, multi-tenant boundaries, and role permissions before writing UI.',
  },
  {
    number: '02',
    title: 'API & Auth',
    description:
      'Ship clean Django REST, FastAPI, PHP 8, or Flask endpoints with JWT/session auth, RBAC, and predictable contracts.',
  },
  {
    number: '03',
    title: 'Interface',
    description:
      'Build responsive React / Next.js + TypeScript views with React Query state, shadcn systems, and RTL precision.',
  },
  {
    number: '04',
    title: '3D & Motion',
    description:
      'Layer Three.js scenes, custom GLSL shaders, and Framer Motion choreography that run smoothly at 60fps.',
  },
  {
    number: '05',
    title: 'Ship',
    description:
      'Verify SSR/prerendering, tune bundle performance, deploy to production, and iterate from real usage.',
  },
];

const COLLAB_MODELS = [
  {
    tag: 'PROJECT',
    title: 'Fixed-scope MVP & SaaS',
    description:
      'A clearly defined outcome, architecture, and timeline — ideal for SaaS launches, CRMs, and interactive web products.',
    bullets: ['Clear scope & milestones', 'Database + API + Frontend', 'Schema to production deploy'],
  },
  {
    tag: 'FRONTEND & 3D',
    title: 'Interactive UI & WebGL',
    description:
      'Studio-grade interfaces, Three.js 3D product/venue viewers, custom shaders, and native Arabic/English RTL systems.',
    bullets: ['Three.js & WebGL2 shaders', '60fps Framer Motion craft', 'Responsive & RTL-ready'],
  },
  {
    tag: 'EMBEDDED',
    title: 'Product team engineer',
    description:
      'Plugging directly into your startup or agency workflow to ship full-stack features, APIs, and frontend polish fast.',
    bullets: ['Works in your Git & stack', 'Django, React, Next.js, PHP', 'Fast, reliable execution'],
  },
];

function BuildPhrase({
  phrase,
  isLast,
  progress,
  range,
}: {
  phrase: string;
  isLast: boolean;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.28, 1]);

  return (
    <span className="inline">
      <motion.span
        style={{ opacity }}
        className="transition-colors duration-200 hover:text-[#38bdf8]"
      >
        {phrase}
      </motion.span>
      {!isLast && (
        <span className="mx-2.5 sm:mx-3.5 font-light text-[#38bdf8] select-none">/</span>
      )}
    </span>
  );
}

export function EngineeringLabSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const buildListRef = useRef<HTMLDivElement>(null);
  const processRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { amount: 0.1 });

  const [activeStep, setActiveStep] = useState(2);
  const [workbenchTab, setWorkbenchTab] = useState<'lab' | 'constellation'>('lab');
  const [showAllStack, setShowAllStack] = useState(false);

  const { scrollYProgress: buildProgress } = useScroll({
    target: buildListRef,
    offset: ['start 85%', 'end 45%'],
  });

  const { scrollYProgress: processProgress } = useScroll({
    target: processRef,
    offset: ['start 80%', 'end 45%'],
  });
  const trackScale = useTransform(processProgress, [0, 1], [0.18, 1]);

  return (
    <section
      ref={sectionRef}
      id="lab"
      className="relative z-40 -mt-10 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] bg-[#060913] text-[#f6f8ff] pt-20 pb-28 sm:pt-28 sm:pb-36 overflow-hidden shadow-[0_-24px_60px_rgba(5,8,17,0.65)]"
    >
      {/* Seamless Scroll-Triggered Aurora Top Glow in Amr's Hero Blue Palette */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: inView ? 0.36 : 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-x-0 -top-20 z-0 h-[540px]"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 28%, black 62%, transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 28%, black 62%, transparent 100%)',
        }}
      >
        <Aurora
          colorStops={['#0d237a', '#1e3fd8', '#38bdf8', '#a5d8ff']}
          amplitude={0.75}
          blend={1}
          height={0.55}
          speed={0.75}
          glow={0.9}
          scale={1.1}
          brightness={0.9}
          layers={2}
          direction="top"
          opacity={1}
          mouseInteraction
          intro={false}
          paused={!inView}
          lightMode={false}
        />
      </motion.div>

      <div className="relative z-10 mx-auto flex w-[min(1360px,93%)] flex-col gap-20 sm:gap-28">
        {/* Top Editorial Header (Mint PDF page 4) */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="mb-5 inline-flex items-center gap-2.5">
              <span className="size-2 rounded-full bg-[#38bdf8] shadow-[0_0_10px_#38bdf8]" />
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#9fb2ce]">
                The Engineering Method
              </span>
            </div>
            <h2 className="font-display text-[clamp(2.4rem,5.4vw,4.75rem)] font-medium leading-[1.04] tracking-[-0.036em] text-[#f6f8ff]">
              Architect. Code.
              <br />
              Scale. Ship<span className="text-[#38bdf8]">.</span>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-5 lg:col-span-4 lg:pb-1">
            <p className="max-w-sm text-sm sm:text-base leading-relaxed text-[#9fb2ce]">
              Complete full-stack ownership — from the first database migration and REST contract to
              interactive 3D scenes in production.
            </p>
            <a
              href="#contact"
              className="group inline-flex items-center gap-3.5 rounded-full border border-white/18 bg-white/[0.03] py-1.5 pl-5 pr-1.5 text-sm font-medium text-[#f6f8ff] transition-colors hover:border-[#38bdf8]/60 hover:bg-white/[0.07]"
            >
              <span>Plan a project</span>
              <span className="flex size-8 items-center justify-center rounded-full bg-[#f6f8ff] text-[#050811] transition-transform duration-200 group-hover:bg-[#38bdf8] group-hover:translate-x-0.5">
                <ArrowRight className="size-4" />
              </span>
            </a>
          </div>
        </div>

        {/* 01 What I build — Giant Slash-Separated Typography */}
        <div ref={buildListRef} className="flex flex-col gap-7">
          <div className="flex items-center gap-3 border-b border-white/10 pb-3.5 font-mono text-xs">
            <span className="text-[#38bdf8]">01</span>
            <span className="text-[#9fb2ce]">What I build</span>
          </div>

          <p className="font-display text-[clamp(1.7rem,3.4vw,3.15rem)] font-medium leading-[1.24] tracking-[-0.028em] text-[#f6f8ff]">
            {WHAT_I_BUILD.map((phrase, idx) => {
              const start = idx / WHAT_I_BUILD.length;
              const end = Math.min(1, start + 1 / WHAT_I_BUILD.length + 0.12);
              return (
                <BuildPhrase
                  key={phrase}
                  phrase={phrase}
                  isLast={idx === WHAT_I_BUILD.length - 1}
                  progress={buildProgress}
                  range={[start, end]}
                />
              );
            })}
          </p>
        </div>

        {/* 02 My process — 5-Column Horizontal Glowing Track */}
        <div ref={processRef} className="flex flex-col gap-10">
          <div className="flex items-center gap-3 border-b border-white/10 pb-3.5 font-mono text-xs">
            <span className="text-[#38bdf8]">02</span>
            <span className="text-[#9fb2ce]">My process</span>
          </div>

          {/* Desktop Horizontal Glowing Track */}
          <div className="relative hidden lg:block pt-2">
            <div className="h-px w-full bg-white/12" />
            <motion.div
              style={{ scaleX: trackScale }}
              className="absolute left-0 top-2 h-[2px] w-full origin-left bg-gradient-to-r from-[#1e3fd8] via-[#38bdf8] to-[#a5d8ff] shadow-[0_0_16px_#38bdf8]"
            />
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {PROCESS_STEPS.map((step, idx) => {
              const isHighlighted = activeStep >= idx;
              return (
                <button
                  key={step.number}
                  type="button"
                  onMouseEnter={() => setActiveStep(idx)}
                  onClick={() => setActiveStep(idx)}
                  className="group relative flex flex-col items-start gap-3 text-left cursor-pointer"
                >
                  {/* Glowing Node Dot */}
                  <span
                    className={[
                      'hidden lg:block -mt-[31px] mb-4 size-2.5 rounded-full transition-all duration-300',
                      isHighlighted
                        ? 'bg-[#38bdf8] shadow-[0_0_14px_#38bdf8] scale-110'
                        : 'bg-[#25324c] group-hover:bg-[#38bdf8]',
                    ].join(' ')}
                  />

                  <span
                    className={[
                      'font-mono text-xs transition-colors',
                      isHighlighted ? 'text-[#38bdf8]' : 'text-[#64748b]',
                    ].join(' ')}
                  >
                    {step.number}
                  </span>

                  <h3
                    className={[
                      'font-display text-2xl sm:text-3xl font-medium tracking-[-0.02em] transition-colors',
                      isHighlighted ? 'text-[#f6f8ff]' : 'text-[#64748b] group-hover:text-[#cbd8ec]',
                    ].join(' ')}
                  >
                    {step.title}
                  </h3>

                  <p
                    className={[
                      'text-xs sm:text-sm leading-relaxed transition-colors',
                      isHighlighted ? 'text-[#9fb2ce]' : 'text-[#526077]',
                    ].join(' ')}
                  >
                    {step.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 03 Live Interactive Engineering Lab & Stack Constellation */}
        <div className="flex flex-col gap-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-3.5">
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="text-[#38bdf8]">03</span>
              <span className="text-[#9fb2ce]">Interactive engineering workbench</span>
            </div>

            <div className="inline-flex rounded-full border border-white/12 bg-[#0a1122] p-1">
              <button
                type="button"
                onClick={() => setWorkbenchTab('lab')}
                className={[
                  'inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs transition-colors cursor-pointer',
                  workbenchTab === 'lab'
                    ? 'bg-[#38bdf8] text-[#050811] font-semibold'
                    : 'text-[#9fb2ce] hover:text-white',
                ].join(' ')}
              >
                <Terminal className="size-3.5" />
                System Lab &amp; Terminal
              </button>
              <button
                type="button"
                onClick={() => setWorkbenchTab('constellation')}
                className={[
                  'inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs transition-colors cursor-pointer',
                  workbenchTab === 'constellation'
                    ? 'bg-[#38bdf8] text-[#050811] font-semibold'
                    : 'text-[#9fb2ce] hover:text-white',
                ].join(' ')}
              >
                <Cpu className="size-3.5" />
                Tech Stack Hub
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {workbenchTab === 'lab' ? (
              <motion.div
                key="lab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
              >
                <EngineeringLab />
              </motion.div>
            ) : (
              <motion.div
                key="constellation"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="flex flex-col gap-10"
              >
                <StackHub
                  showingAll={showAllStack}
                  onToggleAll={() => setShowAllStack((prev) => !prev)}
                />

                {showAllStack && (
                  <div className="grid gap-4 md:grid-cols-3">
                    {skillGroups.map((group) => (
                      <div
                        key={group.id}
                        className={[
                          'rounded-2xl border border-white/10 bg-[#0b1122]/85 p-6',
                          group.span,
                        ].join(' ')}
                      >
                        <h4 className="font-display text-lg font-medium text-white">
                          {group.name}
                        </h4>
                        <p className="mt-1 text-xs text-[#9fb2ce]">{group.description}</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {group.items.map((tech) => (
                            <span
                              key={tech.name}
                              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-[#dce7f9]"
                            >
                              {tech.logo && (
                                <img
                                  src={tech.logo}
                                  alt=""
                                  aria-hidden="true"
                                  className="size-3.5 opacity-90"
                                />
                              )}
                              {tech.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 04 Ways to work together — 3 Dark Studio Cards (Mint PDF pages 4–5) */}
        <div className="flex flex-col gap-8">
          <div className="flex items-center justify-between border-b border-white/10 pb-3.5 font-mono text-xs">
            <div className="flex items-center gap-3">
              <span className="text-[#38bdf8]">04</span>
              <span className="text-[#9fb2ce]">Ways to work together</span>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[#8fa0bd]">
              <Layers className="size-3.5 text-[#38bdf8]" />
              Flexible collaboration models
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {COLLAB_MODELS.map((card, idx) => (
              <motion.div
                key={card.tag}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0b1020]/85 p-7 sm:p-8 transition-colors duration-300 hover:border-[#38bdf8]/45"
              >
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#38bdf8]">
                    {card.tag}
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-medium text-[#f6f8ff]">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#9fb2ce]">
                    {card.description}
                  </p>
                </div>

                <ul className="mt-8 flex flex-col gap-2.5 border-t border-white/10 pt-6 text-xs sm:text-sm text-[#dce7f9]">
                  {card.bullets.map((b) => (
                    <li key={b} className="flex items-center gap-2.5">
                      <span className="size-1.5 rounded-full bg-[#38bdf8]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
