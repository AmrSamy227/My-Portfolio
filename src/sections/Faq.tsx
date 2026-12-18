'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';

const FAQ_ITEMS = [
  {
    q: 'What kind of products does Amr build?',
    a: 'End-to-end web products: multi-tenant SaaS applications (Django REST + PostgreSQL + Next.js), custom CRMs and operational dashboards (PHP 8 / MySQL), interactive 3D browser experiences (Three.js / WebGL), and AI-integrated web apps.',
  },
  {
    q: 'Do you handle both the database/backend and the animated UI?',
    a: 'Yes — that is my core focus ("from database to animation"). I design relational schemas, authentication, RBAC permissions, and REST endpoints alongside responsive TypeScript UIs, custom shaders, and 60fps Framer Motion interactions.',
  },
  {
    q: 'Can you build interactive 3D scenes like CinemaVerse or Galactic Museum?',
    a: 'Absolutely. I build custom Three.js scenes, 360° camera orbits, real-world seat/venue maps, interactive telemetry HUDs, and lightweight WebGL2 canvas shaders optimized for desktop and mobile browsers.',
  },
  {
    q: 'Do your applications support Arabic RTL and bilingual layouts?',
    a: 'Yes. Being based in Cairo, I regularly engineer native Arabic RTL and bilingual AR/EN interfaces (such as CinemaVerse and CareOs) with proper directional typography, zero layout shift, and clean state switching.',
  },
  {
    q: 'Are you available for freelance projects, internships, or remote teams?',
    a: 'Yes. Alongside my 3rd-year CS/IT studies at October Technological University, I take on focused freelance MVPs, 3D/frontend builds, and remote product engineering collaborations worldwide.',
  },
  {
    q: 'How do we start a project together?',
    a: 'Share a short brief using the project form right below or email amrsamihst@gmail.com directly. We will align on scope, stack, milestones, and get a working build moving right away.',
  },
];

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="relative z-[70] -mt-10 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] bg-gradient-to-b from-[#ffffff] to-[#ebeff6] text-[#070b14] pt-20 pb-28 sm:pt-28 sm:pb-36 shadow-[0_-24px_60px_rgba(5,8,17,0.45)]"
    >
      <div className="mx-auto grid w-[min(1360px,93%)] gap-12 lg:grid-cols-12">
        {/* Left Sticky Heading (Mint PDF page 7 / video 00:45) */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <div className="mb-5 inline-flex items-center gap-2.5">
              <span className="size-2 rounded-full bg-[#1e3fd8]" />
              <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#526077]">
                FAQ
              </span>
            </div>

            <h2 className="font-display text-[clamp(2.35rem,4.8vw,4.25rem)] font-medium leading-[1.05] tracking-[-0.035em] text-[#070b14]">
              Questions,
              <br />
              answered<span className="text-[#1e3fd8]">.</span>
            </h2>

            <p className="mt-5 max-w-xs text-sm sm:text-base leading-relaxed text-[#526077]">
              Straight answers to what founders, agencies, and recruiters ask most.
              <br />
              Have another?{' '}
              <a
                href="#contact"
                className="font-medium text-[#070b14] underline decoration-[#1e3fd8] underline-offset-4 transition-colors hover:text-[#1e3fd8]"
              >
                Ask Amr
              </a>
            </p>
          </div>
        </div>

        {/* Right Accordion List */}
        <div className="lg:col-span-7 border-t border-[#d8e0ec]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="border-b border-[#d8e0ec]">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="group flex w-full items-center justify-between gap-6 py-6 text-left cursor-pointer"
                >
                  <span className="font-display text-lg sm:text-xl font-medium text-[#070b14] transition-colors group-hover:text-[#1e3fd8]">
                    {item.q}
                  </span>

                  <span
                    className={[
                      'flex size-9 shrink-0 items-center justify-center rounded-full border transition-all duration-250',
                      isOpen
                        ? 'rotate-45 border-[#38bdf8] bg-[#38bdf8] text-[#050811]'
                        : 'border-[#cbd5e1] bg-white text-[#070b14] group-hover:border-[#38bdf8] group-hover:bg-[#38bdf8]',
                    ].join(' ')}
                  >
                    <Plus className="size-4" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 pr-10 text-sm sm:text-base leading-relaxed text-[#475569]">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
