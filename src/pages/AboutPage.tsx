'use client';

import { motion } from 'framer-motion';
import { Award, Download, ExternalLink, GraduationCap } from 'lucide-react';
import { aboutFacts, aboutParagraphs } from '../data/site';
import { education } from '../data/education';
import { certifications, languages } from '../data/credentials';
import { Link } from '../lib/router';
import { DotWaveField } from '../components/DotWaveField';
import { AsciiEyePortrait } from '../components/AsciiEyePortrait';
import { JourneyShowcase } from '../components/JourneyShowcase';
import { StackGlassShowcase } from '../components/StackGlassShowcase';
import { Contact } from '../sections/Contact';

const PRINCIPLES = [
  {
    number: '01',
    title: 'Database-first clarity',
    body: 'Normalized schemas, clear constraints, and multi-tenant boundaries designed before building UI screens.',
  },
  {
    number: '02',
    title: 'Production rigor',
    body: 'Structured REST contracts, RBAC permissions, loading/error states, and SSR-safe builds every single time.',
  },
  {
    number: '03',
    title: 'Startup speed',
    body: 'Short feedback loops, clean Git history, and pragmatic tooling that ships real features in days, not quarters.',
  },
  {
    number: '04',
    title: 'Zero hand-off loss',
    body: 'One builder owning PostgreSQL/MySQL, Django/PHP/FastAPI, TypeScript, and Three.js shaders end to end.',
  },
  {
    number: '05',
    title: 'Native Arabic & English',
    body: 'Fluent bilingual UX with proper RTL typography, directional layouts, and zero layout shifts.',
  },
  {
    number: '06',
    title: 'Motion with purpose',
    body: 'Restrained 60fps Framer Motion and WebGL interactions that elevate comprehension instead of adding noise.',
  },
];

export function AboutPage() {
  return (
    <div className="min-h-screen bg-[#050811] text-[#f6f8ff]">
      {/* Dark Hero: crisp typography left, vertically centered transparent cutout portrait right */}
      <section className="relative z-0 overflow-hidden bg-[#050811] pt-32 pb-16 sm:pt-40 sm:pb-24">
        <DotWaveField opacity={0.62} speed={0.6} />

        {/* Subtle left-side readability wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_58%_75%_at_18%_48%,rgba(5,8,17,0.82)_0%,rgba(5,8,17,0.22)_65%,rgba(5,8,17,0.48)_100%)]"
        />

        <div className="relative z-10 mx-auto grid w-[min(1360px,93%)] items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Breadcrumb, Headline, Subtitle & CV buttons */}
          <div className="lg:col-span-7">
            <div className="mb-6 sm:mb-8 flex items-center gap-2 font-mono text-xs text-[#8fa0bd]">
              <Link to="/" className="transition-colors hover:text-[#38bdf8]">
                Home
              </Link>
              <span>/</span>
              <span className="text-[#f6f8ff]">About</span>
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-3xl font-display text-[clamp(2.45rem,5.4vw,5.1rem)] font-medium leading-[1.03] tracking-[-0.038em] text-white"
            >
              Where database, code and motion meet<span className="text-[#38bdf8]">.</span>
            </motion.h1>

            <p className="mt-6 sm:mt-8 max-w-2xl text-base sm:text-lg leading-relaxed text-[#b6c6df]">
              Full-Stack Product Engineer &amp; 3rd-year CS/IT student based in Cairo — shipping
              multi-tenant SaaS platforms, CRMs, 3D WebGL experiences, and NASA Space Apps builds.
            </p>

            {/* CV Action Buttons: Open & Download */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 sm:mt-9 flex flex-wrap items-center gap-3"
            >
              <a
                href="/Amr-Sami-CV.pdf"
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-3 rounded-full bg-[#f6f8ff] py-1.5 pl-6 pr-1.5 text-sm font-medium text-[#050811] transition-transform duration-200 hover:scale-[1.02] shadow-[0_12px_34px_-10px_rgba(56,189,248,0.45)]"
              >
                <span>Open CV</span>
                <span className="flex size-9 items-center justify-center rounded-full bg-[#38bdf8] text-[#050811] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ExternalLink className="size-4" />
                </span>
              </a>

              <a
                href="/Amr-Sami-CV.pdf"
                download="Amr-Sami-Abd-Elsayed-CV.pdf"
                className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.06] px-6 py-3 text-sm font-medium text-[#f6f8ff] backdrop-blur-md transition-all duration-200 hover:border-[#38bdf8] hover:bg-white/[0.12]"
              >
                <Download className="size-4 text-[#38bdf8]" />
                <span>Download PDF</span>
              </a>
            </motion.div>
          </div>

          {/* Right: Interactive ASCII Portrait whose eyes follow the user's cursor */}
          <div className="relative lg:col-span-5 flex justify-center lg:justify-center lg:-translate-y-4">
            <div className="relative w-[270px] sm:w-[330px] lg:w-[390px] xl:w-[430px] aspect-[566/737]">
              {/* Dark radial mask + royal-sky rim glow so DotWaveField dots behind don't muddy ASCII */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[-14%] inset-y-[-6%] rounded-full bg-[radial-gradient(ellipse_62%_72%_at_48%_48%,rgba(5,8,17,0.92)_0%,rgba(5,8,17,0.72)_54%,transparent_82%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[-22%] top-[6%] h-[76%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.28)_0%,rgba(30,63,216,0.22)_42%,transparent_72%)] blur-2xl"
              />
              <motion.div
                initial={{ opacity: 0, scale: 1.03, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 h-full w-full"
              >
                <AsciiEyePortrait src="/amr-portrait-cutout.png" cellSize={4.6} />
              </motion.div>
            </div>
          </div>
        </div>

        {/* Soft bottom dissolve strictly INSIDE hero layer (behind the overlapping Story sheet) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-20 bg-gradient-to-t from-[#050811] via-[#050811]/55 to-transparent"
        />
      </section>

      {/* Light Story Sheet + Portrait (mint2.mp4 00:45–00:49) */}
      <section className="relative z-20 -mt-8 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] bg-[#ffffff] pt-20 pb-28 text-[#070b14]">
        <div className="mx-auto flex w-[min(1360px,93%)] flex-col gap-16">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-3 pt-2">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#1e3fd8]">
                ● My Story
              </span>
            </div>
            <div className="lg:col-span-9 flex flex-col gap-8">
              <p className="font-display text-2xl sm:text-4xl font-medium leading-[1.2] tracking-[-0.025em] text-[#070b14]">
                I started building because I wanted to own the{' '}
                <span className="text-[#1e3fd8]">entire vertical</span> — from the relational
                tables powering a product to the animation a user feels on first scroll.
              </p>

              <div className="grid gap-6 sm:grid-cols-2 text-base leading-relaxed text-[#475569]">
                <p>{aboutParagraphs[0]}</p>
                <p>{aboutParagraphs[1]}</p>
              </div>
            </div>
          </div>

          {/* Compact 4-fact horizontal strip */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {aboutFacts.map((f) => (
              <div
                key={f.label}
                className="rounded-2xl sm:rounded-3xl border border-[#e2e8f0] bg-[#f8fafc] p-5 sm:p-6"
              >
                <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.18em] text-[#1e3fd8]">
                  {f.label}
                </span>
                <p className="mt-2 font-display text-lg sm:text-xl font-medium text-[#070b14]">
                  {f.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Full-bleed edge-to-edge Liquid-Glass Tech Stack & Integrations */}
        <div className="mt-14 sm:mt-20 w-full">
          <StackGlassShowcase />
        </div>
      </section>

      {/* Interactive GSAP + Git-Branch + Sticky-Year Journey Showcase */}
      <JourneyShowcase />

      {/* Dark Principles Sheet (mint2.mp4 00:50–00:54) */}
      <section className="relative z-20 -mt-8 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] bg-[#060913] pt-20 pb-28 text-white">
        <div className="mx-auto w-[min(1360px,93%)]">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#38bdf8]">
            ● What I Believe
          </span>
          <h2 className="mt-4 font-display text-4xl sm:text-5xl font-medium tracking-tight">
            Engineering craft, sped up by clarity<span className="text-[#38bdf8]">.</span>
          </h2>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((p) => (
              <div
                key={p.number}
                className="rounded-2xl border border-white/10 bg-[#0b1020] p-7 transition-colors hover:border-[#38bdf8]/45"
              >
                <span className="font-mono text-xs text-[#38bdf8]">{p.number}</span>
                <h3 className="mt-4 font-display text-xl font-medium text-white">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9fb2ce]">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Light Credentials Sheet */}
      <section className="relative z-30 -mt-8 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] bg-[#f4f6fa] pt-20 pb-28 text-[#070b14]">
        <div className="mx-auto grid w-[min(1360px,93%)] gap-8 lg:grid-cols-12">
          <div className="rounded-3xl bg-white p-8 lg:col-span-6 shadow-sm border border-[#e2e8f0]">
            <div className="flex items-center gap-2.5 text-[#1e3fd8]">
              <GraduationCap className="size-5" />
              <span className="font-mono text-xs uppercase tracking-[0.18em]">Education</span>
            </div>
            <div className="mt-6 flex flex-col gap-5">
              {education.map((edu) => (
                <div key={edu.institution} className="border-b border-[#e2e8f0] pb-4 last:border-b-0">
                  <span className="font-mono text-xs text-[#1e3fd8]">{edu.period}</span>
                  <h3 className="mt-1 font-display text-xl font-medium text-[#070b14]">
                    {edu.institution}
                  </h3>
                  <p className="text-sm text-[#526077]">{edu.qualification}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white p-8 lg:col-span-6 shadow-sm border border-[#e2e8f0] flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5 text-[#1e3fd8]">
                <Award className="size-5" />
                <span className="font-mono text-xs uppercase tracking-[0.18em]">
                  Certifications &amp; Languages
                </span>
              </div>
              <ul className="mt-6 flex flex-col gap-3">
                {certifications.map((cert) => (
                  <li key={cert} className="flex items-start gap-2.5 text-sm text-[#334155]">
                    <span className="mt-1.5 size-1.5 rounded-full bg-[#1e3fd8] shrink-0" />
                    <span>{cert}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-6 border-t border-[#e2e8f0] pt-5">
              {languages.map((lang) => (
                <div key={lang.name}>
                  <p className="font-display text-base font-medium text-[#070b14]">{lang.name}</p>
                  <p className="font-mono text-xs text-[#1e3fd8]">{lang.level}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Contact />
    </div>
  );
}
