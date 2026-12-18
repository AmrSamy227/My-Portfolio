import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { BrandLogo } from './ui/BrandLogo';

interface HubNode {
  id: string;
  label: string;
  logo?: string;
  fallbackText?: string;
  x: number; // percentage in 1000-wide viewBox
  y: number; // percentage in 440-high viewBox
  portY: number; // anchor Y on center hub side
  side: 'left' | 'right';
}

const LEFT_NODES: HubNode[] = [
  { id: 'react', label: 'React', logo: '/tech-logos-white/react.svg', x: 180, y: 76, portY: 196, side: 'left' },
  { id: 'nextjs', label: 'Next.js', logo: '/tech-logos-white/nextdotjs.svg', x: 310, y: 140, portY: 208, side: 'left' },
  { id: 'typescript', label: 'TypeScript', logo: '/tech-logos-white/typescript.svg', x: 110, y: 220, portY: 220, side: 'left' },
  { id: 'tailwind', label: 'Tailwind', logo: '/tech-logos-white/tailwindcss.svg', x: 310, y: 300, portY: 232, side: 'left' },
  { id: 'threejs', label: 'Three.js', fallbackText: '3D', x: 180, y: 364, portY: 244, side: 'left' },
];

const RIGHT_NODES: HubNode[] = [
  { id: 'django', label: 'Django REST', logo: '/tech-logos-white/django.svg', x: 820, y: 76, portY: 196, side: 'right' },
  { id: 'flask', label: 'Flask ML', logo: '/tech-logos-white/flask.svg', x: 690, y: 140, portY: 208, side: 'right' },
  { id: 'php', label: 'PHP 8', logo: '/tech-logos-white/php.svg', x: 890, y: 220, portY: 220, side: 'right' },
  { id: 'postgres', label: 'PostgreSQL', logo: '/tech-logos-white/postgresql.svg', x: 690, y: 300, portY: 232, side: 'right' },
  { id: 'mysql', label: 'MySQL', logo: '/tech-logos-white/mysql.svg', x: 820, y: 364, portY: 244, side: 'right' },
];

const ALL_NODES = [...LEFT_NODES, ...RIGHT_NODES];

const HUB_CX = 500;
const HUB_HALF = 44;

function buildPath(node: HubNode) {
  const startX = node.side === 'left' ? node.x + 28 : node.x - 28;
  const endX = node.side === 'left' ? HUB_CX - HUB_HALF : HUB_CX + HUB_HALF;
  const midX = (startX + endX) / 2;
  return `M ${startX} ${node.y} C ${midX} ${node.y}, ${midX} ${node.portY}, ${endX} ${node.portY}`;
}

export function StackHub({ onToggleAll, showingAll }: { onToggleAll: () => void; showingAll: boolean }) {
  const [hoveredId, setHoveredId] = useState<string | null>('typescript');

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Desktop Constellation SVG + Nodes */}
      <div className="relative hidden md:block w-full max-w-[1000px] aspect-[1000/440]">
        <svg
          viewBox="0 0 1000 440"
          className="absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="hubLineActive" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#a5d8ff" stopOpacity="1" />
              <stop offset="100%" stopColor="#1e3fd8" stopOpacity="0.95" />
            </linearGradient>
            <filter id="hubGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Connecting Cubic Bezier Wires */}
          {ALL_NODES.map((node) => {
            const active = hoveredId === node.id;
            const d = buildPath(node);
            const portX = node.side === 'left' ? HUB_CX - HUB_HALF : HUB_CX + HUB_HALF;

            return (
              <g key={node.id}>
                <path
                  d={d}
                  fill="none"
                  stroke={active ? 'url(#hubLineActive)' : 'rgba(56, 189, 248, 0.24)'}
                  strokeWidth={active ? 2 : 1.15}
                  filter={active ? 'url(#hubGlow)' : undefined}
                  className="transition-all duration-300"
                />
                {/* Traveling light pulse along wire */}
                <circle r={active ? 3 : 2} fill={active ? '#a5d8ff' : '#38bdf8'} opacity={active ? 1 : 0.65}>
                  <animateMotion
                    dur={active ? '1.8s' : '3.8s'}
                    repeatCount="indefinite"
                    path={d}
                  />
                </circle>
                {/* Port glow dot on hub edge */}
                <circle
                  cx={portX}
                  cy={node.portY}
                  r={active ? 3.8 : 2.5}
                  fill={active ? '#f6f8ff' : '#38bdf8'}
                  filter="url(#hubGlow)"
                  className="transition-all duration-300"
                />
              </g>
            );
          })}
        </svg>

        {/* Central Hub Core with concentric glowing rings */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="absolute size-40 rounded-[2.2rem] border border-[#38bdf8]/12" />
          <span className="absolute size-32 rounded-[1.8rem] border border-[#38bdf8]/20" />
          <span className="absolute size-24 rounded-[1.45rem] bg-[#1e3fd8]/30 blur-2xl" />
          <div className="relative flex size-[88px] items-center justify-center rounded-[1.35rem] border border-[#a5d8ff]/35 bg-gradient-to-br from-[#0e1b3d] via-[#0a1328] to-[#060a14] text-[#f6f8ff] shadow-[0_0_50px_-10px_rgba(56,189,248,0.55)]">
            <BrandLogo className="size-10" />
          </div>
        </div>

        {/* Interactive Outer Tech Nodes */}
        {ALL_NODES.map((node) => {
          const active = hoveredId === node.id;
          return (
            <button
              key={node.id}
              type="button"
              onMouseEnter={() => setHoveredId(node.id)}
              onFocus={() => setHoveredId(node.id)}
              onClick={() => setHoveredId(node.id)}
              style={{
                left: `${(node.x / 1000) * 100}%`,
                top: `${(node.y / 440) * 100}%`,
              }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2 cursor-pointer focus:outline-none"
            >
              <div
                className={[
                  'relative flex size-14 items-center justify-center rounded-2xl border backdrop-blur-md transition-all duration-300',
                  active
                    ? 'scale-110 border-[#38bdf8] bg-[#0e1e44]/95 shadow-[0_0_28px_-4px_rgba(56,189,248,0.75)]'
                    : 'border-[var(--border-strong)] bg-[#0b1224]/90 hover:border-[#38bdf8]/60',
                ].join(' ')}
              >
                {node.logo ? (
                  <img
                    src={node.logo}
                    alt=""
                    aria-hidden="true"
                    className="size-6 object-contain opacity-95"
                    loading="lazy"
                  />
                ) : (
                  <span className="font-mono text-xs font-semibold text-[#a5d8ff]">
                    {node.fallbackText}
                  </span>
                )}
              </div>
              <span
                className={[
                  'font-mono text-[11px] whitespace-nowrap transition-colors',
                  active ? 'text-[#f4f7ff]' : 'text-[var(--muted-foreground)]',
                ].join(' ')}
              >
                {node.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Mobile Clean Grid Fallback */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 w-full md:hidden">
        {ALL_NODES.map((node) => (
          <div
            key={node.id}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[#0b1224]/90 p-4"
          >
            {node.logo ? (
              <img src={node.logo} alt="" aria-hidden="true" className="size-6 object-contain" />
            ) : (
              <span className="font-mono text-xs font-semibold text-[#a5d8ff]">
                {node.fallbackText}
              </span>
            )}
            <span className="font-mono text-[11px] text-[#dce8fa]">{node.label}</span>
          </div>
        ))}
      </div>

      {/* White Pill CTA (matches reference button) */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
        onClick={onToggleAll}
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#f4f7ff] px-6 py-2.5 text-sm font-semibold text-[#050811] transition-colors hover:bg-[#38bdf8] cursor-pointer shadow-[0_0_30px_-10px_rgba(56,189,248,0.5)]"
      >
        {showingAll ? 'Hide full stack' : 'Browse full stack'}
        <ArrowRight className="size-4" />
      </motion.button>
    </div>
  );
}
