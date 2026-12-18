import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  GitBranch,
  Play,
  Server,
  Terminal,
  Zap,
} from 'lucide-react';
import { apiPresets, projectArchitectures } from '../data/architecture';
import { person } from '../data/site';

type TabId = 'terminal' | 'architecture' | 'api';

const QUICK_COMMANDS = ['help', 'about', 'projects', 'nasa', 'skills', 'contact'];

function runCommand(raw: string): string[] {
  const cmd = raw.trim().toLowerCase();
  if (!cmd) return [];
  switch (cmd) {
    case 'help':
      return [
        'Available commands:',
        '  about      → Identity & background',
        '  projects   → Top shipped projects',
        '  nasa       → Space Apps 2025 & 2026 highlights',
        '  skills     → Core full-stack & 3D stack',
        '  contact    → GitHub, LinkedIn & email',
        '  clear      → Reset terminal output',
      ];
    case 'about':
      return [
        `${person.shortName} — ${person.title}`,
        '3rd-year CS & IT student · Cairo, Egypt',
        'ITI Full-Stack Trainee · NASA Space Apps 2025 & 2026',
        'Philosophy: Building from database schema to 60fps animation.',
      ];
    case 'projects':
      return [
        '01  HANDOFF          Django REST + PostgreSQL + Next.js (Multi-tenant SaaS)',
        '02  FINDORA          PHP 8 + MySQL (21-page solo real estate CRM)',
        '03  CinemaVerse      Three.js + React RTL (VOX MAX & IMAX 3D seat viewer)',
        '04  Galactic Museum  Three.js (NASA Space Apps 2026 · Mars Rover)',
        '05  ExoNeural        React + Flask ML (NASA Space Apps 2025)',
      ];
    case 'nasa':
      return [
        '2026 · Galactic Museum — "Abandoned but not Forgotten"',
        '       Lead developer, Three.js Mars Rover & Ingenuity experience.',
        '2025 · ExoNeural — NASA Space Apps Cairo',
        '       React + Flask ML exoplanet detector · Galactic Problem Solver.',
      ];
    case 'skills':
      return [
        'Frontend:  React, Next.js, TypeScript, Tailwind CSS, Framer Motion',
        '3D / Web:  Three.js, WebGL, GLSL Shaders, RTL Arabic UX',
        'Backend:   Django REST, Flask, FastAPI, PHP 8, REST APIs',
        'Database:  PostgreSQL, MySQL, MongoDB, SQLite',
      ];
    case 'contact':
      return [
        `Email:     ${person.email}`,
        `GitHub:    ${person.github}`,
        `LinkedIn:  ${person.linkedin}`,
      ];
    default:
      return [`Command not found: "${cmd}". Type "help" for available commands.`];
  }
}

export function EngineeringLab() {
  const [tab, setTab] = useState<TabId>('architecture');

  // Terminal state
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<{ cmd: string; output: string[] }[]>([
    {
      cmd: 'whoami',
      output: [
        'amr-sami :: Full-Stack Developer & 3D Web Builder',
        'Type "help" or click a quick command below to inspect.',
      ],
    },
  ]);

  // Architecture state
  const [archId, setArchId] = useState(projectArchitectures[0].id);
  const currentArch =
    projectArchitectures.find((p) => p.id === archId) ?? projectArchitectures[0];

  // API Playground state
  const [presetId, setPresetId] = useState(apiPresets[0].id);
  const [running, setRunning] = useState(false);
  const [executedId, setExecutedId] = useState<string>(apiPresets[0].id);
  const currentPreset = apiPresets.find((p) => p.id === presetId) ?? apiPresets[0];

  const handleTerminalSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = input.trim();
    if (!cleaned) return;
    if (cleaned.toLowerCase() === 'clear') {
      setHistory([]);
      setInput('');
      return;
    }
    setHistory((prev) => [...prev, { cmd: cleaned, output: runCommand(cleaned) }]);
    setInput('');
  };

  const triggerQuickCommand = (cmd: string) => {
    if (cmd === 'clear') {
      setHistory([]);
      return;
    }
    setHistory((prev) => [...prev, { cmd, output: runCommand(cmd) }]);
  };

  const handleSendApi = () => {
    setRunning(true);
    window.setTimeout(() => {
      setExecutedId(presetId);
      setRunning(false);
    }, 320);
  };

  const tabs: { id: TabId; label: string; icon: typeof Terminal }[] = [
    { id: 'architecture', label: 'Architecture Flow', icon: GitBranch },
    { id: 'terminal', label: 'Interactive Terminal', icon: Terminal },
    { id: 'api', label: 'API Playground', icon: Server },
  ];

  return (
    <div className="overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[#080d1a]/90 backdrop-blur-xl shadow-[0_30px_90px_-36px_rgba(0,0,0,0.85)]">
      {/* Top Window Chrome + Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] bg-[#0c1324]/90 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-rose-400/70" />
          <span className="size-2.5 rounded-full bg-amber-300/70" />
          <span className="size-2.5 rounded-full bg-emerald-400/70" />
          <span className="ml-2 font-mono text-xs text-[var(--muted-foreground)] hidden sm:inline">
            amr-sami@portfolio:~
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-full border border-[var(--border)] bg-[#060a14] p-1">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={[
                  'relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors cursor-pointer whitespace-nowrap',
                  active ? 'text-[#050811] font-medium' : 'text-[var(--muted-foreground)] hover:text-[#f4f7ff]',
                ].join(' ')}
              >
                {active && (
                  <motion.span
                    layoutId="labTabPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#38bdf8]"
                  />
                )}
                <Icon className="relative z-10 size-3.5" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-5 sm:p-8 min-h-[340px]">
        <AnimatePresence mode="wait">
          {tab === 'architecture' && (
            <motion.div
              key="arch"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {projectArchitectures.map((proj) => {
                    const selected = proj.id === archId;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => setArchId(proj.id)}
                        className={[
                          'rounded-full border px-4 py-1.5 font-mono text-xs transition-all cursor-pointer',
                          selected
                            ? 'border-[#38bdf8] bg-[#38bdf8]/15 text-[#f4f7ff]'
                            : 'border-[var(--border)] bg-[#0c1324] text-[var(--muted-foreground)] hover:border-[var(--border-strong)] hover:text-[#f4f7ff]',
                        ].join(' ')}
                      >
                        {proj.name}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs sm:text-sm text-[var(--muted-foreground)]">{currentArch.summary}</p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-4 relative pt-2">
                {currentArch.nodes.map((node, i) => (
                  <motion.div
                    key={`${currentArch.id}-${node.id}`}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08, duration: 0.35 }}
                    className="relative flex flex-col gap-2.5 rounded-2xl border border-[var(--border)] bg-gradient-to-b from-[#0e172a] to-[#080d1a] p-5 transition-colors hover:border-[#38bdf8]/45"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] tracking-[0.18em] text-[#38bdf8]">
                        {node.layer}
                      </span>
                      <span className="font-mono text-[10px] text-[var(--muted-foreground)]">
                        0{i + 1}
                      </span>
                    </div>
                    <h4 className="font-display text-lg font-semibold text-[#f4f7ff]">{node.title}</h4>
                    <span className="font-mono text-xs text-[#a5d8ff]">{node.tech}</span>
                    <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">{node.detail}</p>
                    {i < currentArch.nodes.length - 1 && (
                      <ArrowRight
                        className="hidden md:block size-4 text-[#38bdf8]/70 absolute -right-3 top-1/2 -translate-y-1/2 z-10"
                        aria-hidden="true"
                      />
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {tab === 'terminal' && (
            <motion.div
              key="terminal"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-4 font-mono text-xs sm:text-sm"
            >
              <div className="flex flex-wrap gap-2 pb-2 border-b border-[var(--border)]">
                {QUICK_COMMANDS.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => triggerQuickCommand(cmd)}
                    className="rounded-lg border border-[var(--border)] bg-[#0e172a] px-2.5 py-1 text-xs text-[#a5d8ff] transition-colors hover:border-[#38bdf8] hover:text-[#f4f7ff] cursor-pointer"
                  >
                    $ {cmd}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto pr-1">
                {history.map((entry, idx) => (
                  <div key={`${entry.cmd}-${idx}`} className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-[#38bdf8]">
                      <span>&gt;</span>
                      <span className="text-[#f4f7ff]">{entry.cmd}</span>
                    </div>
                    {entry.output.map((line, lineIdx) => (
                      <div key={lineIdx} className="pl-4 text-[#a9bbd6] whitespace-pre-wrap">
                        {line}
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleTerminalSubmit}
                className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[#050811] px-3.5 py-2.5 focus-within:border-[#38bdf8]"
              >
                <span className="text-[#38bdf8] select-none">&gt;</span>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a command (try: projects, nasa, skills, contact)..."
                  aria-label="Interactive terminal input"
                  className="w-full bg-transparent text-[#f4f7ff] placeholder:text-[var(--muted-foreground)] focus:outline-none text-xs sm:text-sm"
                />
              </form>
            </motion.div>
          )}

          {tab === 'api' && (
            <motion.div
              key="api"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {apiPresets.map((preset) => {
                    const active = preset.id === presetId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setPresetId(preset.id)}
                        className={[
                          'rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors cursor-pointer',
                          active
                            ? 'border-[#38bdf8] bg-[#38bdf8]/15 text-[#f4f7ff]'
                            : 'border-[var(--border)] bg-[#0c1324] text-[var(--muted-foreground)] hover:text-[#f4f7ff]',
                        ].join(' ')}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={handleSendApi}
                  disabled={running}
                  className="inline-flex items-center gap-2 rounded-full bg-[#f4f7ff] px-4 py-1.5 font-mono text-xs font-semibold text-[#050811] transition-colors hover:bg-[#38bdf8] disabled:opacity-60 cursor-pointer"
                >
                  <Play className="size-3.5" />
                  {running ? 'Sending...' : 'Send Request'}
                </button>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[#050811] px-4 py-3 font-mono text-xs overflow-x-auto">
                <span
                  className={[
                    'rounded-md px-2 py-0.5 font-semibold shrink-0',
                    currentPreset.method === 'GET'
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-sky-500/15 text-sky-300',
                  ].join(' ')}
                >
                  {currentPreset.method}
                </span>
                <span className="text-[#dce7f7] truncate">{currentPreset.endpoint}</span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2 rounded-2xl border border-[var(--border)] bg-[#050811]/90 p-4">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted-foreground)]">
                    Request Payload
                  </span>
                  <pre className="font-mono text-xs leading-relaxed text-[#a5d8ff] overflow-x-auto">
                    {currentPreset.requestBody
                      ? JSON.stringify(currentPreset.requestBody, null, 2)
                      : '// No body required for GET request'}
                  </pre>
                </div>

                <div className="flex flex-col gap-2 rounded-2xl border border-[var(--border)] bg-[#050811]/90 p-4">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="uppercase tracking-wider text-[var(--muted-foreground)]">
                      Response
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                        {currentPreset.status} OK
                      </span>
                      <span className="inline-flex items-center gap-1 text-[var(--muted-foreground)]">
                        <Zap className="size-3 text-[#38bdf8]" />
                        {currentPreset.latencyMs}ms
                      </span>
                    </div>
                  </div>
                  <pre className="font-mono text-xs leading-relaxed text-[#d6e9ff] overflow-x-auto">
                    {running && executedId === presetId
                      ? '// Fetching simulated response...'
                      : JSON.stringify(currentPreset.responseBody, null, 2)}
                  </pre>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
