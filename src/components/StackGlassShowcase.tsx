'use client';

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useInView,
  useReducedMotion,
} from 'framer-motion';
import { ArrowRight, Check, ExternalLink, X } from 'lucide-react';
import {
  siBlender,
  siBootstrap,
  siClaude,
  siCloudflare,
  siCplusplus,
  siCss,
  siDart,
  siDiscord,
  siDjango,
  siDocker,
  siFastapi,
  siFigma,
  siFirebase,
  siFlask,
  siFlutter,
  siFramer,
  siGit,
  siGithub,
  siGsap,
  siHtml5,
  siJavascript,
  siLinear,
  siLinux,
  siMongodb,
  siMysql,
  siNetlify,
  siNextdotjs,
  siNotion,
  siPhp,
  siPostgresql,
  siPostman,
  siPython,
  siReact,
  siRender,
  siSupabase,
  siTailwindcss,
  siThreedotjs,
  siTypescript,
  siVercel,
  siVite,
  siWebgl,
} from 'simple-icons';
import { Link } from '../lib/router';
import { person } from '../data/site';

export interface StackTool {
  id: string;
  name: string;
  kind: string;
  does: string;
  mark: string;
  color: string;
  projects: string[];
  production?: boolean;
  href?: string;
  ctaLabel?: string;
}

const hex = (s: { hex: string }) => `#${s.hex}`;

// Clean geometric orb path for Spline 3D (not bundled in simple-icons)
const SPLINE_MARK =
  'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3.2c2.15 0 4.08.95 5.4 2.45-1.1.32-2.55.98-3.68 2.24-1.52 1.7-2.25 4.2-2.16 6.72-.94.43-1.95.69-3.01.69-2.9 0-5.25-2.37-5.25-5.3 0-3.75 3.9-6.8 8.7-6.8zm6.38 4.45c.27.74.42 1.53.42 2.35 0 3.76-3.04 6.8-6.8 6.8-.05 0-.1 0-.15-.01.18-2.1.86-4.18 2.08-5.58 1.25-1.44 2.93-2.38 4.45-3.56z';

// Adjust extreme dark/light brand colors so they stay crisp on light glass surfaces
function readableColor(color: string) {
  const c = color.replace('#', '');
  if (c.length !== 6) return '#070b14';
  const r = parseInt(c.slice(0, 2), 16) / 255;
  const g = parseInt(c.slice(2, 4), 16) / 255;
  const b = parseInt(c.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.8 ? '#1e3fd8' : color;
}

const STACK_TOOLS: StackTool[] = [
  // Row 0 — Core Frontend, Motion & 3D
  {
    id: 'react',
    name: 'React',
    kind: 'Frontend',
    does: 'powers interactive dashboards, bilingual SaaS UIs, and smooth component architecture.',
    mark: siReact.path,
    color: hex(siReact),
    projects: ['CareOs', 'ExoNeural', 'HANDOFF'],
    production: true,
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    kind: 'Full-Stack',
    does: 'drives App Router multi-tenant platforms with SSR, SEO, and React Query caching.',
    mark: siNextdotjs.path,
    color: hex(siNextdotjs),
    projects: ['HANDOFF', 'Web Apps'],
    production: true,
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    kind: 'Language',
    does: 'locks down API contracts, state stores, and complex 3D interaction code across the repo.',
    mark: siTypescript.path,
    color: hex(siTypescript),
    projects: ['HANDOFF', 'CareOs', 'CinemaVerse'],
    production: true,
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    kind: 'Language',
    does: 'handles real-time DOM work, WebGL shaders, interactive canvas effects, and app logic.',
    mark: siJavascript.path,
    color: '#d9a400',
    projects: ['FINDORA', 'CinemaVerse', 'Galactic Museum'],
    production: true,
  },
  {
    id: 'tailwindcss',
    name: 'Tailwind CSS',
    kind: 'Styling',
    does: 'builds consistent design tokens, mobile-first layouts, and RTL-safe spacing systems.',
    mark: siTailwindcss.path,
    color: hex(siTailwindcss),
    projects: ['CareOs', 'HANDOFF', 'Portfolio'],
    production: true,
  },
  {
    id: 'threejs',
    name: 'Three.js',
    kind: '3D WebGL',
    does: 'powers interactive 3D cinema seat viewers, orbit controls, and Mars Rover museums.',
    mark: siThreedotjs.path,
    color: hex(siThreedotjs),
    projects: ['CinemaVerse', 'Galactic Museum'],
    production: true,
  },
  {
    id: 'spline',
    name: 'Spline',
    kind: '3D Design',
    does: 'crafts lightweight interactive 3D scenes and product assets embedded straight into web UIs.',
    mark: SPLINE_MARK,
    color: '#1e3fd8',
    projects: ['3D Concepts', 'Hero Scenes'],
  },
  {
    id: 'webgl',
    name: 'WebGL / GLSL',
    kind: 'Shaders',
    does: 'runs custom fluid gradients, voxel ocean waves, and GPU-accelerated refraction lenses.',
    mark: siWebgl.path,
    color: hex(siWebgl),
    projects: ['Portfolio', 'CinemaVerse'],
    production: true,
  },
  {
    id: 'gsap',
    name: 'GSAP',
    kind: 'Motion',
    does: 'choreographs ScrollTrigger timelines, kinetic drawers, and 60fps camera motion.',
    mark: siGsap.path,
    color: '#0ae448',
    projects: ['Portfolio', 'Galactic Museum'],
    production: true,
  },
  {
    id: 'framer',
    name: 'Framer',
    kind: 'Design & Motion',
    does: 'prototypes interactive layouts, spring transitions, and polished micro-interactions fast.',
    mark: siFramer.path,
    color: hex(siFramer),
    projects: ['CareOs', 'Portfolio'],
    production: true,
  },
  {
    id: 'figma',
    name: 'Figma',
    kind: 'UI/UX Design',
    does: 'turns wireframes, components, and design specs into pixel-accurate production code.',
    mark: siFigma.path,
    color: hex(siFigma),
    projects: ['CareOs', 'HANDOFF', 'FINDORA'],
    production: true,
  },
  {
    id: 'blender',
    name: 'Blender',
    kind: '3D Modeling',
    does: 'optimizes meshes, lighting, and GLTF exports for fast real-time browser rendering.',
    mark: siBlender.path,
    color: hex(siBlender),
    projects: ['Galactic Museum', '3D Props'],
  },
  {
    id: 'flutter',
    name: 'Flutter',
    kind: 'Mobile',
    does: 'builds cross-platform mobile UIs with smooth real-time state from OrbScope training.',
    mark: siFlutter.path,
    color: hex(siFlutter),
    projects: ['OrbScope Academy'],
  },
  {
    id: 'dart',
    name: 'Dart',
    kind: 'Mobile Core',
    does: 'drives reactive widget trees and REST API integration inside Flutter mobile screens.',
    mark: siDart.path,
    color: hex(siDart),
    projects: ['OrbScope Academy'],
  },

  // Row 1 — Backend, Databases & Languages (CV)
  {
    id: 'django',
    name: 'Django REST',
    kind: 'Backend',
    does: 'runs multi-tenant RBAC permissions, invitations, auth flows, and clean REST APIs.',
    mark: siDjango.path,
    color: hex(siDjango),
    projects: ['HANDOFF', 'ITI Booking'],
    production: true,
  },
  {
    id: 'php',
    name: 'PHP 8',
    kind: 'Backend',
    does: 'powers the entire 21-module multi-tenant real-estate CRM with secure auth & APIs.',
    mark: siPhp.path,
    color: hex(siPhp),
    projects: ['FINDORA'],
    production: true,
  },
  {
    id: 'flask',
    name: 'Flask',
    kind: 'API & ML',
    does: 'serves NASA Kepler exoplanet ML inference pipelines cleanly to React frontends.',
    mark: siFlask.path,
    color: hex(siFlask),
    projects: ['ExoNeural', 'ITI Labs'],
    production: true,
  },
  {
    id: 'fastapi',
    name: 'FastAPI',
    kind: 'API & AI',
    does: 'delivers fast typed Python endpoints with JWT auth for AI healthcare workflows.',
    mark: siFastapi.path,
    color: hex(siFastapi),
    projects: ['CareOs'],
    production: true,
  },
  {
    id: 'python',
    name: 'Python',
    kind: 'Language',
    does: 'bridges backend APIs, data preprocessing, ML inference, and automation scripts.',
    mark: siPython.path,
    color: hex(siPython),
    projects: ['ExoNeural', 'HANDOFF', 'CareOs'],
    production: true,
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    kind: 'Database',
    does: 'anchors normalized relational schemas, foreign keys, and tenant-scoped queries.',
    mark: siPostgresql.path,
    color: hex(siPostgresql),
    projects: ['HANDOFF', 'ITI Booking'],
    production: true,
  },
  {
    id: 'mysql',
    name: 'MySQL',
    kind: 'Database',
    does: 'stores units, leads, HR roles, reports, and isolated agency datasets with fast joins.',
    mark: siMysql.path,
    color: hex(siMysql),
    projects: ['FINDORA'],
    production: true,
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    kind: 'NoSQL',
    does: 'fits flexible document schemas, rapid prototyping, and event-style records.',
    mark: siMongodb.path,
    color: hex(siMongodb),
    projects: ['Prototypes'],
  },
  {
    id: 'cplusplus',
    name: 'C / C++',
    kind: 'CS Core',
    does: 'sharpens algorithmic thinking, memory awareness, and low-level problem solving.',
    mark: siCplusplus.path,
    color: hex(siCplusplus),
    projects: ['CS50x', 'OTU'],
  },
  {
    id: 'html5',
    name: 'HTML5',
    kind: 'Semantics',
    does: 'ensures accessible structure, SEO-friendly prerendered output, and crisp forms.',
    mark: siHtml5.path,
    color: hex(siHtml5),
    projects: ['All Builds'],
    production: true,
  },
  {
    id: 'css',
    name: 'CSS3',
    kind: 'Layout',
    does: 'crafts fluid responsive grids, container queries, RTL rules, and smooth transitions.',
    mark: siCss.path,
    color: hex(siCss),
    projects: ['All Builds'],
    production: true,
  },
  {
    id: 'bootstrap',
    name: 'Bootstrap',
    kind: 'UI Kit',
    does: 'accelerates clean multi-page admin tables, modals, and responsive CRM dashboards.',
    mark: siBootstrap.path,
    color: hex(siBootstrap),
    projects: ['FINDORA', 'TAG SIS'],
    production: true,
  },
  {
    id: 'vite',
    name: 'Vite',
    kind: 'Build Tool',
    does: 'powers instant HMR dev servers and optimized client + SSR prerendered production builds.',
    mark: siVite.path,
    color: hex(siVite),
    projects: ['Portfolio', 'CareOs'],
    production: true,
  },

  // Row 2 — Cloud, Hosting, AI & Product Workflow
  {
    id: 'vercel',
    name: 'Vercel',
    kind: 'Cloud & Deploy',
    does: 'ships instant preview URLs, edge caching, serverless functions, and production deploys.',
    mark: siVercel.path,
    color: hex(siVercel),
    projects: ['CareOs', 'HANDOFF', 'Portfolio'],
    production: true,
  },
  {
    id: 'supabase',
    name: 'Supabase',
    kind: 'BaaS & Postgres',
    does: 'provides managed Postgres, auth, storage buckets, and real-time subscriptions.',
    mark: siSupabase.path,
    color: hex(siSupabase),
    projects: ['SaaS Builds'],
    production: true,
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    kind: 'CDN & Security',
    does: 'accelerates DNS, edge SSL, DDoS protection, and fast global asset delivery.',
    mark: siCloudflare.path,
    color: hex(siCloudflare),
    projects: ['Production Sites'],
  },
  {
    id: 'netlify',
    name: 'Netlify',
    kind: 'Hosting',
    does: 'deployed the live React frontend for NASA Space Apps ExoNeural.',
    mark: siNetlify.path,
    color: hex(siNetlify),
    projects: ['ExoNeural'],
    production: true,
  },
  {
    id: 'render',
    name: 'Render',
    kind: 'Backend Cloud',
    does: 'hosted the live Flask ML inference backend for NASA Space Apps ExoNeural.',
    mark: siRender.path,
    color: hex(siRender),
    projects: ['ExoNeural'],
    production: true,
  },
  {
    id: 'firebase',
    name: 'Firebase',
    kind: 'Cloud & Auth',
    does: 'speeds up auth, realtime sync, and mobile/web prototype launches.',
    mark: siFirebase.path,
    color: hex(siFirebase),
    projects: ['Mobile & Web Apps'],
  },
  {
    id: 'docker',
    name: 'Docker',
    kind: 'Containers',
    does: 'packages backend services and databases for predictable dev-to-prod environments.',
    mark: siDocker.path,
    color: hex(siDocker),
    projects: ['HANDOFF', 'APIs'],
  },
  {
    id: 'claude',
    name: 'Claude',
    kind: 'AI Workflow',
    does: 'accelerates architecture reviews, prompt engineering, debugging, and rapid prototyping.',
    mark: siClaude.path,
    color: hex(siClaude),
    projects: ['Daily Workflow'],
    production: true,
  },
  {
    id: 'git',
    name: 'Git',
    kind: 'Version Control',
    does: 'keeps clean feature branches, atomic commits, and reliable team history.',
    mark: siGit.path,
    color: hex(siGit),
    projects: ['All Builds'],
    production: true,
  },
  {
    id: 'github',
    name: 'GitHub',
    kind: 'Collaboration',
    does: 'hosts repos, pull requests, CI checks, and NASA Space Apps team collaboration.',
    mark: siGithub.path,
    color: hex(siGithub),
    projects: ['Galactic Museum', 'ExoNeural'],
    production: true,
    href: person.github,
    ctaLabel: 'Open GitHub',
  },
  {
    id: 'postman',
    name: 'Postman',
    kind: 'API Testing',
    does: 'tests REST contracts, JWT auth flows, error handling, and RBAC edge cases.',
    mark: siPostman.path,
    color: hex(siPostman),
    projects: ['HANDOFF', 'FINDORA', 'CareOs'],
    production: true,
  },
  {
    id: 'notion',
    name: 'Notion',
    kind: 'Docs & Specs',
    does: 'organizes PRDs, database schemas, sprint notes, and product roadmaps.',
    mark: siNotion.path,
    color: hex(siNotion),
    projects: ['Product Planning'],
  },
  {
    id: 'linear',
    name: 'Linear',
    kind: 'Issue Tracking',
    does: 'tracks features, bugs, and tight engineering sprints cleanly.',
    mark: siLinear.path,
    color: hex(siLinear),
    projects: ['Product Sprints'],
  },
  {
    id: 'discord',
    name: 'Discord',
    kind: 'Team Comms',
    does: 'coordinates hackathon teams, NASA Space Apps builds, and fast dev feedback.',
    mark: siDiscord.path,
    color: hex(siDiscord),
    projects: ['NASA Space Apps'],
  },
  {
    id: 'linux',
    name: 'Linux',
    kind: 'Environment',
    does: 'handles shell workflows, deployment servers, networking basics, and debugging.',
    mark: siLinux.path,
    color: hex(siLinux),
    projects: ['CS50x', 'Deployments'],
  },
];

const mod = (a: number, n: number) => ((a % n) + n) % n;

const capsuleMaps = new Map<string, string>();

function capsuleMap(w: number, h: number, pad: number, density: number) {
  const key = `${w}:${h}:${pad}:${density}`;
  const hit = capsuleMaps.get(key);
  if (hit !== undefined) return hit;
  const url = drawCapsuleMap(w, h, pad, density);
  capsuleMaps.set(key, url);
  return url;
}

function drawCapsuleMap(w: number, h: number, pad: number, density: number) {
  const W = Math.round((w + pad * 2) * density);
  const H = Math.round((h + pad * 2) * density);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const img = ctx.createImageData(W, H);
  const r = h / 2;
  const a = Math.max(0, w / 2 - r);
  const bevel = r * 0.46;
  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      const x = (px + 0.5) / density - pad - w / 2;
      const y = (py + 0.5) / density - pad - h / 2;
      const cx = Math.max(-a, Math.min(a, x));
      const dx = x - cx;
      const len = Math.hypot(dx, y) || 1;
      const d = len - r;
      let k = 0;
      if (d <= 0) {
        k = -d < bevel ? Math.pow(1 - -d / bevel, 2.6) : 0;
      } else if (d < pad * 0.8) {
        const t = d / (pad * 0.8);
        k = 1 - t * t * (3 - 2 * t);
      }
      const i = (py * W + px) * 4;
      img.data[i] = Math.round(128 - (dx / len) * k * 127);
      img.data[i + 1] = Math.round(128 - (y / len) * k * 127);
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

function useContainerWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const read = () => setW(Math.max(280, Math.round(el.clientWidth)));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export function StackGlassShowcase({
  tools = STACK_TOOLS,
  speed = 24,
}: {
  tools?: StackTool[];
  speed?: number;
}) {
  const reduce = useReducedMotion();
  const id = `stackglass${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const [box, W] = useContainerWidth<HTMLDivElement>(1280);
  const seen = useInView(box, { amount: 0.1 });

  const rowH = Math.round(Math.min(76, Math.max(54, W * 0.058)));
  const chipW = Math.round(rowH * 1.42);
  const gap = Math.round(rowH * 0.22);
  const step = chipW + gap;
  const rowGap = Math.round(rowH * 0.28);
  const padY = Math.round(rowH * 0.56);
  const H = rowH * 3 + rowGap * 2 + padY * 2;
  const rows = useMemo(() => [0, 1, 2].map((r) => tools.filter((_, i) => i % 3 === r)), [tools]);
  const rowY = (r: number) => padY + r * (rowH + rowGap);

  const Gh = Math.round(rowH * 1.88);
  const Gw = Math.round(Math.min(W * 0.48, Gh * 2.55));
  const pad = Math.round(Gh * 0.16);
  const M = 1.22;
  const iconSize = Math.round(rowH * 0.39);

  const [mapUrl, setMapUrl] = useState('');
  useEffect(() => {
    setMapUrl(capsuleMap(Gw, Gh, pad, 1.25));
  }, [Gw, Gh, pad]);

  const drift = [-1, 0.8, -1.12];
  const productionCount = useMemo(() => tools.filter((t) => t.production).length, [tools]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState(rows[1]?.[0]?.id ?? tools[0].id);

  const travel = useRef(0);
  const scrub = useRef(0);
  const scrubTarget = useRef<number | null>(null);
  const velocity = useRef(0);
  const dragging = useRef(false);
  const dragStart = useRef({ x: 0, base: 0, lastX: 0, lastT: 0 });
  const pressed = useRef({ x: 0, y: 0, t: 0, moved: false });
  const pace = useRef(1);
  const hover = useRef(false);
  const held = useRef(false);
  const light = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const focusedRef = useRef(focusId);

  const baseRefs = useRef<(SVGGElement | null)[]>([]);
  const litRefs = useRef<(SVGGElement | null)[]>([]);
  const lensRef = useRef<SVGGElement>(null);
  const copyRef = useRef<SVGGElement>(null);
  const rimRef = useRef<SVGLinearGradientElement>(null);
  const glintRef = useRef<SVGEllipseElement>(null);

  const offset = (r: number) => {
    const len = rows[r].length * step;
    return mod(drift[r] * travel.current + scrub.current, len) - len;
  };

  const paint = () => {
    const l = light.current;
    const gx = W / 2 + l.x * 10;
    const gy = H / 2 + l.y * 6;
    for (let r = 0; r < 3; r++) {
      const t = `translate(${offset(r)} ${rowY(r)})`;
      baseRefs.current[r]?.setAttribute('transform', t);
      litRefs.current[r]?.setAttribute('transform', t);
    }
    lensRef.current?.setAttribute('transform', `translate(${gx} ${gy})`);
    copyRef.current?.setAttribute('transform', `scale(${M}) translate(${-gx} ${-gy})`);
    const angle = (Math.atan2(l.y, l.x || 0.0001) * 180) / Math.PI + 135;
    rimRef.current?.setAttribute('gradientTransform', `rotate(${angle} 0.5 0.5)`);
    glintRef.current?.setAttribute('transform', `translate(${l.x * Gw * 0.12} 0)`);
  };

  const updateFocusedName = () => {
    const row = rows[1];
    if (!row?.length) return;
    const j = Math.round((W / 2 + light.current.x * 10 - offset(1) - chipW / 2) / step);
    const t = row[mod(j, row.length)];
    if (t && t.id !== focusedRef.current) {
      focusedRef.current = t.id;
      setFocusId(t.id);
    }
  };

  const latestRef = useRef({ paint, updateFocusedName });
  useLayoutEffect(() => {
    latestRef.current = { paint, updateFocusedName };
    paint();
  });

  useAnimationFrame((_, delta) => {
    if (!seen) return;
    const dt = Math.min(delta, 64) / 1000;

    const targetPace = held.current || dragging.current ? 0 : hover.current ? 0.24 : 1;
    pace.current += (targetPace - pace.current) * Math.min(1, dt * 4.5);

    if (!reduce && !dragging.current && scrubTarget.current === null) {
      travel.current += speed * pace.current * dt;
    }

    if (!dragging.current && scrubTarget.current === null && Math.abs(velocity.current) > 0.5) {
      scrub.current += velocity.current * dt;
      velocity.current *= Math.pow(0.06, dt);
    } else if (!dragging.current && scrubTarget.current === null) {
      velocity.current = 0;
    }

    if (scrubTarget.current !== null) {
      const diff = scrubTarget.current - scrub.current;
      if (Math.abs(diff) < 0.6) {
        scrub.current = scrubTarget.current;
        scrubTarget.current = null;
      } else {
        scrub.current += diff * Math.min(1, dt * 8.5);
      }
    }

    const l = light.current;
    l.x += (l.tx - l.x) * Math.min(1, dt * (reduce ? 50 : 6));
    l.y += (l.ty - l.y) * Math.min(1, dt * (reduce ? 50 : 6));

    latestRef.current.paint();
    latestRef.current.updateFocusedName();
  });

  const bringToCenter = (cx: number) => {
    velocity.current = 0;
    scrubTarget.current = scrub.current + (W / 2 - cx);
  };

  const findToolX = (tid: string) => {
    const r = rows.findIndex((row) => row.some((t) => t.id === tid));
    if (r < 0) return W / 2;
    const i = rows[r].findIndex((t) => t.id === tid);
    const len = rows[r].length * step;
    const x0 = offset(r) + i * step + chipW / 2;
    const k = Math.round((W / 2 - x0) / len);
    return x0 + k * len;
  };

  const openTool = (tid: string) => {
    held.current = true;
    bringToCenter(findToolX(tid));
    setSelectedId(tid);
  };

  const closeTool = () => {
    held.current = false;
    setSelectedId(null);
  };

  const toLocal = (e: { clientX: number; clientY: number }) => {
    const r = box.current!.getBoundingClientRect();
    const k = r.width / W;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  };

  const chipAt = (p: { x: number; y: number }) => {
    const r = [0, 1, 2].find((q) => p.y >= rowY(q) && p.y <= rowY(q) + rowH);
    if (r === undefined) return null;
    const rel = p.x - offset(r);
    if (mod(rel, step) > chipW) return null;
    return rows[r][mod(Math.floor(rel / step), rows[r].length)] ?? null;
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if (selectedId) {
      closeTool();
      return;
    }
    const p = toLocal(e);
    dragging.current = true;
    scrubTarget.current = null;
    velocity.current = 0;
    dragStart.current = { x: p.x, base: scrub.current, lastX: p.x, lastT: performance.now() };
    pressed.current = { x: p.x, y: p.y, t: performance.now(), moved: false };
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = toLocal(e);
    light.current.tx = Math.max(-1, Math.min(1, (p.x - W / 2) / (W / 2)));
    light.current.ty = Math.max(-1, Math.min(1, (p.y - H / 2) / (H / 2)));
    if (!dragging.current) return;
    const dx = p.x - dragStart.current.x;
    if (Math.abs(dx) > 6) pressed.current.moved = true;
    const now = performance.now();
    const dt = Math.max(8, now - dragStart.current.lastT) / 1000;
    velocity.current = (p.x - dragStart.current.lastX) / dt;
    dragStart.current.lastX = p.x;
    dragStart.current.lastT = now;
    scrub.current = dragStart.current.base + dx;
    latestRef.current.paint();
    latestRef.current.updateFocusedName();
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    try {
      (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore release errors
    }
    const dt = performance.now() - pressed.current.t;
    if (!pressed.current.moved && dt < 420) {
      const hit = chipAt(pressed.current);
      if (hit) openTool(hit.id);
    } else {
      velocity.current = Math.max(-900, Math.min(900, velocity.current));
    }
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (selectedId) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeTool();
      }
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      scrubTarget.current = scrub.current + (e.key === 'ArrowRight' ? -step : step);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openTool(focusedRef.current);
    }
  };

  const activeTool =
    (selectedId ? tools.find((t) => t.id === selectedId) : null) ??
    tools.find((t) => t.id === focusId) ??
    tools[0];
  const askedTool = selectedId ? tools.find((t) => t.id === selectedId) ?? null : null;
  const panelW = Math.min(400, W - 28);

  const renderRow = (r: number, glass: boolean) => {
    const list = rows[r];
    if (!list?.length) return null;
    const len = list.length * step;
    const times = Math.ceil((W + len * 2) / len);

    return Array.from({ length: times }, (_, k) =>
      list.map((t, i) => {
        const x = k * len + i * step;
        const shiftY = glass ? -rowH * 0.11 : 0;
        const fill = glass || t.production ? readableColor(t.color) : '#070b14';
        return (
          <g key={`${k}-${t.id}`} transform={`translate(${x} 0)`}>
            <rect
              x={0.5}
              y={0.5}
              width={chipW - 1}
              height={rowH - 1}
              rx={rowH * 0.24}
              fill={glass ? '#ffffff' : '#f8fafc'}
              stroke={glass ? '#cbd5e1' : '#e2e8f0'}
            />
            <path
              d={t.mark}
              transform={`translate(${chipW / 2 - iconSize / 2} ${rowH / 2 - iconSize / 2 + shiftY}) scale(${iconSize / 24})`}
              style={{ fill }}
              opacity={glass || t.production ? 0.96 : 0.36}
            />
            {glass && (
              <text
                x={chipW / 2}
                y={rowH / 2 + iconSize / 2 + shiftY + rowH * 0.21}
                textAnchor="middle"
                fontSize={rowH * 0.14}
                fontWeight={600}
                fill="#070b14"
                fillOpacity={0.86}
                letterSpacing="-0.015em"
              >
                {t.name}
              </text>
            )}
            {t.production && (
              <g transform={`translate(${chipW - rowH * 0.2} ${rowH * 0.2})`}>
                <circle r={rowH * 0.08} fill="#1e3fd8" />
                <path
                  d="M -2.6 0.1 L -0.8 1.9 L 2.7 -1.7"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  transform={`scale(${rowH / 70})`}
                />
              </g>
            )}
          </g>
        );
      }),
    );
  };

  return (
    <div className="relative w-full overflow-x-clip py-8 sm:py-12 text-center">
      {/* Section Header */}
      <div className="mx-auto max-w-2xl px-5">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#f8fafc] px-3.5 py-1 font-mono text-[11px] text-[#475569] shadow-[inset_0_0_0_1px_#e2e8f0]">
          <span className="size-1.5 rounded-full bg-[#1e3fd8]" />
          <span className="font-semibold text-[#070b14] tabular-nums">{productionCount}</span>
          of {tools.length} tools &amp; integrations shipped
        </span>

        <h3 className="mt-5 font-display text-[clamp(1.75rem,3.6vw,3rem)] font-medium leading-[1.06] tracking-[-0.035em] text-[#070b14]">
          Plugs into the stack{' '}
          <span className="text-[#64748b]">I design, build &amp; ship with.</span>
        </h3>

        <p className="mx-auto mt-3 max-w-lg text-xs sm:text-sm leading-relaxed text-[#526077]">
          Code, 3D, design, cloud, and AI workflow tools — drag the rows across the lens or click
          any icon to inspect it.
        </p>
      </div>

      {/* Interactive Full-Bleed Liquid-Glass Refraction Lens Marquee */}
      <div
        ref={box}
        tabIndex={0}
        role="group"
        aria-label={`Tech stack and tools marquee. ${activeTool.name} is under the glass lens. Drag or press arrow keys to scrub, Enter to inspect.`}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onFocus={() => {
          hover.current = true;
        }}
        onBlur={() => {
          hover.current = false;
        }}
        onPointerEnter={() => {
          hover.current = true;
        }}
        onPointerLeave={(e) => {
          hover.current = false;
          light.current.tx = 0;
          light.current.ty = 0;
          onPointerUp(e);
        }}
        className={`relative mt-7 w-full sm:mt-10 touch-pan-y select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e3fd8] ${
          selectedId ? '' : 'cursor-grab active:cursor-grabbing'
        }`}
        style={{ height: H }}
      >
        <svg
          aria-hidden="true"
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          className="absolute inset-0 block"
          style={{
            maskImage:
              'linear-gradient(to right, transparent, black 9%, black 91%, transparent)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent, black 9%, black 91%, transparent)',
          }}
        >
          <defs>
            <clipPath id={`${id}-clip`}>
              <rect x={-Gw / 2} y={-Gh / 2} width={Gw} height={Gh} rx={Gh / 2} />
            </clipPath>
            <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={Math.max(3, Gh * 0.1)} />
            </filter>
            <filter id={`${id}-edge`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={1.6} />
            </filter>
            {mapUrl && (
              <filter
                id={`${id}-glass`}
                filterUnits="userSpaceOnUse"
                primitiveUnits="userSpaceOnUse"
                x={-Gw / 2 - pad}
                y={-Gh / 2 - pad}
                width={Gw + pad * 2}
                height={Gh + pad * 2}
                colorInterpolationFilters="sRGB"
              >
                <feImage
                  href={mapUrl}
                  x={-Gw / 2 - pad}
                  y={-Gh / 2 - pad}
                  width={Gw + pad * 2}
                  height={Gh + pad * 2}
                  preserveAspectRatio="none"
                  result="map"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="map"
                  scale={Gh * 0.25}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="r0"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="map"
                  scale={Gh * 0.262}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="g0"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="map"
                  scale={Gh * 0.274}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="b0"
                />
                <feColorMatrix
                  in="r0"
                  type="matrix"
                  values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                  result="r"
                />
                <feColorMatrix
                  in="g0"
                  type="matrix"
                  values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                  result="g"
                />
                <feColorMatrix
                  in="b0"
                  type="matrix"
                  values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                  result="b"
                />
                <feBlend in="r" in2="g" mode="screen" result="rg" />
                <feBlend in="rg" in2="b" mode="screen" />
              </filter>
            )}
            <radialGradient id={`${id}-glint`} cx="0.5" cy="0" r="0.8">
              <stop offset="0" stopColor="white" stopOpacity={0.9} />
              <stop offset="1" stopColor="white" stopOpacity={0} />
            </radialGradient>
            <linearGradient id={`${id}-rim`} ref={rimRef} x1="0" y1="0.5" x2="1" y2="0.5">
              <stop offset="0" stopColor="#ffffff" stopOpacity={0.98} />
              <stop offset="0.35" stopColor="#38bdf8" stopOpacity={0.18} />
              <stop offset="0.65" stopColor="#1e3fd8" stopOpacity={0.12} />
              <stop offset="1" stopColor="#ffffff" stopOpacity={0.7} />
            </linearGradient>
          </defs>

          {[0, 1, 2].map((r) => (
            <g
              key={r}
              transform={`translate(${-rows[r].length * step} ${rowY(r)})`}
              ref={(el) => {
                baseRefs.current[r] = el;
              }}
            >
              {renderRow(r, false)}
            </g>
          ))}

          <g
            ref={lensRef}
            transform={`translate(${W / 2} ${H / 2})`}
            className="transition-opacity duration-300"
            opacity={selectedId ? 0 : 1}
          >
            <rect
              x={-Gw / 2 + Gh * 0.08}
              y={-Gh / 2 + Gh * 0.16}
              width={Gw - Gh * 0.16}
              height={Gh}
              rx={Gh / 2}
              fill="#070b14"
              opacity={0.18}
              filter={`url(#${id}-soft)`}
            />
            <g clipPath={`url(#${id}-clip)`}>
              <g filter={mapUrl ? `url(#${id}-glass)` : undefined}>
                <rect
                  x={-Gw / 2 - pad}
                  y={-Gh / 2 - pad}
                  width={Gw + pad * 2}
                  height={Gh + pad * 2}
                  fill="#ffffff"
                />
                <g
                  ref={copyRef}
                  transform={`scale(${M}) translate(${-W / 2} ${-H / 2})`}
                >
                  {[0, 1, 2].map((r) => (
                    <g
                      key={r}
                      transform={`translate(${-rows[r].length * step} ${rowY(r)})`}
                      ref={(el) => {
                        litRefs.current[r] = el;
                      }}
                    >
                      {renderRow(r, true)}
                    </g>
                  ))}
                </g>
              </g>
              <rect
                x={-Gw / 2}
                y={-Gh / 2}
                width={Gw}
                height={Gh}
                rx={Gh / 2}
                fill="#38bdf8"
                opacity={0.045}
              />
              <ellipse
                ref={glintRef}
                cy={-Gh * 0.36}
                rx={Gw * 0.4}
                ry={Gh * 0.24}
                fill={`url(#${id}-glint)`}
                opacity={0.62}
              />
              <rect
                x={-Gw / 2 + 1.5}
                y={-Gh / 2 + 1.5}
                width={Gw - 3}
                height={Gh - 3}
                rx={Gh / 2 - 1.5}
                fill="none"
                stroke="#070b14"
                strokeOpacity={0.09}
                strokeWidth={3}
                filter={`url(#${id}-edge)`}
              />
            </g>
            <rect
              x={-Gw / 2 + 0.75}
              y={-Gh / 2 + 0.75}
              width={Gw - 1.5}
              height={Gh - 1.5}
              rx={Gh / 2 - 0.75}
              fill="none"
              stroke={`url(#${id}-rim)`}
              strokeWidth={1.6}
            />
            <rect
              x={-Gw / 2 - 0.5}
              y={-Gh / 2 - 0.5}
              width={Gw + 1}
              height={Gh + 1}
              rx={Gh / 2 + 0.5}
              fill="none"
              stroke="#070b14"
              strokeOpacity={0.14}
            />
          </g>
        </svg>

        {/* Glass Morph Detail Popover on Chip Click */}
        <AnimatePresence>
          {askedTool && (
            <motion.div
              key="detail-card"
              role="dialog"
              aria-label={`${askedTool.name} details`}
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute left-1/2 top-1/2 z-20 overflow-hidden text-left shadow-[0_0_0_1px_rgba(203,213,225,0.9),inset_0_1px_0_rgba(255,255,255,0.9),0_30px_60px_-24px_rgba(7,11,20,0.32)] backdrop-blur-xl"
              style={{
                x: '-50%',
                y: '-50%',
                background: 'rgba(255, 255, 255, 0.9)',
              }}
              initial={{ width: Gw, height: Gh, borderRadius: Gh / 2, opacity: 0.45 }}
              animate={{ width: panelW, height: 'auto', borderRadius: 24, opacity: 1 }}
              exit={{ width: Gw, height: Gh, borderRadius: Gh / 2, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            >
              <div className="p-5" style={{ width: panelW }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-[0_0_0_1px_#e2e8f0,0_2px_6px_rgba(7,11,20,0.06)]">
                      <svg aria-hidden="true" width={22} height={22} viewBox="0 0 24 24">
                        <path d={askedTool.mark} style={{ fill: readableColor(askedTool.color) }} />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-semibold text-[#070b14]">
                        {askedTool.name}
                      </p>
                      <p className="truncate font-mono text-[11px] text-[#64748b]">
                        {askedTool.kind}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={closeTool}
                    aria-label="Close details"
                    className="flex size-8 items-center justify-center rounded-full border border-[#e2e8f0] bg-white text-[#475569] transition-colors hover:border-[#1e3fd8] hover:text-[#1e3fd8] cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <p className="mt-4 text-xs sm:text-sm leading-relaxed text-[#475569]">
                  <span className="font-semibold text-[#070b14]">{askedTool.name}</span>{' '}
                  {askedTool.does}
                </p>

                <div className="mt-4 border-t border-[#e2e8f0] pt-3.5">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#64748b]">
                    Used in
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {askedTool.projects.map((p) => (
                      <span
                        key={p}
                        className="inline-flex items-center gap-1 rounded-full bg-[#eff6ff] px-2.5 py-0.5 font-mono text-[11px] text-[#1e3fd8]"
                      >
                        <Check className="size-3" />
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeTool}
                    className="rounded-full px-3.5 py-1.5 text-xs font-medium text-[#475569] hover:text-[#070b14] cursor-pointer"
                  >
                    Close
                  </button>
                  {askedTool.href ? (
                    <a
                      href={askedTool.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#070b14] px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#1e3fd8]"
                    >
                      {askedTool.ctaLabel ?? `Open ${askedTool.name}`}
                      <ExternalLink className="size-3.5" />
                    </a>
                  ) : (
                    <Link
                      to="/work"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#070b14] px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#1e3fd8]"
                    >
                      See work
                      <ArrowRight className="size-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Live Focused Tool Readout */}
      <div className="mx-auto mt-6 grid min-h-[44px] max-w-lg px-5" aria-live="polite">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.p
            key={activeTool.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="col-start-1 row-start-1 text-xs sm:text-sm leading-relaxed text-[#526077]"
          >
            <span className="font-semibold text-[#070b14]">{activeTool.name}</span>
            <span className="text-[#94a3b8]">
              {' '}
              · {activeTool.production ? 'Production' : activeTool.kind} ·{' '}
            </span>
            {activeTool.does}
          </motion.p>
        </AnimatePresence>
      </div>

      <Link
        to="/work"
        className="group mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#1e3fd8] transition-colors hover:text-[#070b14]"
      >
        Explore all shipped projects
        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}
