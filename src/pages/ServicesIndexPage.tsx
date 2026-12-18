'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { serviceDetails } from '../data/services';
import { Link } from '../lib/router';
import { ServiceMockup } from '../components/ui/ServiceMockup';
import { DotWaveField } from '../components/DotWaveField';
import Grainient from '../components/Grainient';
import { Contact } from '../sections/Contact';

export function ServicesIndexPage() {
  return (
    <div className="min-h-screen bg-[#050811] text-[#f6f8ff]">
      {/* Dark Page Hero matching mint2.mp4 00:00 */}
      <section className="relative overflow-hidden bg-[#050811] pt-36 pb-24 sm:pt-44 sm:pb-28">
        <DotWaveField opacity={0.78} speed={0.65} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_75%_at_18%_55%,rgba(5,8,17,0.78)_0%,rgba(5,8,17,0.28)_68%,rgba(5,8,17,0.52)_100%)]"
        />
        <div className="relative z-10 mx-auto w-[min(1360px,93%)]">
          <div className="mb-8 flex items-center gap-2 font-mono text-xs text-[#8fa0bd]">
            <Link to="/" className="transition-colors hover:text-[#38bdf8]">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#f6f8ff]">Services</span>
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl font-display text-[clamp(2.6rem,6vw,5.4rem)] font-medium leading-[1.03] tracking-[-0.038em] text-[#f6f8ff]"
          >
            I build digital products that ship fast<span className="text-[#38bdf8]">.</span>
          </motion.h1>

          <div className="mt-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[#b6c6df]">
              Complete full-stack partnership — from normalized relational schemas and REST APIs to
              real-time 3D WebGL scenes and RTL interfaces.
            </p>

            <a
              href="#contact"
              className="group inline-flex w-fit items-center gap-3.5 rounded-full border border-white/18 bg-white/[0.04] py-1.5 pl-6 pr-1.5 text-sm font-medium text-white transition-colors hover:border-[#38bdf8]"
            >
              <span>Start a project</span>
              <span className="flex size-9 items-center justify-center rounded-full bg-[#38bdf8] text-[#050811] transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="size-4" />
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* Rounded Light Sheet with 6 Stacked Dark Alternating Service Cards (mint2.mp4 00:02–00:13) */}
      <section className="relative z-10 -mt-8 rounded-t-[2.5rem] sm:rounded-t-[3.25rem] bg-[#f4f6fa] pt-16 pb-24 sm:pt-24 sm:pb-32 text-[#070b14]">
        <div className="mx-auto flex w-[min(1360px,93%)] flex-col gap-8 sm:gap-10">
          {serviceDetails.map((service, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <motion.article
                key={service.slug}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="grid items-center gap-8 rounded-[2rem] bg-[#070b14] p-6 sm:p-10 lg:p-12 text-white lg:grid-cols-12 shadow-[0_24px_60px_-20px_rgba(7,11,20,0.45)]"
              >
                {/* Live Animated Schematic Mockup */}
                <div className={reverse ? 'lg:col-span-6 lg:order-2' : 'lg:col-span-6'}>
                  <ServiceMockup kind={service.previewKind} />
                </div>

                {/* Copy & CTA */}
                <div
                  className={[
                    'flex flex-col items-start gap-5 lg:col-span-6',
                    reverse ? 'lg:order-1 lg:pr-6' : 'lg:pl-6',
                  ].join(' ')}
                >
                  <div className="inline-flex items-center gap-2.5 font-mono text-xs">
                    <span className="text-[#38bdf8]">{service.number}</span>
                    <span className="text-[#7c8da9]">{service.shortCategory}</span>
                  </div>

                  <h2 className="font-display text-3xl sm:text-4xl font-medium leading-[1.08] tracking-[-0.028em] text-white">
                    {service.title}
                  </h2>

                  <p className="text-base font-medium text-[#bae6fd]">{service.tagline}</p>

                  <p className="text-sm sm:text-base leading-relaxed text-[#9fb2ce]">
                    {service.description}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {service.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/14 bg-white/[0.03] px-3 py-1 text-xs text-[#dce7f9]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-3">
                    <Link
                      to={`/services/${service.slug}`}
                      className="group inline-flex items-center gap-2.5 text-sm font-medium text-[#38bdf8] transition-colors hover:text-white"
                    >
                      <span>Explore service page</span>
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}

          {/* Full-width Grainient CTA Banner matching mint2.mp4 00:13–00:15 */}
          <div className="relative mt-6 overflow-hidden rounded-[2rem] bg-[#0b1f66] p-10 sm:p-14 text-white">
            <div className="pointer-events-auto absolute inset-0 z-0">
              <Grainient
                colors={['#050811', '#0b1f66', '#1e3fd8', '#38bdf8', '#a5d8ff']}
                angle={45}
                flow={0.75}
                silk={0.35}
                grainAmount={0.08}
                interactive
                clickSwirl
              />
            </div>
            <div className="pointer-events-none relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#bae6fd]">
                  Not sure where to start?
                </span>
                <h3 className="mt-2 font-display text-3xl sm:text-4xl font-medium tracking-tight">
                  Let&apos;s scope your build together<span className="text-[#a5d8ff]">.</span>
                </h3>
                <p className="mt-2 max-w-lg text-sm text-[#e0f2fe]/90">
                  Tell me the problem — I&apos;ll recommend the cleanest stack, database model, and
                  shipping plan.
                </p>
              </div>
              <a
                href="#contact"
                className="pointer-events-auto group inline-flex w-fit items-center gap-3 rounded-full bg-[#050811] py-1.5 pl-6 pr-1.5 text-sm font-medium text-white shrink-0"
              >
                <span>Contact Amr</span>
                <span className="flex size-9 items-center justify-center rounded-full bg-[#38bdf8] text-[#050811] transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="size-4" />
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <Contact />
    </div>
  );
}
