'use client';

import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowRight, Award, GraduationCap, MapPin, X } from 'lucide-react';
import { aboutFacts, aboutParagraphs, person } from '../data/site';
import { education } from '../data/education';
import { certifications } from '../data/credentials';

const MANIFESTO_TOKENS: { word: string; accent?: boolean }[] = [
  { word: 'I' },
  { word: 'turn' },
  { word: 'complex' },
  { word: 'product' },
  { word: 'ideas' },
  { word: 'into' },
  { word: 'shipped' },
  { word: 'full-stack' },
  { word: 'systems.' },
  { word: 'Where' },
  { word: 'relational' },
  { word: 'schemas,' },
  { word: 'secure' },
  { word: 'APIs' },
  { word: 'and' },
  { word: 'real-time' },
  { word: '3D' },
  { word: 'interfaces' },
  { word: 'meet:' },
  { word: 'database,', accent: true },
  { word: 'backend', accent: true },
  { word: 'and', accent: true },
  { word: 'motion', accent: true },
  { word: 'in', accent: true },
  { word: 'one', accent: true },
  { word: 'engineer.', accent: true },
];

function ScrubWord({
  word,
  accent,
  progress,
  range,
}: {
  word: string;
  accent?: boolean;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.22, 1]);

  return (
    <span className="relative mr-[0.25em] inline-block">
      <motion.span
        style={{ opacity }}
        className={
          accent
            ? 'bg-gradient-to-r from-[#1e3fd8] via-[#0284c7] to-[#0ea5e9] bg-clip-text text-transparent'
            : 'text-[#070b14]'
        }
      >
        {word}
      </motion.span>
    </span>
  );
}

export function About() {
  const revealRef = useRef<HTMLDivElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { scrollYProgress } = useScroll({
    target: revealRef,
    offset: ['start 84%', 'end 44%'],
  });

  return (
    <section
      id="about"
      className="relative z-10 -mt-10 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] bg-[#ffffff] text-[#070b14] overflow-hidden shadow-[0_-24px_60px_rgba(5,8,17,0.35)]"
    >
      {/* Upper White Sheet: Left Eyebrow + Right Scroll-Scrubbed Editorial Statement */}
      <div
        ref={revealRef}
        className="mx-auto grid w-[min(1360px,93%)] gap-8 pt-20 pb-16 sm:pt-28 sm:pb-24 lg:grid-cols-12"
      >
        <div className="lg:col-span-3 pt-2">
          <div className="inline-flex items-center gap-2.5">
            <span className="size-2 rounded-full bg-[#1e3fd8]" />
            <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#526077]">
              Who I Am
            </span>
          </div>
        </div>

        <div className="lg:col-span-9">
          <p className="font-display text-[clamp(1.75rem,3.6vw,3.35rem)] font-medium leading-[1.16] tracking-[-0.03em]">
            {MANIFESTO_TOKENS.map((item, index) => {
              const start = index / MANIFESTO_TOKENS.length;
              const end = Math.min(1, start + 1 / MANIFESTO_TOKENS.length + 0.08);
              return (
                <ScrubWord
                  key={`${item.word}-${index}`}
                  word={item.word}
                  accent={item.accent}
                  progress={scrollYProgress}
                  range={[start, end]}
                />
              );
            })}
          </p>
        </div>
      </div>

      {/* Lower Cool-Gray Band: Short Bio + "More about Amr →" Interactive Dossier Trigger */}
      <div className="bg-[#ebeff6] pt-12 pb-24 sm:pt-16 sm:pb-28">
        <div className="mx-auto grid w-[min(1360px,93%)] gap-8 lg:grid-cols-12 lg:items-center">
          <div className="hidden lg:block lg:col-span-3" />

          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center lg:col-span-9">
            <p className="max-w-[520px] text-base sm:text-[1.05rem] leading-[1.65] text-[#425068]">
              I take products from normalized PostgreSQL &amp; MySQL schemas to production APIs and
              60fps 3D interfaces — combining 3rd-year CS/IT engineering, ITI Full-Stack training,
              and two NASA Space Apps builds.
            </p>

            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              className="group inline-flex w-fit items-center gap-3.5 rounded-full border border-[#070b14]/18 bg-white/80 py-1.5 pl-5 pr-1.5 text-sm font-medium text-[#070b14] transition-all duration-200 hover:border-[#1e3fd8] hover:bg-white cursor-pointer shrink-0 shadow-sm"
            >
              <span>{drawerOpen ? 'Hide profile' : 'More about Amr'}</span>
              <span className="flex size-9 items-center justify-center rounded-full bg-[#070b14] text-white transition-transform duration-200 group-hover:bg-[#1e3fd8] group-hover:translate-x-0.5">
                {drawerOpen ? <X className="size-4" /> : <ArrowRight className="size-4" />}
              </span>
            </button>
          </div>
        </div>

        {/* Expandable Engineer Dossier (Portrait + Bio + Education + Certifications) */}
        <AnimatePresence initial={false}>
          {drawerOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mx-auto mt-10 w-[min(1360px,93%)] rounded-3xl border border-[#070b14]/10 bg-white p-6 sm:p-10 shadow-[0_24px_60px_-20px_rgba(7,11,20,0.12)]">
                <div className="grid gap-8 lg:grid-cols-12">
                  {/* Left: Amr Portrait */}
                  <div className="lg:col-span-4">
                    <div className="relative overflow-hidden rounded-2xl aspect-[4/4.7] bg-[#070b14]">
                      <img
                        src={person.portraitSrc}
                        alt={person.name}
                        className="h-full w-full object-cover object-top"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050811] via-[#050811]/70 to-transparent p-5 text-white">
                        <p className="font-display text-lg font-semibold">{person.name}</p>
                        <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-xs text-[#a5d8ff]">
                          <MapPin className="size-3.5 text-[#38bdf8]" />
                          {person.location} · CS Year 3
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right: Detailed Bio, Quick Facts, Education & Certifications */}
                  <div className="flex flex-col justify-between gap-6 lg:col-span-8">
                    <div className="flex flex-col gap-4 text-[0.98rem] leading-relaxed text-[#334155]">
                      {aboutParagraphs.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {aboutFacts.map((fact) => (
                        <div
                          key={fact.label}
                          className="rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-4"
                        >
                          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#1e3fd8]">
                            {fact.label}
                          </span>
                          <p className="mt-1 font-display text-sm font-semibold text-[#070b14]">
                            {fact.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-[#e2e8f0]">
                      <div className="flex flex-col gap-2.5">
                        <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#1e3fd8]">
                          <GraduationCap className="size-4" />
                          Education
                        </span>
                        {education.map((edu) => (
                          <div key={edu.institution} className="text-sm">
                            <p className="font-semibold text-[#070b14]">{edu.institution}</p>
                            <p className="text-xs text-[#64748b]">
                              {edu.qualification} · {edu.period}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-col gap-2.5">
                        <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#1e3fd8]">
                          <Award className="size-4" />
                          Verified Credentials
                        </span>
                        <ul className="flex flex-col gap-1.5 text-xs text-[#475569]">
                          {certifications.slice(0, 4).map((cert) => (
                            <li key={cert} className="flex items-start gap-2">
                              <span className="mt-1.5 size-1.5 rounded-full bg-[#1e3fd8] shrink-0" />
                              <span>{cert}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
