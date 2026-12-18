'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, ChevronDown, Copy, Mail, Waves } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../components/ui/SocialIcons';
import { person } from '../data/site';
import { VoxelArc } from '../components/VoxelArc';

const INTEREST_OPTIONS = [
  'Full-Stack SaaS',
  '3D & Three.js',
  'Backend & APIs',
  'CRM / Dashboard',
  'AI Integration',
  'Arabic RTL & Motion',
];

const SCOPE_OPTIONS = [
  'End-to-End MVP / SaaS',
  'Interactive 3D / Frontend',
  'Backend API & Database',
  'Embedded Team Engineering',
];

export function Contact() {
  const [copied, setCopied] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Full-Stack SaaS']);
  const [interestsOpen, setInterestsOpen] = useState(false);
  const interestsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!interestsOpen) return undefined;
    const handleOutside = (e: MouseEvent) => {
      if (interestsRef.current && !interestsRef.current.contains(e.target as Node)) {
        setInterestsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [interestsOpen]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [focusedIdentity, setFocusedIdentity] = useState<'name' | 'email' | null>(null);
  const [company, setCompany] = useState('');
  const [scope, setScope] = useState('');
  const [details, setDetails] = useState('');
  const [sent, setSent] = useState(false);

  const toggleInterest = (label: string) => {
    setSelectedInterests((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label],
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${person.email}`;
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Project Inquiry from ${name || 'Portfolio Visitor'}${company ? ` (${company})` : ''}`,
    );
    const bodyLines = [
      `Name: ${name}`,
      `Email: ${email}`,
      company ? `Company / Team: ${company}` : null,
      scope ? `Scope: ${scope}` : null,
      selectedInterests.length ? `Interested in: ${selectedInterests.join(', ')}` : null,
      '',
      'Project details:',
      details,
    ].filter((line): line is string => line !== null);

    const body = encodeURIComponent(bodyLines.join('\n'));
    window.location.href = `mailto:${person.email}?subject=${subject}&body=${body}`;
    setSent(true);
    window.setTimeout(() => setSent(false), 4000);
  };

  return (
    <section
      id="contact"
      className="relative z-[80] -mt-10 rounded-t-[2.25rem] sm:rounded-t-[3.25rem] overflow-hidden bg-[#050811] sm:bg-gradient-to-b sm:from-[#0b1f66] sm:via-[#071336] sm:to-[#050811] pt-12 pb-[215px] sm:pt-28 sm:pb-40 text-white shadow-[0_-24px_60px_rgba(5,8,17,0.45)]"
    >
      {/* Full-bleed on desktop; wide properly-proportioned ocean horizon at the bottom on mobile */}
      <div className="pointer-events-auto absolute inset-x-0 bottom-0 h-[310px] sm:inset-0 sm:h-full z-0 opacity-100">
        <VoxelArc speed={0.85} mouseInteraction />
      </div>

      {/* Subtle top royal-sky radial wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_85%_55%_at_25%_16%,rgba(56,189,248,0.22)_0%,transparent_65%)]"
      />

      <div className="pointer-events-none relative z-10 mx-auto grid w-[min(1360px,93%)] items-start gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Left Editorial Pitch (compact mobile spacing) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-5 sm:gap-8 lg:col-span-5 lg:pt-6"
        >
          <div>
            <div className="mb-3 sm:mb-5 inline-flex items-center gap-2">
              <span className="size-2 rounded-full bg-[#38bdf8] shadow-[0_0_12px_#38bdf8]" />
              <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#bae6fd]">
                Have a Project in Mind?
              </span>
            </div>

            <h2 className="font-display text-[clamp(2rem,5.4vw,4.65rem)] font-medium leading-[1.04] tracking-[-0.036em] text-[#f6f8ff] drop-shadow-[0_10px_30px_rgba(5,8,17,0.6)]">
              Let&apos;s build what matters
              <span className="hidden sm:inline">
                <br />
              </span>{' '}
              to you<span className="text-[#38bdf8]">.</span>
            </h2>

            <p className="mt-3 sm:mt-6 max-w-md text-sm sm:text-base leading-relaxed text-[#d7e6fb]/90 drop-shadow-[0_4px_18px_rgba(5,8,17,0.7)]">
              From schema design to 3D motion and deployment — let&apos;s turn your next idea into
              working software.
            </p>
          </div>

          {/* Direct Email + Social Icon Buttons */}
          <div className="pointer-events-auto flex flex-col gap-3 sm:gap-4 pt-1">
            <span className="block font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#9fb2ce]">
              Write directly
            </span>
            <div className="flex items-center gap-2.5">
              <a
                href={`mailto:${person.email}`}
                aria-label={`Email ${person.email}`}
                title={person.email}
                className="flex size-10 sm:size-11 items-center justify-center rounded-full border border-white/20 bg-[#050811]/55 text-[#e6eefc] backdrop-blur-md transition-all hover:scale-105 hover:border-[#38bdf8] hover:text-white"
              >
                <Mail className="size-4 sm:size-[18px]" />
              </a>

              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy email address"
                title={copied ? 'Copied!' : 'Copy email'}
                className="flex size-10 sm:size-11 items-center justify-center rounded-full border border-white/20 bg-[#050811]/55 text-[#e6eefc] backdrop-blur-md transition-all hover:scale-105 hover:border-[#38bdf8] hover:text-white cursor-pointer"
              >
                {copied ? (
                  <Check className="size-4 sm:size-[18px] text-[#38bdf8]" />
                ) : (
                  <Copy className="size-4 sm:size-[18px]" />
                )}
              </button>

              <a
                href={person.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub (AmrSamy227)"
                title="GitHub · AmrSamy227"
                className="flex size-10 sm:size-11 items-center justify-center rounded-full border border-white/20 bg-[#050811]/55 text-[#e6eefc] backdrop-blur-md transition-all hover:scale-105 hover:border-[#38bdf8] hover:text-white"
              >
                <GithubIcon className="size-4 sm:size-[18px]" />
              </a>

              <a
                href={person.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                className="flex size-10 sm:size-11 items-center justify-center rounded-full border border-white/20 bg-[#050811]/55 text-[#e6eefc] backdrop-blur-md transition-all hover:scale-105 hover:border-[#38bdf8] hover:text-white"
              >
                <LinkedinIcon className="size-4 sm:size-[18px]" />
              </a>
            </div>

            <p className="hidden sm:inline-flex items-center gap-2 font-mono text-[11px] text-[#9fb2ce]/85">
              <Waves className="size-3.5 text-[#38bdf8]" />
              Hover or click the ocean horizon below to trigger live waves
            </p>
          </div>
        </motion.div>

        {/* Right Compact Mobile-Friendly Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto lg:col-span-7"
        >
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl sm:rounded-[2rem] bg-[#ffffff]/96 sm:bg-[#ffffff] p-5 sm:p-10 text-[#070b14] backdrop-blur-md shadow-[0_28px_72px_-18px_rgba(5,8,17,0.75)]"
          >
            <h3 className="font-display text-xl sm:text-3xl font-medium tracking-[-0.025em] text-[#070b14]">
              Tell me about your project
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#64748b]">
              A few details are enough — I&apos;ll reply promptly.
            </p>

            {/* Row 1: Name & Email side-by-side with smooth horizontal expand on focus */}
            <div className="mt-4 sm:mt-7 flex gap-2.5 sm:gap-4">
              <div
                className={[
                  'flex min-w-0 flex-col gap-1 transition-[flex-grow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  focusedIdentity === 'name'
                    ? 'flex-[2.2] sm:flex-[1.5]'
                    : focusedIdentity === 'email'
                      ? 'flex-[1] sm:flex-[1]'
                      : 'flex-1',
                ].join(' ')}
              >
                <label
                  htmlFor="contact-name"
                  className="truncate text-[11px] sm:text-xs font-medium text-[#475569]"
                >
                  Your name <span className="text-[#1e3fd8]">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onFocus={() => setFocusedIdentity('name')}
                  onBlur={() => setFocusedIdentity((prev) => (prev === 'name' ? null : prev))}
                  placeholder="Alex Morgan"
                  className="h-10 sm:h-11 w-full min-w-0 rounded-xl border border-[#dbe2ee] bg-[#f8fafc] px-3 sm:px-3.5 text-sm text-[#070b14] placeholder:text-[#94a3b8] transition-colors focus:border-[#1e3fd8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1e3fd8]/15"
                />
              </div>

              <div
                className={[
                  'flex min-w-0 flex-col gap-1 transition-[flex-grow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  focusedIdentity === 'email'
                    ? 'flex-[2.2] sm:flex-[1.5]'
                    : focusedIdentity === 'name'
                      ? 'flex-[1] sm:flex-[1]'
                      : 'flex-1',
                ].join(' ')}
              >
                <label
                  htmlFor="contact-email"
                  className="truncate text-[11px] sm:text-xs font-medium text-[#475569]"
                >
                  Email <span className="text-[#1e3fd8]">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocusedIdentity('email')}
                  onBlur={() => setFocusedIdentity((prev) => (prev === 'email' ? null : prev))}
                  placeholder="alex@company.com"
                  className="h-10 sm:h-11 w-full min-w-0 rounded-xl border border-[#dbe2ee] bg-[#f8fafc] px-3 sm:px-3.5 text-sm text-[#070b14] placeholder:text-[#94a3b8] transition-colors focus:border-[#1e3fd8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1e3fd8]/15"
                />
              </div>
            </div>

            {/* Row 2: Interest Dropdown on mobile (saves vertical space), Pills on desktop */}
            <div className="mt-3.5 sm:mt-5 flex flex-col gap-1.5">
              <span className="text-[11px] sm:text-xs font-medium text-[#475569]">I&apos;m interested in</span>

              {/* Mobile multi-select dropdown */}
              <div ref={interestsRef} className="relative sm:hidden">
                <button
                  type="button"
                  onClick={() => setInterestsOpen((prev) => !prev)}
                  aria-expanded={interestsOpen}
                  className="flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-[#dbe2ee] bg-[#f8fafc] px-3.5 text-left text-sm text-[#070b14] transition-colors focus:border-[#1e3fd8] focus:bg-white focus:outline-none cursor-pointer"
                >
                  <span className="truncate">
                    {selectedInterests.length > 0
                      ? selectedInterests.join(', ')
                      : 'Select services'}
                  </span>
                  <ChevronDown
                    className={`size-4 shrink-0 text-[#64748b] transition-transform duration-200 ${
                      interestsOpen ? 'rotate-180 text-[#1e3fd8]' : ''
                    }`}
                  />
                </button>

                {interestsOpen && (
                  <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 rounded-xl border border-[#dbe2ee] bg-white p-1.5 shadow-[0_16px_40px_-12px_rgba(7,11,20,0.22)]">
                    {INTEREST_OPTIONS.map((opt) => {
                      const active = selectedInterests.includes(opt);
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => toggleInterest(opt)}
                          className={[
                            'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer',
                            active
                              ? 'bg-[#eff6ff] text-[#1e3fd8]'
                              : 'text-[#334155] hover:bg-[#f8fafc]',
                          ].join(' ')}
                        >
                          <span>{opt}</span>
                          <span
                            className={[
                              'flex size-4 items-center justify-center rounded border transition-colors',
                              active
                                ? 'border-[#1e3fd8] bg-[#1e3fd8] text-white'
                                : 'border-[#cbd5e1] bg-white',
                            ].join(' ')}
                          >
                            {active && <Check className="size-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Desktop toggle pills */}
              <div className="hidden sm:flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((opt) => {
                  const active = selectedInterests.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleInterest(opt)}
                      className={[
                        'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer',
                        active
                          ? 'border-[#1e3fd8] bg-[#1e3fd8] text-white shadow-sm'
                          : 'border-[#dbe2ee] bg-white text-[#334155] hover:border-[#38bdf8] hover:text-[#070b14]',
                      ].join(' ')}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 3: Company & Scope */}
            <div className="mt-3.5 sm:mt-5 grid gap-3 sm:gap-4 grid-cols-2">
              <div className="flex flex-col gap-1">
                <label htmlFor="contact-company" className="text-[11px] sm:text-xs font-medium text-[#475569]">
                  Company
                </label>
                <input
                  id="contact-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Optional"
                  className="h-10 sm:h-11 rounded-xl border border-[#dbe2ee] bg-[#f8fafc] px-3 text-sm text-[#070b14] placeholder:text-[#94a3b8] transition-colors focus:border-[#1e3fd8] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="contact-scope" className="text-[11px] sm:text-xs font-medium text-[#475569]">
                  Scope
                </label>
                <select
                  id="contact-scope"
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  className="h-10 sm:h-11 rounded-xl border border-[#dbe2ee] bg-[#f8fafc] px-2.5 sm:px-3.5 text-xs sm:text-sm text-[#070b14] transition-colors focus:border-[#1e3fd8] focus:bg-white focus:outline-none"
                >
                  <option value="">Select model</option>
                  {SCOPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 4: Project Details */}
            <div className="mt-3.5 sm:mt-5 flex flex-col gap-1">
              <label htmlFor="contact-details" className="text-[11px] sm:text-xs font-medium text-[#475569]">
                Project details <span className="text-[#1e3fd8]">*</span>
              </label>
              <textarea
                id="contact-details"
                required
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Tell me about the product, timeline, or goal..."
                className="rounded-xl border border-[#dbe2ee] bg-[#f8fafc] p-3 sm:p-4 text-sm text-[#070b14] placeholder:text-[#94a3b8] transition-colors focus:border-[#1e3fd8] focus:bg-white focus:outline-none resize-y"
              />
            </div>

            {/* Submit Row */}
            <div className="mt-5 sm:mt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="submit"
                className="group inline-flex w-full sm:w-auto items-center justify-between sm:justify-start gap-3.5 rounded-full bg-[#070b14] py-1.5 pl-6 pr-1.5 text-sm font-medium text-white transition-transform duration-200 hover:scale-[1.02] cursor-pointer shadow-lg"
              >
                <span>{sent ? 'Opening email client...' : 'Send message'}</span>
                <span className="flex size-9 items-center justify-center rounded-full bg-[#38bdf8] text-[#050811] transition-transform duration-200 group-hover:translate-x-0.5">
                  {sent ? <Check className="size-4" /> : <ArrowRight className="size-4" />}
                </span>
              </button>

              <span className="text-center sm:text-left text-[11px] sm:text-xs text-[#64748b]">
                Direct inbox · <span className="font-medium text-[#070b14]">{person.location}</span>
              </span>
            </div>
          </form>
        </motion.div>
      </div>

      {/* Subtle mobile cue floating right above the visible VoxelArc ocean horizon */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[165px] z-10 flex items-center justify-center gap-2 font-mono text-[10px] text-[#a5d8ff]/85 sm:hidden">
        <Waves className="size-3.5 text-[#38bdf8]" />
        <span>Tap the waves below to ripple</span>
      </div>
    </section>
  );
}
