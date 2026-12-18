'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, GitBranch, GitCommit, Sparkles } from 'lucide-react';
import { Link } from '../lib/router';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface JourneyMilestone {
  id: string;
  year: string;
  period: string;
  branch: string;
  hash: string;
  tag: string;
  title: string;
  org: string;
  location: string;
  summary: string;
  stat: { value: string; label: string };
  highlights: string[];
  stack: string[];
  image?: string;
  href?: string;
  hrefLabel?: string;
  accent: string;
}

const MILESTONES: JourneyMilestone[] = [
  {
    id: 'hst-ai',
    year: '2021',
    period: '2021 — 2024',
    branch: 'main',
    hash: 'a1c4f02',
    tag: 'Education',
    title: 'Artificial Intelligence Foundation',
    org: 'HST School for Applied Technology',
    location: 'Cairo, Egypt',
    summary:
      'Started with applied computer science and AI fundamentals — building the analytical mindset that shapes every database schema and product workflow today.',
    stat: { value: '3 yrs', label: 'AI Speciality' },
    highlights: [
      'Core programming in Python, C/C++, and algorithmic problem solving',
      'Early hands-on experiments in data, networking & cybersecurity',
    ],
    stack: ['Python', 'C/C++', 'SQL', 'AI Basics'],
    accent: '#38bdf8',
  },
  {
    id: 'otu-it',
    year: '2024',
    period: '2024 — Present',
    branch: 'main',
    hash: 'b82d19e',
    tag: 'University',
    title: 'B.Sc. Information Technology',
    org: 'October Technological University',
    location: 'Cairo, Egypt',
    summary:
      'Pursuing an IT degree while shipping real-world full-stack applications in parallel — turning theory straight into production systems.',
    stat: { value: '3rd yr', label: 'IT Department' },
    highlights: [
      'Balanced university coursework with freelance & product engineering',
      'Deepened software architecture, relational DBs & web engineering',
    ],
    stack: ['Data Structures', 'DBMS', 'REST APIs', 'CS50x'],
    accent: '#60a5fa',
  },
  {
    id: 'tag-sis',
    year: '2025',
    period: 'Feb — Apr 2025',
    branch: 'exp/tag-sis',
    hash: 'c39e7a1',
    tag: 'Training',
    title: 'Frontend Development Trainee',
    org: 'TAG SIS Company',
    location: 'Egypt · Summer Training',
    summary:
      'Structured frontend engineering training focused on clean semantic markup, responsive grid systems, and accessible user interfaces.',
    stat: { value: '10+', label: 'Responsive pages' },
    highlights: [
      'Built 10+ responsive web pages with layout & accessibility discipline',
      'Practiced translating Figma mockups into crisp cross-browser UI',
    ],
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap'],
    accent: '#38bdf8',
  },
  {
    id: 'orbscope',
    year: '2025',
    period: 'Jul — Aug 2025',
    branch: 'exp/orbscope',
    hash: 'd51b0c4',
    tag: 'Mobile',
    title: 'Mobile App Development Trainee',
    org: 'OrbScope Academy',
    location: 'Cairo · On-site',
    summary:
      'Expanded beyond the browser into cross-platform mobile interfaces with Flutter & Dart — learning real-time state and client-API architecture.',
    stat: { value: 'Flutter', label: 'Cross-platform UI' },
    highlights: [
      'Built interactive mobile screens with real-time data handling',
      'Connected frontend mobile views to backend REST endpoints',
    ],
    stack: ['Flutter', 'Dart', 'REST', 'Mobile UX'],
    accent: '#818cf8',
  },
  {
    id: 'iti-fullstack',
    year: '2025',
    period: 'Aug — Sep 2025',
    branch: 'exp/iti',
    hash: 'e74a912',
    tag: 'Full-Stack',
    title: 'Full-Stack Development Trainee',
    org: 'Information Technology Institute (ITI)',
    location: 'Cairo · Remote',
    summary:
      'Intensive backend & full-stack sprint covering Django, Flask, PostgreSQL, authentication, and real-time booking logic.',
    stat: { value: '~60%', label: 'Less manual work' },
    highlights: [
      'Shipped a PlayStation lounge booking system with auth & scheduling',
      'Improved reservation efficiency and cut manual workload by ~60%',
    ],
    stack: ['Django', 'Flask', 'PostgreSQL', 'REST APIs'],
    image: '/projects/gametech.jpg',
    accent: '#2563eb',
  },
  {
    id: 'nasa-2025',
    year: '2025',
    period: 'Oct 2025',
    branch: 'feat/nasa-25',
    hash: 'f09c3b8',
    tag: 'NASA Space Apps',
    title: 'ExoNeural — AI Exoplanet Detection',
    org: 'NASA Space Apps Cairo 2025',
    location: 'Cairo · Global Challenge',
    summary:
      'Built and deployed a full ML inference pipeline using NASA Kepler data, connecting a Flask backend to an interactive React frontend.',
    stat: { value: 'Award', label: 'Galactic Solver' },
    highlights: [
      "Awarded NASA Space Apps 'Galactic Problem Solver' certificate",
      'Trained ML models on thousands of NASA Kepler light-curve samples',
    ],
    stack: ['React.js', 'Flask', 'Python', 'ML Pipeline'],
    image: '/projects/exoneural.jpg',
    href: '/work/exoneural',
    hrefLabel: 'View case study',
    accent: '#38bdf8',
  },
  {
    id: 'products-2026',
    year: '2026',
    period: '2025 — 2026',
    branch: 'feat/products',
    hash: '18f6d2e',
    tag: 'SaaS & 3D',
    title: 'FINDORA, CareOs, CinemaVerse & HANDOFF',
    org: 'Independent Product Engineering',
    location: 'Cairo · Worldwide',
    summary:
      'Transitioned from training builds into full multi-tenant SaaS products, bilingual AI healthcare interfaces, and 3D WebGL commercial experiences.',
    stat: { value: '4+', label: 'Flagship builds' },
    highlights: [
      'FINDORA: 21-page multi-tenant PHP/MySQL real-estate CRM with RBAC',
      'CareOs: Bilingual AR/EN AI healthcare frontend with Framer Motion',
      'CinemaVerse & HANDOFF: 3D seat viewer & freelancer approval SaaS',
    ],
    stack: ['Next.js', 'TypeScript', 'Django', 'Three.js', 'PHP 8'],
    image: '/projects/findora.jpg',
    href: '/work',
    hrefLabel: 'Explore all work',
    accent: '#3b82f6',
  },
  {
    id: 'nasa-2026',
    year: '2026',
    period: '2026',
    branch: 'feat/nasa-26',
    hash: '29e0a7f',
    tag: 'NASA Space Apps',
    title: 'Galactic Museum — 3D Space Experience',
    org: 'NASA Space Apps 2026',
    location: 'Global · Lead Developer',
    summary:
      "Lead developer for the 'Abandoned but not Forgotten' challenge — crafting interactive Three.js experiences for the Mars Rover & Ingenuity.",
    stat: { value: '3D Web', label: 'Lead Developer' },
    highlights: [
      'Owned core Three.js scene, camera choreography & interactive storytelling',
      'Collaborated with team on GitHub workflow and production deployment',
    ],
    stack: ['Three.js', 'React', 'WebGL', 'GSAP'],
    image: '/projects/careos.jpg',
    href: '/work',
    hrefLabel: 'See 3D builds',
    accent: '#7dd3fc',
  },
];

export function JourneyShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const active = MILESTONES[activeIndex] ?? MILESTONES[0];

  const jumpToMilestone = (index: number) => {
    setActiveIndex(index);
    const el = cardRefs.current[index];
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (!sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      // Smooth continuous scroll-driven vertical spine progress
      if (progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            transformOrigin: 'top center',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 55%',
              end: 'bottom 70%',
              scrub: 0.45,
            },
          },
        );
      }

      // Per-card entrance animation + active chapter tracking
      cardRefs.current.forEach((card, idx) => {
        if (!card) return;

        gsap.fromTo(
          card,
          { opacity: 0.35, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 82%',
              end: 'top 45%',
              toggleActions: 'play none none reverse',
            },
          },
        );

        ScrollTrigger.create({
          trigger: card,
          start: 'top 52%',
          end: 'bottom 48%',
          onEnter: () => setActiveIndex(idx),
          onEnterBack: () => setActiveIndex(idx),
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const progressPct = ((activeIndex + 1) / MILESTONES.length) * 100;

  return (
    <section
      ref={sectionRef}
      id="journey"
      className="relative z-[15] -mt-8 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] bg-[#04070f] pt-16 pb-24 sm:pt-24 sm:pb-32 text-[#f6f8ff] overflow-x-clip"
    >
      {/* Subtle top-left blue aurora wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_40%_at_15%_12%,rgba(30,63,216,0.22)_0%,transparent_70%)]"
      />

      <div className="relative z-10 mx-auto w-[min(1360px,93%)]">
        {/* Header Row */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[#38bdf8]">
              <GitBranch className="size-3.5" />
              git log --graph --journey
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-white">
              From AI school to production SaaS<span className="text-[#38bdf8]">.</span>
            </h2>
          </div>

          <p className="max-w-md text-xs sm:text-sm leading-relaxed text-[#9fb2ce]">
            Every step merged onto <code className="text-[#7dd3fc]">main</code> — click any branch
            node to jump straight to that chapter.
          </p>
        </div>

        {/* Interactive Git Branch Rail (Horizontal Scroller on Mobile + Clean Rail on Desktop) */}
        <div className="sticky top-[72px] sm:top-[84px] z-30 -mx-1 mt-8 rounded-2xl border border-white/10 bg-[#070d1d]/85 px-2.5 py-2.5 backdrop-blur-xl shadow-[0_12px_36px_rgba(4,7,15,0.55)]">
          <div className="relative flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {MILESTONES.map((m, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => jumpToMilestone(idx)}
                  className={[
                    'group relative flex shrink-0 items-center gap-2 rounded-xl px-3 py-1.5 font-mono text-[11px] transition-all duration-200 cursor-pointer',
                    isActive
                      ? 'bg-[#1e3fd8] text-white shadow-[0_0_20px_rgba(56,189,248,0.35)]'
                      : 'text-[#9fb2ce] hover:bg-white/[0.06] hover:text-white',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'size-2 rounded-full transition-transform duration-200',
                      isActive ? 'bg-[#7dd3fc] scale-125' : 'bg-[#334155] group-hover:bg-[#38bdf8]',
                    ].join(' ')}
                  />
                  <span>{m.year}</span>
                  <span className="hidden md:inline text-[10px] opacity-75">· {m.branch}</span>
                </button>
              );
            })}
          </div>

          {/* Slim glowing horizontal progress bar */}
          <div className="mt-2 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#1e3fd8] via-[#38bdf8] to-[#bae6fd] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Sticky Storytelling Grid */}
        <div className="mt-10 sm:mt-14 grid gap-10 lg:grid-cols-12 items-start">
          {/* Left Sticky Year Counter & Telemetry (Desktop) */}
          <div className="hidden lg:flex lg:col-span-4 lg:sticky lg:top-[184px] flex-col gap-6">
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#080f20]/90 p-7 shadow-2xl">
              <div className="flex items-center justify-between font-mono text-[11px] text-[#7c8da9]">
                <span className="inline-flex items-center gap-1.5 text-[#38bdf8]">
                  <GitCommit className="size-3.5" />
                  {active.hash}
                </span>
                <span>{String(activeIndex + 1).padStart(2, '0')} / {String(MILESTONES.length).padStart(2, '0')}</span>
              </div>

              <div className="mt-5 font-display text-[5.4rem] font-semibold leading-none tracking-[-0.045em] text-transparent bg-clip-text bg-gradient-to-b from-white via-[#cfe6ff] to-[#1e3fd8] tabular-nums transition-all duration-300">
                {active.year}
              </div>

              <p className="mt-3 font-mono text-xs uppercase tracking-[0.16em] text-[#7dd3fc]">
                {active.branch}
              </p>

              <h3 className="mt-2 font-display text-xl font-medium text-white leading-snug">
                {active.title}
              </h3>

              <p className="mt-1.5 text-sm text-[#9fb2ce]">{active.org}</p>

              {/* Active Highlight Stat */}
              <div className="mt-6 flex items-baseline gap-3 rounded-2xl border border-[#38bdf8]/20 bg-[#1e3fd8]/10 px-4 py-3">
                <span className="font-display text-2xl font-semibold text-[#7dd3fc]">
                  {active.stat.value}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#cbd5e1]">
                  {active.stat.label}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 px-2 font-mono text-[11px] text-[#64748b]">
              <Sparkles className="size-3.5 text-[#38bdf8]" />
              Scroll to trace commits · GSAP ScrollTrigger
            </div>
          </div>

          {/* Right Vertical Branch Spine + Animated Milestone Cards */}
          <div className="relative lg:col-span-8 pl-6 sm:pl-10">
            {/* Background track line */}
            <div
              aria-hidden="true"
              className="absolute left-[9px] sm:left-[15px] top-3 bottom-3 w-[2px] rounded-full bg-white/10"
            />
            {/* GSAP ScrollTrigger glowing fill line */}
            <div
              ref={progressBarRef}
              aria-hidden="true"
              className="absolute left-[9px] sm:left-[15px] top-3 bottom-3 w-[2px] rounded-full bg-gradient-to-b from-[#1e3fd8] via-[#38bdf8] to-[#bae6fd] shadow-[0_0_16px_rgba(56,189,248,0.8)]"
            />

            <div className="flex flex-col gap-6 sm:gap-8">
              {MILESTONES.map((m, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <article
                    key={m.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    className={[
                      'group relative rounded-3xl border p-5 sm:p-7 transition-all duration-300',
                      isActive
                        ? 'border-[#38bdf8]/50 bg-[#0b1328] shadow-[0_24px_60px_-20px_rgba(30,63,216,0.45)]'
                        : 'border-white/10 bg-[#070d1b] hover:border-white/25',
                    ].join(' ')}
                  >
                    {/* Commit Node Dot on the spine */}
                    <span
                      aria-hidden="true"
                      className={[
                        'absolute -left-[22px] sm:-left-[31px] top-7 flex size-4 sm:size-[18px] items-center justify-center rounded-full border-2 transition-all duration-300',
                        isActive
                          ? 'border-[#7dd3fc] bg-[#1e3fd8] shadow-[0_0_18px_rgba(56,189,248,0.9)] scale-110'
                          : 'border-[#334155] bg-[#04070f]',
                      ].join(' ')}
                    >
                      <span
                        className={[
                          'size-1.5 rounded-full',
                          isActive ? 'bg-white' : 'bg-[#64748b]',
                        ].join(' ')}
                      />
                    </span>

                    {/* Card Top Metadata Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] sm:text-[11px]">
                        <span className="rounded-full bg-[#1e3fd8]/20 px-2.5 py-0.5 text-[#7dd3fc] border border-[#38bdf8]/25">
                          {m.period}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] px-2.5 py-0.5 text-[#9fb2ce]">
                          <GitBranch className="size-3 text-[#38bdf8]" />
                          {m.branch}
                        </span>
                        <span className="hidden sm:inline text-[#475569]">{m.hash}</span>
                      </div>

                      <div className="inline-flex items-baseline gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
                        <span className="font-display text-xs sm:text-sm font-semibold text-white">
                          {m.stat.value}
                        </span>
                        <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.12em] text-[#7dd3fc]">
                          {m.stat.label}
                        </span>
                      </div>
                    </div>

                    {/* Title & Org */}
                    <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.02em] text-white">
                          {m.title}
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm text-[#7dd3fc]/90">
                          {m.org} <span className="text-[#475569]">·</span>{' '}
                          <span className="text-[#9fb2ce]">{m.location}</span>
                        </p>
                        <p className="mt-3 text-xs sm:text-sm leading-relaxed text-[#b6c6df]">
                          {m.summary}
                        </p>
                      </div>

                      {m.image && (
                        <div className="hidden sm:block w-36 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-[#050811] aspect-[16/10]">
                          <img
                            src={m.image}
                            alt={m.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      )}
                    </div>

                    {/* Highlights */}
                    <ul className="mt-4 flex flex-col gap-1.5">
                      {m.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs sm:text-[13px] text-[#cbd5e1]"
                        >
                          <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#38bdf8]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Footer: Tech Stack Pills + Optional Case Study Link */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                      <div className="flex flex-wrap gap-1.5">
                        {m.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] sm:text-[11px] text-[#cbd5e1]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {m.href && (
                        <Link
                          to={m.href}
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-[#7dd3fc] transition-colors hover:text-white"
                        >
                          {m.hrefLabel ?? 'Open'}
                          <ArrowUpRight className="size-3.5" />
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
