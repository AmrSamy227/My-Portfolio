import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import GradientASCII from '../components/GradientASCII';
import { person } from '../data/site';

const HERO_ACCENT_PHRASES = [
  'SaaS platforms',
  '3D web worlds',
  'REST backends',
  'AI products',
];

const BOTTOM_STATS = [
  { number: '06', suffix: '+', label: 'Projects shipped' },
  { number: '2', suffix: '×', label: 'NASA Space Apps' },
  { number: '3', suffix: '', label: 'Core layers (DB → 3D)' },
];

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  // Exact `section scroll.mp4` (00:00–00:04): Hero drifts slowly downward & dims softly as white sheet slides over it
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const innerScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);
  const innerY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const veilOpacity = useTransform(scrollYProgress, [0, 1], [0, 0.55]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % HERO_ACCENT_PHRASES.length);
    }, 2900);
    return () => window.clearInterval(id);
  }, []);

  const handleEmailClick = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${person.email}`;
    }
  };

  return (
    <section
      ref={heroRef}
      id="top"
      className="relative z-0 flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#050811] pt-24 pb-20 sm:pb-24"
    >
      {/* Subtle dark veil that deepens as the heavy white sheet climbs over the Hero */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: veilOpacity }}
        className="pointer-events-none absolute inset-0 z-[2] bg-[#02040a]"
      />
      {/* User's Exact GradientASCII WebGL2 Hero Background */}
      <div className="pointer-events-auto absolute inset-0 z-0">
        <GradientASCII
          colors={['#1e3fd8', '#f6f8ff', '#a5d8ff', '#38bdf8']}
          shape="horizon"
          characters=" =+xX0S8#@"
          cellSize={18}
          density={0.8}
          glyphOpacity={0.85}
          glow={0.2}
          depthOfField={0}
          flicker={0.2}
          softness={0.5}
          scale={1}
          flow={0.5}
          speed={1}
          gradientOpacity={0.9}
          grain={0.08}
          variation={0}
          mouseInteraction
          scrambleRadius={0.1}
          clickEffect="wave"
          intro
          lightMode={false}
        />
      </div>

      {/* Balanced radial & vertical scrim so centered Mint typography stays razor-sharp over the ASCII horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_65%_55%_at_50%_46%,rgba(5,8,17,0.62)_0%,rgba(5,8,17,0.22)_70%,rgba(5,8,17,0.75)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-32 bg-gradient-to-t from-[#050811] to-transparent"
      />

      {/* Spacer for fixed top navbar */}
      <div className="h-4 shrink-0" aria-hidden="true" />

      {/* Center: Exact Mint Editorial Composition */}
      <motion.div
        style={{ scale: innerScale, y: innerY }}
        className="pointer-events-none relative z-10 mx-auto flex w-[min(1120px,92%)] flex-col items-center text-center my-auto py-10 will-change-transform"
      >
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-7 inline-flex items-center gap-2.5"
        >
          <span className="size-2 rounded-full bg-[#38bdf8] shadow-[0_0_12px_#38bdf8]" />
          <span className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#d0dff5]">
            Database, Backend and 3D Motion in One Builder
          </span>
        </motion.div>

        {/* Two-line Display Headline: "Engineered [SaaS platforms] / by design." */}
        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-[clamp(2.65rem,6.4vw,5.65rem)] font-medium leading-[1.05] tracking-[-0.038em] text-[#f6f8ff] drop-shadow-[0_10px_35px_rgba(5,8,17,0.75)]"
        >
          <span className="inline-flex flex-wrap items-baseline justify-center gap-x-[0.26em]">
            <span>Building</span>
            <span className="relative inline-grid overflow-hidden align-bottom text-left">
              <AnimatePresence mode="wait">
                <motion.span
                  key={HERO_ACCENT_PHRASES[phraseIndex]}
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  exit={{ y: '-100%', opacity: 0 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-gradient-to-r from-[#38bdf8] via-[#7dd3fc] to-[#a5d8ff] bg-clip-text text-transparent pb-1"
                >
                  {HERO_ACCENT_PHRASES[phraseIndex]}
                </motion.span>
              </AnimatePresence>
            </span>
          </span>
          <span className="block">
            by design<span className="text-[#38bdf8]">.</span>
          </span>
        </motion.h1>

        {/* Centered 2-line Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="mt-7 max-w-[630px] text-base sm:text-[1.125rem] leading-[1.6] text-[#d5e3f7]/90 drop-shadow-[0_4px_20px_rgba(5,8,17,0.85)]"
        >
          I help startups and agencies bring products to life, engineer multi-tenant SaaS
          backends, and craft interactive 3D web experiences that move fast.
        </motion.p>

        {/* Centered Dual Pill CTAs with inner circular arrow badges */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto mt-9 flex flex-wrap items-center justify-center gap-3.5"
        >
          <a
            href="#contact"
            className="group inline-flex items-center gap-3.5 rounded-full bg-[#f6f8ff] py-1.5 pl-6 pr-1.5 text-sm font-medium text-[#050811] transition-transform duration-200 hover:scale-[1.02] shadow-[0_14px_38px_-10px_rgba(56,189,248,0.55)]"
          >
            <span>Let&apos;s get started</span>
            <span className="flex size-9 items-center justify-center rounded-full bg-[#38bdf8] text-[#050811] transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight className="size-4" />
            </span>
          </a>

          <a
            href="#projects"
            className="group inline-flex items-center gap-3.5 rounded-full border border-white/20 bg-[#050811]/60 py-1.5 pl-6 pr-1.5 text-sm font-medium text-[#f6f8ff] backdrop-blur-md transition-all duration-200 hover:border-[#38bdf8]/60 hover:bg-[#0b1326]/80"
          >
            <span>See my work</span>
            <span className="flex size-9 items-center justify-center rounded-full bg-[#f6f8ff] text-[#050811] transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight className="size-4" />
            </span>
          </a>
        </motion.div>
      </motion.div>

      {/* Bottom 3-Zone Bar: Left Stats · Center Scroll Line · Right Email Pill */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-auto relative z-10 mx-auto grid w-[min(1360px,93%)] grid-cols-1 items-end gap-6 md:grid-cols-3"
      >
        {/* Left: Minimal Borderless Stats */}
        <div className="flex items-center justify-center gap-8 sm:gap-11 md:justify-start">
          {BOTTOM_STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-0.5">
              <span className="font-display text-2xl sm:text-[1.95rem] font-medium leading-none tracking-tight text-[#f6f8ff]">
                {stat.number}
                {stat.suffix && <span className="text-[#38bdf8]">{stat.suffix}</span>}
              </span>
              <span className="text-xs text-[#9fb2ce] whitespace-nowrap">{stat.label}</span>
            </div>
          ))}
        </div>

        {/* Center: Scroll Indicator + Animated Vertical Line */}
        <div className="hidden md:flex flex-col items-center gap-2.5 justify-self-center">
          <span className="text-xs tracking-wide text-[#9fb2ce]">Scroll</span>
          <div className="relative h-10 w-px overflow-hidden bg-white/15">
            <motion.span
              animate={{ y: ['-100%', '200%'] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-transparent via-[#38bdf8] to-transparent"
            />
          </div>
        </div>

        {/* Right: Glass Email Pill */}
        <div className="flex justify-center md:justify-end">
          <button
            type="button"
            onClick={handleEmailClick}
            className="group inline-flex items-center gap-3 rounded-full border border-white/15 bg-[#050811]/60 px-5 py-2.5 text-xs sm:text-sm text-[#e6eefc] backdrop-blur-md transition-colors hover:border-[#38bdf8]/55 hover:text-[#f6f8ff] cursor-pointer"
            aria-label="Copy email address"
          >
            <span>{copied ? 'Copied to clipboard!' : person.email}</span>
            {copied ? (
              <Check className="size-4 text-[#38bdf8]" />
            ) : (
              <ArrowRight className="size-4 text-[#9fb2ce] transition-transform group-hover:translate-x-0.5 group-hover:text-[#38bdf8]" />
            )}
          </button>
        </div>
      </motion.div>
    </section>
  );
}
