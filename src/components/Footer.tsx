'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUp, Check, RotateCcw } from 'lucide-react';
import { person } from '../data/site';
import { serviceDetails } from '../data/services';
import { Link } from '../lib/router';

const FOOTER_EXPERTISE = serviceDetails.map((s) => ({
  label: s.title,
  href: `/services/${s.slug}`,
}));

const FOOTER_NAV = [
  { label: 'About', href: '/about' },
  { label: 'Work', href: '/work' },
  { label: 'All services', href: '/services' },
  { label: 'Method & Lab', href: '/#lab' },
  { label: 'Contact', href: '/#contact' },
];

const FOOTER_STAR_PATH =
  'M 32 2 C 34.5 18 42 25.5 58 28 C 42 30.5 34.5 38 32 54 C 29.5 38 22 30.5 6 28 C 22 25.5 29.5 18 32 2 Z';

export function Footer() {
  const [copied, setCopied] = useState(false);
  const [dragResetKey, setDragResetKey] = useState(0);
  const [hasDragged, setHasDragged] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${person.email}`;
    }
  };

  return (
    <footer className="relative z-[90] -mt-10 rounded-t-[2.25rem] sm:rounded-t-[3.25rem] bg-[#04070f] text-[#f6f8ff] pt-12 pb-8 sm:pt-28 sm:pb-10 overflow-hidden shadow-[0_-24px_60px_rgba(4,7,15,0.85)]">
      <div className="mx-auto w-[min(1360px,93%)]">
        {/* Upper Grid: compact 2-col layout on mobile, 4-col studio grid on desktop */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-12 lg:gap-12">
          {/* Col 1: Tagline + Start a project pill */}
          <div className="col-span-2 flex flex-col items-start gap-4 lg:col-span-5 lg:gap-7">
            <h3 className="max-w-md font-display text-xl sm:text-3xl font-medium leading-[1.22] tracking-[-0.025em] text-[#f6f8ff]">
              Your full-stack product engineer delivering enterprise rigor at startup speed
              <span className="text-[#38bdf8]">.</span>
            </h3>

            <a
              href="#contact"
              className="group inline-flex items-center gap-3 rounded-full bg-[#f6f8ff] py-1.5 pl-5 pr-1.5 text-xs sm:text-sm font-medium text-[#050811] transition-transform duration-200 hover:scale-[1.02] shadow-[0_12px_34px_-10px_rgba(56,189,248,0.5)]"
            >
              <span>Start a project</span>
              <span className="flex size-8 sm:size-9 items-center justify-center rounded-full bg-[#38bdf8] text-[#050811] transition-transform duration-200 group-hover:translate-x-0.5">
                <ArrowRight className="size-3.5 sm:size-4" />
              </span>
            </a>
          </div>

          {/* Col 2: Expertise */}
          <div className="col-span-1 flex flex-col gap-2.5 lg:col-span-3 lg:gap-3.5">
            <span className="font-mono text-[11px] sm:text-xs text-[#64748b]">Expertise</span>
            <ul className="flex flex-col gap-2 text-[12.5px] leading-snug text-[#dce7f9] sm:text-sm lg:gap-2.5">
              {FOOTER_EXPERTISE.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="transition-colors hover:text-[#38bdf8]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Navigation */}
          <div className="col-span-1 flex flex-col gap-2.5 lg:col-span-2 lg:gap-3.5">
            <span className="font-mono text-[11px] sm:text-xs text-[#64748b]">Portfolio</span>
            <ul className="flex flex-col gap-2 text-[12.5px] leading-snug text-[#dce7f9] sm:text-sm lg:gap-2.5">
              {FOOTER_NAV.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="transition-colors hover:text-[#38bdf8]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Contact & Worldwide */}
          <div className="col-span-2 flex flex-col items-start gap-2.5 border-t border-white/10 pt-5 lg:col-span-2 lg:gap-3.5 lg:border-0 lg:pt-0">
            <span className="font-mono text-[11px] sm:text-xs text-[#64748b]">Contact</span>
            <div className="flex flex-wrap items-center gap-2.5 lg:flex-col lg:items-start lg:gap-3">
              <a
                href={`mailto:${person.email}`}
                className="text-sm font-medium text-[#f6f8ff] transition-colors hover:text-[#38bdf8] break-all"
              >
                {person.email}
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-[#e2ecfb] transition-colors hover:border-[#38bdf8] hover:text-white cursor-pointer sm:px-3.5 sm:py-1.5 sm:text-xs"
              >
                {copied ? (
                  <>
                    <Check className="size-3 text-[#38bdf8] sm:size-3.5" />
                    Copied
                  </>
                ) : (
                  'Copy email'
                )}
              </button>
            </div>

            <p className="text-[11px] sm:text-xs leading-relaxed text-[#8fa0bd]">
              Based in Cairo, Egypt
              <span className="mx-1.5 text-[#475569] lg:hidden">·</span>
              <br className="hidden lg:inline" />
              Working with teams worldwide
            </p>
          </div>
        </div>

        {/* Giant Full-Width Draggable Custom Ribbon Logo: AMR✦ (matches custom logo & Mint footer) */}
        <div className="relative mt-10 sm:mt-24 select-none">
          <div
            key={dragResetKey}
            className="flex w-full items-start justify-center gap-[1.2vw] sm:gap-[1.6vw] leading-none"
            aria-label="AMR interactive draggable wordmark"
          >
            {/* Draggable Custom Ribbon Letter: A */}
            <motion.div
              drag
              dragMomentum={false}
              dragElastic={0.18}
              whileDrag={{ scale: 1.05, zIndex: 40 }}
              whileHover={{ y: -6 }}
              onDragStart={() => setHasDragged(true)}
              data-cursor="drag"
              className="w-[31%] max-w-[390px] cursor-grab active:cursor-grabbing shrink-0"
            >
              <svg
                viewBox="4 20 112 96"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto overflow-visible drop-shadow-[0_18px_48px_rgba(30,63,216,0.34)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="amrFooterA" x1="0" y1="26" x2="0" y2="112" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="42%" stopColor="#eef6ff" />
                    <stop offset="68%" stopColor="#7dd3fc" />
                    <stop offset="100%" stopColor="#1e3fd8" />
                  </linearGradient>
                </defs>
                <path
                  d="M 22 96 L 62 44 C 71 32 90 36 90 52 L 90 96 C 90 100 94 103 99 101"
                  stroke="url(#amrFooterA)"
                  strokeWidth="17"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 22 96 C 17 102 24 108 32 103 L 64 79 C 72 73 84 79 84 89 L 84 97"
                  stroke="url(#amrFooterA)"
                  strokeWidth="14.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>

            {/* Draggable Custom Ribbon Letter: M */}
            <motion.div
              drag
              dragMomentum={false}
              dragElastic={0.18}
              whileDrag={{ scale: 1.05, zIndex: 40 }}
              whileHover={{ y: -6 }}
              onDragStart={() => setHasDragged(true)}
              data-cursor="drag"
              className="w-[31%] max-w-[390px] cursor-grab active:cursor-grabbing shrink-0"
            >
              <svg
                viewBox="106 20 112 96"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto overflow-visible drop-shadow-[0_18px_48px_rgba(30,63,216,0.34)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="amrFooterM" x1="0" y1="26" x2="0" y2="112" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="42%" stopColor="#eef6ff" />
                    <stop offset="68%" stopColor="#7dd3fc" />
                    <stop offset="100%" stopColor="#1e3fd8" />
                  </linearGradient>
                </defs>
                <path
                  d="M 122 98 L 122 50 C 122 33 152 33 152 50 L 152 88 C 152 102 174 102 174 88 L 174 50 C 174 33 204 33 204 50 L 204 98"
                  stroke="url(#amrFooterM)"
                  strokeWidth="17"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>

            {/* Draggable Custom Ribbon Letter: R */}
            <motion.div
              drag
              dragMomentum={false}
              dragElastic={0.18}
              whileDrag={{ scale: 1.05, zIndex: 40 }}
              whileHover={{ y: -6 }}
              onDragStart={() => setHasDragged(true)}
              data-cursor="drag"
              className="w-[24%] max-w-[300px] cursor-grab active:cursor-grabbing shrink-0"
            >
              <svg
                viewBox="220 20 88 96"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto overflow-visible drop-shadow-[0_18px_48px_rgba(30,63,216,0.34)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="amrFooterR" x1="0" y1="26" x2="0" y2="112" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="42%" stopColor="#eef6ff" />
                    <stop offset="68%" stopColor="#7dd3fc" />
                    <stop offset="100%" stopColor="#1e3fd8" />
                  </linearGradient>
                </defs>
                <path
                  d="M 236 42 L 274 42 C 296 42 296 72 274 72 L 252 72 C 244 72 241 78 241 85 L 241 98"
                  stroke="url(#amrFooterR)"
                  strokeWidth="17"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 262 72 C 276 72 284 82 294 98"
                  stroke="url(#amrFooterR)"
                  strokeWidth="17"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>

            {/* Draggable Glowing 4-Point Electric Star */}
            <motion.div
              drag
              dragMomentum={false}
              dragElastic={0.18}
              whileDrag={{ scale: 1.12, rotate: 16, zIndex: 40 }}
              whileHover={{ rotate: 12, scale: 1.06 }}
              onDragStart={() => setHasDragged(true)}
              data-cursor="drag"
              className="-mt-3 sm:-mt-8 -ml-3 sm:-ml-6 w-[10%] max-w-[116px] cursor-grab active:cursor-grabbing shrink-0"
            >
              <svg
                viewBox="0 0 64 58"
                fill="none"
                className="w-full h-auto overflow-visible drop-shadow-[0_0_32px_rgba(56,189,248,0.65)]"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="amrFooterStar" cx="50%" cy="50%" r="55%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="55%" stopColor="#7dd3fc" />
                    <stop offset="100%" stopColor="#1e3fd8" />
                  </radialGradient>
                </defs>
                <path d={FOOTER_STAR_PATH} fill="url(#amrFooterStar)" />
              </svg>
            </motion.div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 font-mono text-xs text-[#7c8da9]">
              <span className="text-[#38bdf8]">✦</span> Grab a letter — drag it anywhere
            </span>

            {hasDragged && (
              <button
                type="button"
                onClick={() => {
                  setDragResetKey((k) => k + 1);
                  setHasDragged(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#a5d8ff] transition-colors hover:border-[#38bdf8] hover:text-white cursor-pointer"
              >
                <RotateCcw className="size-3" />
                Reset letters
              </button>
            )}
          </div>
        </div>

        {/* Bottom Copyright & Social Bar */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-5 text-center text-[11px] sm:text-xs text-[#64748b] sm:mt-10 sm:flex-row sm:pt-7 sm:text-left sm:gap-4">
          <p>
            © {new Date().getFullYear()} {person.name}. Engineered from database to animation.
          </p>

          <div className="flex items-center gap-6">
            <a
              href={person.github}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-[#f6f8ff]"
            >
              GitHub
            </a>
            <a
              href={person.linkedin}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-[#f6f8ff]"
            >
              LinkedIn
            </a>
            <a
              href="#top"
              className="inline-flex items-center gap-1 text-[#9fb2ce] transition-colors hover:text-[#38bdf8]"
            >
              Top
              <ArrowUp className="size-3.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
