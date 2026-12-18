'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { projects, type Project } from '../data/projects';
import { GithubIcon } from '../components/ui/SocialIcons';
import { Link } from '../lib/router';
import { DotWaveField } from '../components/DotWaveField';
import { ProjectVisualCard } from './WorkIndexPage';
import { Contact } from '../sections/Contact';

export function ProjectDetailPage({ project }: { project: Project }) {
  const currentIdx = projects.findIndex((p) => p.id === project.id);
  const prevProject = projects[(currentIdx - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIdx + 1) % projects.length];

  return (
    <div className="min-h-screen bg-[#050811] text-[#f6f8ff]">
      {/* Dark Case Study Hero */}
      <section className="relative overflow-hidden bg-[#050811] pt-36 pb-20 sm:pt-44 sm:pb-24">
        <DotWaveField opacity={0.78} speed={0.65} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_75%_at_18%_55%,rgba(5,8,17,0.8)_0%,rgba(5,8,17,0.3)_68%,rgba(5,8,17,0.55)_100%)]"
        />
        <div className="relative z-10 mx-auto w-[min(1360px,93%)]">
          {/* Breadcrumb */}
          <div className="mb-8 flex flex-wrap items-center gap-2 font-mono text-xs text-[#8fa0bd]">
            <Link to="/" className="transition-colors hover:text-[#38bdf8]">
              Home
            </Link>
            <span>/</span>
            <Link to="/work" className="transition-colors hover:text-[#38bdf8]">
              Work
            </Link>
            <span>/</span>
            <span className="text-[#38bdf8]">{project.number} · {project.name}</span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-6"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-[#38bdf8]/40 bg-[#38bdf8]/10 px-3.5 py-1 font-mono text-xs text-[#bae6fd]">
                {project.status}
              </span>
              <span className="font-mono text-xs uppercase tracking-widest text-[#8fa0bd]">
                {project.category}
              </span>
            </div>

            <h1 className="font-display text-[clamp(2.8rem,6.5vw,5.6rem)] font-medium leading-[1.02] tracking-[-0.04em] text-white">
              {project.name}
              <span className="text-[#38bdf8]">.</span>
            </h1>

            <p className="max-w-3xl text-lg sm:text-2xl font-medium text-[#bae6fd]">
              {project.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-3 rounded-full bg-[#f6f8ff] py-1.5 pl-6 pr-1.5 text-sm font-medium text-[#050811]"
                >
                  <span>Visit live demo</span>
                  <span className="flex size-9 items-center justify-center rounded-full bg-[#38bdf8] text-[#050811]">
                    <ArrowUpRight className="size-4" />
                  </span>
                </a>
              )}

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#38bdf8]"
                >
                  <GithubIcon className="size-4" />
                  <span>View source</span>
                </a>
              )}

              <Link
                to="/work"
                className="inline-flex items-center gap-2 rounded-full border border-white/12 px-5 py-2.5 text-sm text-[#9fb2ce] transition-colors hover:text-white"
              >
                <ArrowLeft className="size-4" />
                <span>All projects</span>
              </Link>
            </div>
          </motion.div>

          {/* Metrics Bar */}
          <div className="mt-14 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
            {project.metrics.map((m) => (
              <div key={m.label} className="flex flex-col gap-1">
                <span className="font-mono text-xs uppercase tracking-wider text-[#8fa0bd]">
                  {m.label}
                </span>
                <span className="font-display text-2xl sm:text-3xl font-medium text-white">
                  {m.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Light Sheet: Showcase Visual + Narrative + Features + Tech Stack + Next/Prev */}
      <section className="relative z-10 -mt-8 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] bg-[#ffffff] pt-16 pb-28 sm:pt-20 text-[#070b14]">
        <div className="mx-auto flex w-[min(1360px,93%)] flex-col gap-16 sm:gap-20">
          {/* Large Showcase Visual */}
          <div className="group">
            <ProjectVisualCard project={project} aspectClass="aspect-[16/9]" />
          </div>

          {/* Highlight Callout */}
          <div className="rounded-3xl bg-[#070b14] p-7 sm:p-10 text-white">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#38bdf8]">
              ● Key Highlight
            </span>
            <p className="mt-3 max-w-4xl font-display text-2xl sm:text-3xl font-medium leading-[1.25] tracking-tight">
              {project.highlight}
            </p>
          </div>

          {/* Story & Architecture Grid */}
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="flex flex-col gap-10 lg:col-span-7">
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#1e3fd8]">
                  01 · Overview
                </span>
                <h2 className="mt-2 font-display text-3xl font-medium tracking-tight">
                  The product challenge
                </h2>
                <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#334155]">
                  {project.description}
                </p>
              </div>

              <div>
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#1e3fd8]">
                  02 · Engineering Role
                </span>
                <h2 className="mt-2 font-display text-3xl font-medium tracking-tight">
                  How I built it
                </h2>
                <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#334155]">
                  {project.role}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-5">
              <div className="rounded-3xl border border-[#e2e8f0] bg-[#f8fafc] p-7">
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#1e3fd8]">
                  Key Capabilities
                </span>
                <ul className="mt-5 flex flex-col gap-3">
                  {project.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-3 text-sm text-[#1e293b]">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#1e3fd8]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl border border-[#e2e8f0] bg-white p-7">
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#1e3fd8]">
                  Technologies Used
                </span>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[#dbe2ee] bg-[#f8fafc] px-3.5 py-1.5 font-mono text-xs text-[#070b14]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Previous / Next Project Navigation */}
          <div className="grid gap-4 border-t border-[#e2e8f0] pt-12 sm:grid-cols-2">
            <Link
              to={`/work/${prevProject.id}`}
              className="group flex flex-col rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-6 transition-colors hover:border-[#070b14]"
            >
              <span className="font-mono text-xs text-[#64748b]">← Previous project</span>
              <span className="mt-1 font-display text-2xl font-medium text-[#070b14]">
                {prevProject.number} · {prevProject.name}
              </span>
            </Link>

            <Link
              to={`/work/${nextProject.id}`}
              className="group flex items-center justify-between rounded-2xl bg-[#070b14] p-6 text-white transition-colors hover:bg-[#1e3fd8]"
            >
              <div>
                <span className="font-mono text-xs text-[#9fb2ce] group-hover:text-white/80">
                  Next project →
                </span>
                <p className="mt-1 font-display text-2xl font-medium">
                  {nextProject.number} · {nextProject.name}
                </p>
              </div>
              <ArrowRight className="size-5 text-[#38bdf8] transition-transform group-hover:translate-x-1 group-hover:text-white" />
            </Link>
          </div>
        </div>
      </section>

      <Contact />
    </div>
  );
}
