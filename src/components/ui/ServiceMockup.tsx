'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, Code2, Cpu, Database, Globe, Sparkles } from 'lucide-react';
import type { ServicePreviewKind } from '../../data/services';

/** Rich animated UI schematic mockups matching mint2.mp4 (00:03–00:13) in Amr's blue palette */
export function ServiceMockup({ kind }: { kind: ServicePreviewKind }) {
  if (kind === 'saas') {
    return (
      <div className="flex h-full min-h-[300px] w-full flex-col justify-between rounded-2xl border border-white/12 bg-[#070d1d] p-5 text-white">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#a5d8ff]">
            <Code2 className="size-3.5 text-[#38bdf8]" />
            <span>handoff / ApprovalFlow.tsx</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
            <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live
          </span>
        </div>

        <div className="my-4 grid gap-3 sm:grid-cols-5">
          <div className="sm:col-span-2 flex flex-col gap-2 rounded-xl border border-white/10 bg-[#0b142b] p-3">
            <span className="font-mono text-[10px] text-[#8fa0bd]">Workspace RBAC</span>
            {['Owner', 'Team Lead', 'Client'].map((role, i) => (
              <div
                key={role}
                className={[
                  'flex items-center justify-between rounded-lg px-2.5 py-2 text-xs',
                  i === 0 ? 'bg-[#1e3fd8]/35 border border-[#38bdf8]/40 text-white' : 'bg-white/5 text-[#cbd8ec]',
                ].join(' ')}
              >
                <span>{role}</span>
                <span className="size-2 rounded-full bg-[#38bdf8]" />
              </div>
            ))}
          </div>

          <div className="sm:col-span-3 flex flex-col justify-between rounded-xl border border-white/10 bg-[#040711] p-3.5 font-mono text-[11px] leading-relaxed text-[#cbd8ec]">
            <div>
              <span className="text-[#38bdf8]">export async function</span>{' '}
              <span className="text-white">approveDeliverable</span>() {'{'}
            </div>
            <div className="pl-3 text-[#9fb2ce]">
              await api.post(<span className="text-[#7dd3fc]">&apos;/approvals/&apos;</span>, {'{'}
            </div>
            <div className="pl-6 text-[#9fb2ce]">
              tenant: <span className="text-emerald-300">&apos;studio_cairo&apos;</span>,
            </div>
            <div className="pl-6 text-[#9fb2ce]">
              status: <span className="text-[#a5d8ff]">&apos;approved&apos;</span>
            </div>
            <div className="pl-3 text-[#9fb2ce]">{'}'});</div>
            <div>{'}'}</div>
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-[#8fa0bd]">
          <span>Django REST · PostgreSQL</span>
          <span className="text-[#38bdf8]">Multi-Tenant Isolation</span>
        </div>
      </div>
    );
  }

  if (kind === 'webgl') {
    return (
      <div className="relative flex h-full min-h-[300px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#38bdf8]/30 bg-gradient-to-br from-[#0e235c] via-[#07112c] to-[#040711] p-5 text-white">
        <div className="flex items-center justify-between font-mono text-[11px] text-[#bae6fd]">
          <span>Three.js · VOX MAX &amp; Mars 3D</span>
          <span className="rounded-full bg-[#38bdf8]/20 px-2.5 py-0.5 text-[10px] text-[#7dd3fc]">
            60 fps
          </span>
        </div>

        <div className="relative my-auto flex flex-col items-center justify-center py-6">
          <div className="h-3 w-3/4 rounded-t-[100%] border-t-2 border-[#a5d8ff] bg-gradient-to-b from-[#38bdf8]/40 to-transparent shadow-[0_-8px_28px_rgba(56,189,248,0.65)]" />
          <div className="relative mt-5 flex items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
              className="size-32 rounded-full border border-dashed border-[#38bdf8]/55"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              className="absolute size-20 rounded-full border border-[#a5d8ff]/45"
            />
            <div className="absolute size-5 rounded-full bg-white shadow-[0_0_24px_#38bdf8]" />
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-[#9fb2ce]">
          <span>360° Orbit Controls</span>
          <span className="text-[#38bdf8]">Custom GLSL Shaders</span>
        </div>
      </div>
    );
  }

  if (kind === 'backend') {
    return (
      <div className="flex h-full min-h-[300px] w-full flex-col justify-between rounded-2xl border border-white/12 bg-[#060b19] p-5 text-white">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <span className="inline-flex items-center gap-2 font-mono text-[11px] text-[#a5d8ff]">
            <Database className="size-3.5 text-[#38bdf8]" />
            API Pipeline · Active
          </span>
          <span className="font-mono text-[10px] text-emerald-300">200 OK · 14ms</span>
        </div>

        <div className="my-auto grid grid-cols-3 items-center gap-2.5 py-4">
          {['Request', 'JWT + RBAC', 'PostgreSQL'].map((node, i) => (
            <div
              key={node}
              className="relative flex flex-col items-center gap-2 rounded-xl border border-white/12 bg-[#0c1630] p-3.5 text-center"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-[#1e3fd8]/40 font-mono text-xs text-[#7dd3fc]">
                0{i + 1}
              </span>
              <span className="text-xs font-medium text-white">{node}</span>
              <motion.span
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.8, delay: i * 0.35, repeat: Infinity }}
                className="size-1.5 rounded-full bg-[#38bdf8]"
              />
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 font-mono text-[10px] text-[#a5d8ff] flex justify-between">
          <span>Completed in 14.2ms · 0 errors</span>
          <span className="text-emerald-400">Indexed</span>
        </div>
      </div>
    );
  }

  if (kind === 'crm') {
    const bars = [42, 65, 58, 84, 74, 96];
    return (
      <div className="flex h-full min-h-[300px] w-full flex-col justify-between rounded-2xl border border-white/12 bg-[#070d1e] p-5 text-white">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] text-[#a5d8ff]">FINDORA · Command Center</span>
          <span className="rounded-full bg-[#38bdf8]/15 px-2.5 py-0.5 font-mono text-[10px] text-[#38bdf8]">
            21 Modules
          </span>
        </div>

        <div className="my-4 grid grid-cols-3 gap-2.5">
          {[
            { label: 'Active Units', val: '1,240' },
            { label: 'Conversion', val: '18.4%' },
            { label: 'Roles', val: 'RBAC' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-white/10 bg-[#0d1733] p-3">
              <span className="block font-mono text-[9px] text-[#8fa0bd]">{stat.label}</span>
              <span className="mt-1 block font-display text-lg font-semibold text-white">
                {stat.val}
              </span>
            </div>
          ))}
        </div>

        <div className="flex h-24 items-end gap-2 rounded-xl border border-white/10 bg-[#040711] p-3">
          {bars.map((h, i) => (
            <motion.div
              key={i}
              initial={{ height: '20%' }}
              whileInView={{ height: `${h}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.08 }}
              className="flex-1 rounded-t-md bg-gradient-to-t from-[#1e3fd8] to-[#38bdf8]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ai') {
    return (
      <div className="flex h-full min-h-[300px] w-full flex-col justify-between rounded-2xl border border-[#38bdf8]/30 bg-gradient-to-br from-[#0c1a42] via-[#060d21] to-[#040711] p-5 text-white">
        <div className="flex items-center justify-between font-mono text-[11px] text-[#bae6fd]">
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="size-3.5 text-[#38bdf8]" />
            ExoNeural · ML Inference
          </span>
          <Sparkles className="size-4 text-[#38bdf8]" />
        </div>

        <div className="my-auto flex flex-col items-center gap-3 text-center py-5">
          <div className="flex size-24 items-center justify-center rounded-full border-4 border-[#38bdf8]/35 bg-[#1e3fd8]/25 shadow-[0_0_40px_rgba(56,189,248,0.3)]">
            <span className="font-display text-2xl font-bold text-white">98.4%</span>
          </div>
          <p className="font-display text-lg font-medium">Kepler Exoplanet Candidate</p>
          <p className="max-w-xs text-xs text-[#9fb2ce]">
            Flask Python inference connected to a live React telemetry dashboard.
          </p>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-[#a5d8ff]">
          <span>NASA Space Apps 2025</span>
          <span className="text-[#38bdf8]">Galactic Problem Solver</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-[300px] w-full flex-col justify-between rounded-2xl border border-white/12 bg-[#070d1d] p-5 text-white">
      <div className="flex items-center justify-between font-mono text-[11px] text-[#a5d8ff]">
        <span className="inline-flex items-center gap-1.5">
          <Globe className="size-3.5 text-[#38bdf8]" />
          Design System · AR ↔ EN
        </span>
        <span className="rounded-full bg-[#38bdf8]/20 px-2.5 py-0.5 text-[10px] text-[#7dd3fc]">
          RTL Ready
        </span>
      </div>

      <div className="my-auto grid grid-cols-2 gap-3 py-4">
        <div className="rounded-xl border border-white/10 bg-[#0d1733] p-4">
          <span className="font-mono text-[10px] text-[#38bdf8]">LTR · EN</span>
          <p className="mt-2 font-display text-2xl font-semibold text-white">Aa</p>
          <p className="mt-1 text-xs text-[#9fb2ce]">Zero layout shift</p>
        </div>
        <div dir="rtl" className="rounded-xl border border-[#38bdf8]/35 bg-[#112252] p-4">
          <span className="font-mono text-[10px] text-[#7dd3fc]">RTL · عربي</span>
          <p className="mt-2 font-display text-2xl font-semibold text-white">أب</p>
          <p className="mt-1 text-xs text-[#cbd8ec]">تجربة عربية أصلية</p>
        </div>
      </div>

      <div className="flex items-center gap-2 font-mono text-[10px] text-[#9fb2ce]">
        <CheckCircle2 className="size-3.5 text-[#38bdf8]" />
        <span>Accessible · Spring Motion · Tailwind v4</span>
      </div>
    </div>
  );
}
