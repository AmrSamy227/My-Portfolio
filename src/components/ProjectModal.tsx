import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import Aurora from './Aurora';
import { GithubIcon } from './ui/SocialIcons';
import type { Project } from '../data/projects';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#03050a]/85 p-4 sm:p-6 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[#0b1120] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.9)]"
          >
            {/* Header with subtle Aurora glow */}
            <div className="relative overflow-hidden border-b border-[var(--border)] p-6 sm:p-8">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 opacity-45">
                <Aurora
                  colorStops={['#0d237a', '#1e3fd8', '#38bdf8']}
                  amplitude={0.75}
                  blend={1}
                  height={0.55}
                  speed={0.65}
                  glow={0.75}
                  scale={1}
                  brightness={0.85}
                  layers={1}
                  direction="top"
                  opacity={0.75}
                  mouseInteraction={false}
                  intro
                  lightMode={false}
                />
              </div>
              <div className="relative z-10 flex items-start justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="text-[#38bdf8]">{project.number}</span>
                  <span className="text-[var(--muted-foreground)]">/</span>
                  <span className="text-[#a5d8ff]">{project.category}</span>
                  <span className="rounded-full border border-[#38bdf8]/30 bg-[#38bdf8]/10 px-2.5 py-0.5 text-[11px] text-[#a5d8ff]">
                    {project.status}
                  </span>
                </div>
                <h3
                  id="project-modal-title"
                  className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f7ff]"
                >
                  {project.name}
                </h3>
                <p className="text-sm text-[var(--muted-foreground)]">{project.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[#111a30] text-[#f4f7ff] transition-colors hover:border-[#38bdf8]/50 hover:text-[#38bdf8]"
                aria-label="Close project details"
              >
                <X className="size-5" />
              </button>
              </div>
            </div>

            {/* Scrollable body */}
            <div className="flex flex-col gap-6 overflow-y-auto p-6 sm:p-8">
              {project.imageSrc && (
                <div className="overflow-hidden rounded-2xl border border-[var(--border)] aspect-video bg-[#070b14]">
                  <img
                    src={project.imageSrc}
                    alt={`${project.name} preview`}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              {/* Metrics strip */}
              <div className="grid grid-cols-3 gap-3">
                {project.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="flex flex-col gap-1 rounded-2xl border border-[var(--border)] bg-[#0f172a]/70 p-3.5"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--muted-foreground)]">
                      {metric.label}
                    </span>
                    <span className="font-display text-sm sm:text-base font-semibold text-[#f4f7ff]">
                      {metric.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Overview & Role */}
              <div className="flex flex-col gap-3">
                <h4 className="font-mono text-xs uppercase tracking-widest text-[#38bdf8]">Overview</h4>
                <p className="text-sm sm:text-base leading-relaxed text-[#dbe6f8]">{project.description}</p>
              </div>

              <div className="flex flex-col gap-3 rounded-2xl border border-[#38bdf8]/20 bg-[#1e3fd8]/10 p-4 sm:p-5">
                <h4 className="font-mono text-xs uppercase tracking-widest text-[#a5d8ff]">My Role</h4>
                <p className="text-sm leading-relaxed text-[#dbe6f8]">{project.role}</p>
              </div>

              {/* Key Features */}
              <div className="flex flex-col gap-3">
                <h4 className="font-mono text-xs uppercase tracking-widest text-[#38bdf8]">Key Highlights</h4>
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {project.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[#0f172a]/50 p-3 text-xs sm:text-sm text-[#cbd8ec]"
                    >
                      <CheckCircle2 className="size-4 shrink-0 text-[#38bdf8] mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stack */}
              <div className="flex flex-col gap-3">
                <h4 className="font-mono text-xs uppercase tracking-widest text-[#38bdf8]">Tech Stack</h4>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[var(--border)] bg-[#111a30] px-3 py-1 font-mono text-xs text-[#d6e4fa]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] bg-[#080d1a]/80 p-5 sm:px-8">
              <p className="text-xs text-[var(--muted-foreground)] max-w-sm">{project.highlight}</p>
              <div className="flex items-center gap-2.5">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[#111a30] px-4 py-2 text-sm font-medium text-[#f4f7ff] transition-colors hover:border-[#38bdf8]/60"
                  >
                    <GithubIcon className="size-4" />
                    GitHub
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#f4f7ff] px-5 py-2 text-sm font-semibold text-[#050811] transition-colors hover:bg-[#38bdf8]"
                  >
                    Live Demo
                    <ArrowUpRight className="size-4" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
