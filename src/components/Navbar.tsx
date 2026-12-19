'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { MintWordmark } from './ui/MintWordmark';
import { SterlingGateKineticMenu } from './ui/sterling-gate-kinetic-navigation';
import { Link, useRouter } from '../lib/router';

const NAV_LINKS = [
  { id: 'about', label: 'About', href: '/about' },
  { id: 'services', label: 'Services', href: '/services' },
  { id: 'work', label: 'Work', href: '/work' },
  { id: 'lab', label: 'Method & Lab', href: '/#lab' },
  { id: 'contact', label: 'Contact', href: '/#contact' },
];

function RollingNavLabel({ label }: { label: string }) {
  return (
    <span className="relative inline-grid overflow-hidden leading-[1.2]">
      <span className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/nav:-translate-y-full">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 translate-y-full text-[#38bdf8] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/nav:translate-y-0"
      >
        {label}
      </span>
    </span>
  );
}

export function Navbar() {
  const { path } = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastYRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastYRef.current;

      setScrolled(y > 48);

      // Hide smoothly on downward scroll past hero top, reveal immediately on upward scroll
      if (y < 110) {
        setHidden(false);
      } else if (delta > 8 && !menuOpen) {
        setHidden(true);
      } else if (delta < -6) {
        setHidden(false);
      }

      lastYRef.current = y;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <motion.header
      initial={false}
      animate={{ y: hidden ? '-115%' : '0%' }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      className={[
        'fixed top-0 left-0 right-0 z-[110] transition-[background-color,padding,border-color] duration-300',
        scrolled
          ? 'py-3'
          : 'bg-transparent py-6',
      ].join(' ')}
    >
      <div
        className={[
          'mx-auto flex w-[min(1360px,93%)] items-center justify-between gap-4 transition-all duration-300',
          scrolled
            ? 'rounded-full border border-white/12 bg-[#050811]/88 px-5 py-2.5 shadow-[0_18px_45px_-15px_rgba(5,8,17,0.75)] backdrop-blur-2xl'
            : '',
        ].join(' ')}
      >
        {/* Left: Amr Mint-style Wordmark */}
        <Link
          to="/"
          aria-label="Amr Sami Home"
          className="inline-flex items-center transition-opacity hover:opacity-85"
        >
          <MintWordmark className="text-xl sm:text-[1.4rem]" />
        </Link>

        {/* Center: Minimal Studio Links with Split-Text Hover Roll */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const isActive =
              (link.href === '/about' && path === '/about') ||
              (link.href === '/services' && path.startsWith('/services')) ||
              (link.href === '/work' && path.startsWith('/work'));
            return (
              <Link
                key={link.id}
                to={link.href}
                className={[
                  'group/nav relative text-sm font-medium transition-colors whitespace-nowrap py-1',
                  isActive ? 'text-[#38bdf8]' : 'text-[#e6eefc]/90',
                ].join(' ')}
              >
                <RollingNavLabel label={link.label} />
                {isActive && (
                  <motion.span
                    layoutId="navActiveDot"
                    className="absolute -bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-[#38bdf8]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: White Pill CTA with circular sky-blue arrow badge */}
        <div className="flex items-center gap-2.5">
          <Link
            to="/#contact"
            className="group hidden sm:inline-flex items-center gap-3 rounded-full bg-[#f6f8ff] py-1.5 pl-5 pr-1.5 text-sm font-medium text-[#050811] transition-transform duration-200 hover:scale-[1.02] whitespace-nowrap shadow-[0_10px_28px_-10px_rgba(56,189,248,0.5)]"
          >
            <span>Let&apos;s collaborate</span>
            <span className="flex size-8 items-center justify-center rounded-full bg-[#38bdf8] text-[#050811] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-rotate-45">
              <ArrowRight className="size-4" />
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={[
              'group relative z-[120] inline-flex lg:hidden items-center gap-2.5 rounded-full border py-1.5 pl-4 pr-1.5 text-xs font-medium text-[#f6f8ff] backdrop-blur-xl cursor-pointer transition-all duration-300',
              menuOpen
                ? 'border-[#38bdf8]/60 bg-[#0b1530]/95 shadow-[0_0_24px_-4px_rgba(56,189,248,0.5)]'
                : 'border-white/18 bg-[#080d1a]/88 hover:border-[#38bdf8]/60 shadow-[0_10px_28px_-10px_rgba(30,63,216,0.45)]',
            ].join(' ')}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {/* Subtle ambient sky-blue shimmer dot */}
            <span
              aria-hidden="true"
              className={[
                'size-1.5 rounded-full transition-all duration-300',
                menuOpen
                  ? 'bg-[#38bdf8] shadow-[0_0_10px_#38bdf8] scale-110'
                  : 'bg-[#38bdf8]/80 animate-pulse',
              ].join(' ')}
            />

            <span className="relative inline-grid h-4 overflow-hidden leading-4">
              <span
                className={[
                  'transition-transform duration-300 ease-[cubic-bezier(0.65,0.01,0.05,0.99)]',
                  menuOpen ? '-translate-y-full' : 'translate-y-0',
                ].join(' ')}
              >
                Menu
              </span>
              <span
                className={[
                  'transition-transform duration-300 ease-[cubic-bezier(0.65,0.01,0.05,0.99)] text-[#7dd3fc]',
                  menuOpen ? '-translate-y-full' : 'translate-y-0',
                ].join(' ')}
              >
                Close
              </span>
            </span>

            {/* Signature Orbital + 4-Point Star (✦) + Morphing Bars Icon */}
            <span
              className={[
                'relative flex size-8 items-center justify-center rounded-full border transition-all duration-500 ease-[cubic-bezier(0.65,0.01,0.05,0.99)]',
                menuOpen
                  ? 'border-[#38bdf8]/70 bg-gradient-to-br from-[#1e3fd8] to-[#38bdf8] text-[#050811] shadow-[0_0_18px_rgba(56,189,248,0.65)]'
                  : 'border-[#38bdf8]/25 bg-gradient-to-br from-[#1e3fd8]/35 via-[#0b1530] to-[#38bdf8]/20 text-[#f6f8ff] group-hover:border-[#38bdf8]/60',
              ].join(' ')}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                className="size-4.5 overflow-visible"
                aria-hidden="true"
              >
                {/* Rotating dashed orbital ring */}
                <motion.circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke={menuOpen ? '#ffffff' : '#38bdf8'}
                  strokeWidth="1.15"
                  strokeDasharray={menuOpen ? '63 0' : '18 8 6 8'}
                  strokeLinecap="round"
                  animate={{
                    rotate: menuOpen ? 180 : 360,
                    opacity: menuOpen ? 0.45 : 0.75,
                  }}
                  transition={
                    menuOpen
                      ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
                      : { rotate: { duration: 10, repeat: Infinity, ease: 'linear' } }
                  }
                  style={{ originX: '12px', originY: '12px' }}
                />

                {/* Top kinetic bar -> rotates 45deg to form X */}
                <motion.line
                  x1="6.5"
                  y1="9"
                  x2="17.5"
                  y2="9"
                  stroke="currentColor"
                  strokeWidth="1.85"
                  strokeLinecap="round"
                  animate={
                    menuOpen
                      ? { y: 3, rotate: 45, x1: 7, x2: 17 }
                      : { y: 0, rotate: 0, x1: 6.5, x2: 17.5 }
                  }
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  style={{ originX: '12px', originY: '9px' }}
                />

                {/* Bottom asymmetric bar -> expands & rotates -45deg to form X */}
                <motion.line
                  x1="9.5"
                  y1="15"
                  x2="17.5"
                  y2="15"
                  stroke={menuOpen ? 'currentColor' : '#7dd3fc'}
                  strokeWidth="1.85"
                  strokeLinecap="round"
                  animate={
                    menuOpen
                      ? { y: -3, rotate: -45, x1: 7, x2: 17 }
                      : { y: 0, rotate: 0, x1: 9.5, x2: 17.5 }
                  }
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  style={{ originX: '12px', originY: '15px' }}
                />

                {/* Signature AMR 4-Point Star (✦) */}
                <motion.path
                  d="M6.2 13.4 L6.7 14.7 L8 15.2 L6.7 15.7 L6.2 17 L5.7 15.7 L4.4 15.2 L5.7 14.7 Z"
                  fill={menuOpen ? '#ffffff' : '#38bdf8'}
                  animate={
                    menuOpen
                      ? { scale: 0, opacity: 0, rotate: 90 }
                      : { scale: [1, 1.25, 1], opacity: [0.85, 1, 0.85], rotate: [0, 45, 0] }
                  }
                  transition={
                    menuOpen
                      ? { duration: 0.2 }
                      : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
                  }
                  style={{ originX: '6.2px', originY: '15.2px' }}
                />
              </svg>
            </span>
          </button>
        </div>
      </div>

      {/* Sterling Gate Kinetic Full-Height Mobile Drawer (GSAP) */}
      <SterlingGateKineticMenu
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        links={NAV_LINKS}
        activePath={path}
      />
    </motion.header>
  );
}
