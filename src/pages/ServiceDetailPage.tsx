'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { serviceDetails, type ServiceDetail } from '../data/services';
import { projects } from '../data/projects';
import { Link } from '../lib/router';
import { ServiceMockup } from '../components/ui/ServiceMockup';
import { DotWaveField } from '../components/DotWaveField';
import { Contact } from '../sections/Contact';

export function ServiceDetailPage({ service }: { service: ServiceDetail }) {
  const currentIdx = serviceDetails.findIndex((s) => s.slug === service.slug);
  const prevService =
    serviceDetails[(currentIdx - 1 + serviceDetails.length) % serviceDetails.length];
  const nextService = serviceDetails[(currentIdx + 1) % serviceDetails.length];

  const relatedProjects = projects.filter((p) => service.relatedProjectIds.includes(p.id));

  return (
    <div className="min-h-screen bg-[#050811] text-[#f6f8ff]">
      {/* Dark Service Hero */}
      <section className="relative overflow-hidden bg-[#050811] pt-36 pb-24 sm:pt-44 sm:pb-28">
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
            <Link to="/services" className="transition-colors hover:text-[#38bdf8]">
              Services
            </Link>
            <span>/</span>
            <span className="text-[#38bdf8]">{service.number} · {service.shortCategory}</span>
          </div>

          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 flex flex-col gap-6"
            >
              <h1 className="font-display text-[clamp(2.5rem,5.4vw,4.8rem)] font-medium leading-[1.04] tracking-[-0.036em] text-white">
                {service.title}
                <span className="text-[#38bdf8]">.</span>
              </h1>
              <p className="text-lg sm:text-xl font-medium text-[#bae6fd] max-w-2xl">
                {service.tagline}
              </p>
              <p className="text-base leading-relaxed text-[#a8bad6] max-w-2xl">
                {service.description}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="#contact"
                  className="group inline-flex items-center gap-3.5 rounded-full bg-[#f6f8ff] py-1.5 pl-6 pr-1.5 text-sm font-medium text-[#050811]"
                >
                  <span>Start this project</span>
                  <span className="flex size-9 items-center justify-center rounded-full bg-[#38bdf8] text-[#050811] transition-transform group-hover:translate-x-0.5">
                    <ArrowRight className="size-4" />
                  </span>
                </a>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 rounded-full border border-white/18 px-5 py-2.5 text-sm text-[#dce7f9] transition-colors hover:border-[#38bdf8]"
                >
                  <ArrowLeft className="size-4" />
                  All services
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <ServiceMockup kind={service.previewKind} />
            </motion.div>
          </div>

          {/* Outcomes Row */}
          <div className="mt-16 grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-3">
            {service.outcomes.map((o) => (
              <div key={o.label} className="flex flex-col gap-1">
                <span className="font-display text-3xl sm:text-4xl font-medium text-[#38bdf8]">
                  {o.value}
                </span>
                <span className="font-mono text-xs uppercase tracking-wider text-[#9fb2ce]">
                  {o.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Light Sheet: Deliverables, Process, Stack & Related Case Studies */}
      <section className="relative z-10 -mt-8 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] bg-[#ffffff] pt-20 pb-28 text-[#070b14]">
        <div className="mx-auto flex w-[min(1360px,93%)] flex-col gap-20">
          {/* Deliverables & Tech Stack */}
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#1e3fd8]">
                ● What You Get
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-medium tracking-tight">
                Deliverables &amp; engineering scope.
              </h2>

              <ul className="mt-8 flex flex-col gap-3.5">
                {service.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3.5 rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-4 sm:p-5 text-sm sm:text-base text-[#1e293b]"
                  >
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#1e3fd8]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-8">
              <div className="rounded-3xl bg-[#070b14] p-7 sm:p-8 text-white">
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#38bdf8]">
                  Core Stack
                </span>
                <div className="mt-5 flex flex-wrap gap-2">
                  {service.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/15 bg-white/[0.05] px-4 py-1.5 text-sm text-[#e6eefc]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-[#e2e8f0] bg-[#f8fafc] p-7 sm:p-8">
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#1e3fd8]">
                  Delivery Rhythm
                </span>
                <div className="mt-6 flex flex-col gap-5">
                  {service.process.map((step) => (
                    <div key={step.step} className="border-b border-[#e2e8f0] pb-4 last:border-b-0 last:pb-0">
                      <span className="font-mono text-xs text-[#1e3fd8]">{step.step}</span>
                      <h3 className="mt-1 font-display text-lg font-medium text-[#070b14]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#526077]">{step.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Related Shipped Projects */}
          {relatedProjects.length > 0 && (
            <div className="border-t border-[#e2e8f0] pt-16">
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#1e3fd8]">
                ● Proven In Production
              </span>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-medium tracking-tight">
                Related shipped work.
              </h2>

              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {relatedProjects.map((proj) => (
                  <Link
                    key={proj.id}
                    to={`/work/${proj.id}`}
                    data-cursor="view"
                    className="group flex flex-col justify-between rounded-3xl border border-[#e2e8f0] bg-[#f8fafc] p-6 transition-all hover:border-[#1e3fd8] hover:bg-white hover:shadow-lg"
                  >
                    <div>
                      <span className="font-mono text-xs text-[#1e3fd8]">
                        {proj.number} · {proj.category}
                      </span>
                      <h3 className="mt-2 font-display text-2xl font-medium text-[#070b14] group-hover:text-[#1e3fd8]">
                        {proj.name}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-[#526077]">{proj.subtitle}</p>
                      <p className="mt-3 text-sm leading-relaxed text-[#64748b] line-clamp-3">
                        {proj.description}
                      </p>
                    </div>
                    <span className="mt-6 inline-flex items-center gap-2 font-mono text-xs font-medium text-[#070b14] group-hover:text-[#1e3fd8]">
                      Read case study
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Previous / Next Service Strip */}
          <div className="grid gap-4 border-t border-[#e2e8f0] pt-12 sm:grid-cols-2">
            <Link
              to={`/services/${prevService.slug}`}
              className="group flex items-center justify-between rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-6 transition-colors hover:border-[#070b14]"
            >
              <div>
                <span className="font-mono text-xs text-[#64748b]">← Previous service</span>
                <p className="mt-1 font-display text-xl font-medium text-[#070b14]">
                  {prevService.title}
                </p>
              </div>
            </Link>

            <Link
              to={`/services/${nextService.slug}`}
              className="group flex items-center justify-between rounded-2xl border border-[#e2e8f0] bg-[#070b14] p-6 text-white transition-colors hover:bg-[#1e3fd8]"
            >
              <div>
                <span className="font-mono text-xs text-[#9fb2ce] group-hover:text-white/80">
                  Next service →
                </span>
                <p className="mt-1 font-display text-xl font-medium">{nextService.title}</p>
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
