export type ServicePreviewKind = 'saas' | 'webgl' | 'backend' | 'crm' | 'ai' | 'rtl';

export interface ServiceDetail {
  id: string;
  slug: string;
  number: string;
  shortCategory: string;
  title: string;
  tagline: string;
  summary: string;
  description: string;
  tags: string[];
  deliverables: string[];
  outcomes: { value: string; label: string }[];
  process: { step: string; title: string; detail: string }[];
  stack: string[];
  relatedProjectIds: string[];
  previewKind: ServicePreviewKind;
}

export const serviceDetails: ServiceDetail[] = [
  {
    id: 'saas',
    slug: 'fullstack-saas',
    number: '01',
    shortCategory: 'Product',
    title: 'Full-Stack SaaS & Multi-Tenancy',
    tagline: 'From normalized schemas to production Next.js & TypeScript interfaces.',
    summary:
      'Multi-tenant workspaces engineered with strict data isolation, role-based access control, and fast optimistic UIs.',
    description:
      'I build complete SaaS platforms from the database up — modeling tenant boundaries in PostgreSQL, exposing clean Django REST APIs with RBAC and token invitations, and pairing them with responsive Next.js / TypeScript frontends powered by React Query.',
    tags: [
      'Django REST',
      'Next.js & TypeScript',
      'Multi-Tenant RBAC',
      'React Query',
      'Token Invitations',
    ],
    deliverables: [
      'Multi-tenant PostgreSQL schema & migration strategy',
      'Django REST API with role-based permissions & audit logs',
      'Token-based email invitation & onboarding flows',
      'Type-safe Next.js / React frontend with React Query caching',
      'Production deployment checklist & API documentation',
    ],
    outcomes: [
      { value: '100%', label: 'Tenant Isolation' },
      { value: 'RBAC', label: 'Owner · Team · Client' },
      { value: 'DRF', label: 'Structured REST Contracts' },
    ],
    process: [
      {
        step: '01',
        title: 'Domain & Tenant Modeling',
        detail: 'Define workspaces, roles, permissions, and approval state machines before writing endpoints.',
      },
      {
        step: '02',
        title: 'API & Auth Layer',
        detail: 'Build serializers, permission classes, token invites, and reliable validation with PostgreSQL.',
      },
      {
        step: '03',
        title: 'Product UI & Cache',
        detail: 'Wire Next.js + TypeScript views with optimistic updates, loading skeletons, and clean error states.',
      },
    ],
    stack: ['Django REST', 'PostgreSQL', 'Next.js', 'TypeScript', 'React Query', 'Tailwind CSS'],
    relatedProjectIds: ['handoff', 'findora'],
    previewKind: 'saas',
  },
  {
    id: 'webgl',
    slug: 'interactive-3d-webgl',
    number: '02',
    shortCategory: '3D Web',
    title: 'Interactive 3D & WebGL',
    tagline: 'Real-time Three.js environments and custom GLSL shaders tuned for 60fps.',
    summary:
      'Immersive browser experiences — from real-map 3D cinema halls to interactive NASA space exhibits.',
    description:
      'I turn static screens into spatial products using Three.js, WebGL2, and custom GLSL shaders. Whether reconstructing real-world VOX MAX & IMAX cinema halls with 360° orbit controls or staging the Mars Rover in an atmospheric museum, performance and clarity stay first.',
    tags: [
      'Three.js Scenes',
      '360° Cinema Halls',
      'Custom GLSL Shaders',
      'Orbital Cameras',
      '60fps WebGL2',
    ],
    deliverables: [
      'Custom Three.js scene setup, lighting & camera choreography',
      'Smooth 360° orbit controls & perspective seat/point previews',
      'Interactive GLSL shader backgrounds with mouse & click response',
      'Real-world coordinate mapping & raycast hover interactions',
      'Mobile-friendly fallback & reduced-motion compliance',
    ],
    outcomes: [
      { value: '60fps', label: 'Target Frame Budget' },
      { value: '360°', label: 'Interactive Orbit Control' },
      { value: 'GLSL', label: 'Custom WebGL2 Shaders' },
    ],
    process: [
      {
        step: '01',
        title: 'Spatial Blueprint',
        detail: 'Translate real venue maps or product concepts into clean 3D geometry and camera paths.',
      },
      {
        step: '02',
        title: 'Lighting & Shaders',
        detail: 'Tune atmosphere, depth, and custom shader uniforms without bloating GPU frame time.',
      },
      {
        step: '03',
        title: 'UI Synchronization',
        detail: 'Connect React state, selection sidebars, and recommendations seamlessly to the 3D scene.',
      },
    ],
    stack: ['Three.js', 'WebGL2', 'GLSL Shaders', 'React', 'TypeScript', 'Framer Motion'],
    relatedProjectIds: ['cinemaverse', 'galactic-museum'],
    previewKind: 'webgl',
  },
  {
    id: 'backend',
    slug: 'backend-apis-databases',
    number: '03',
    shortCategory: 'Backend',
    title: 'Backend APIs & Databases',
    tagline: 'Clean relational modeling, predictable REST contracts, and fast queries.',
    summary:
      'Production-ready backends in Django REST, FastAPI, Flask, and PHP 8 backed by PostgreSQL & MySQL.',
    description:
      'Every reliable product starts beneath the interface. I design normalized schemas, indexes, JWT/session authentication flows, and well-structured REST endpoints that make frontend integration effortless and future scaling predictable.',
    tags: [
      'PostgreSQL',
      'MySQL Modeling',
      'FastAPI & Flask',
      'JWT Authentication',
      'REST Contracts',
    ],
    deliverables: [
      'Normalized ERD & relational database schema design',
      'REST APIs with consistent pagination, filtering & error schemas',
      'JWT & session-based authentication with secure role guards',
      'Query optimization, indexing & N+1 prevention',
      'Clean Postman / OpenAPI endpoint contracts',
    ],
    outcomes: [
      { value: 'SQL', label: 'PostgreSQL & MySQL' },
      { value: 'JWT', label: 'Token Auth & Guards' },
      { value: 'REST', label: 'Clean JSON Contracts' },
    ],
    process: [
      {
        step: '01',
        title: 'Data Contracts First',
        detail: 'Map entities, constraints, foreign keys, and access rules before writing controllers.',
      },
      {
        step: '02',
        title: 'Endpoint Architecture',
        detail: 'Implement modular services, serializers, validation layers, and status-code consistency.',
      },
      {
        step: '03',
        title: 'Performance Tuning',
        detail: 'Profile slow queries, add targeted indexes, and stress-test real edge cases.',
      },
    ],
    stack: ['Django REST', 'FastAPI', 'Flask', 'PHP 8', 'PostgreSQL', 'MySQL'],
    relatedProjectIds: ['handoff', 'findora', 'careos'],
    previewKind: 'backend',
  },
  {
    id: 'crm',
    slug: 'crm-enterprise-systems',
    number: '04',
    shortCategory: 'Systems',
    title: 'CRM & Enterprise Systems',
    tagline: 'Multi-module operational hubs that replace scattered spreadsheets.',
    summary:
      'Custom CRMs featuring command centers, unit pipelines, HR roles, reports, and interactive maps.',
    description:
      'Built from hands-on solo experience shipping a 21-page multi-tenant Real Estate CRM in PHP 8 & MySQL. I architect complex dashboards that keep teams aligned across leads, inventory, permissions, financial reports, and light/dark operational themes.',
    tags: [
      'PHP 8 Architecture',
      '21+ Module Suites',
      'Command Centers',
      'Interactive Maps',
      'Role Pipelines',
    ],
    deliverables: [
      'Executive Command Center with live KPIs & quick actions',
      'Multi-tenant inventory, projects, leads & deal pipeline modules',
      'Granular HR & staff role permissions matrix',
      'Interactive map views & exportable operational reports',
      'Persistent Light & Dark theme modes for long shifts',
    ],
    outcomes: [
      { value: '21+', label: 'Interconnected Modules' },
      { value: 'Solo', label: 'Full Architecture Proof' },
      { value: '2×', label: 'Light & Dark Modes' },
    ],
    process: [
      {
        step: '01',
        title: 'Workflow Audit',
        detail: 'Consolidate disconnected sheets, chats, and approvals into one clear operational flow.',
      },
      {
        step: '02',
        title: 'Modular Build',
        detail: 'Ship tightly scoped modules sharing unified auth, theming, and reporting primitives.',
      },
      {
        step: '03',
        title: 'Operator Polish',
        detail: 'Optimize table filtering, form ergonomics, and visual clarity for daily team use.',
      },
    ],
    stack: ['PHP 8', 'MySQL', 'JavaScript', 'Interactive Maps', 'RBAC', 'Dark / Light UI'],
    relatedProjectIds: ['findora', 'handoff'],
    previewKind: 'crm',
  },
  {
    id: 'ai',
    slug: 'ai-space-data-platforms',
    number: '05',
    shortCategory: 'AI & Data',
    title: 'AI & Space Data Platforms',
    tagline: 'Turning Python ML models and scientific datasets into usable web apps.',
    summary:
      'Connecting trained ML inference APIs to clear, responsive interfaces — proven at NASA Space Apps 2025 & 2026.',
    description:
      'Models only create impact when people can inspect and trust them. I bridge Flask/FastAPI inference endpoints with interactive scoring interfaces, telemetry displays, and clear scientific storytelling built for real datasets like NASA Kepler.',
    tags: [
      'ML Inference APIs',
      'NASA Kepler Data',
      'Diagnostic Flows',
      'Python Pipelines',
      'Telemetry UI',
    ],
    deliverables: [
      'Flask or FastAPI wrapper for trained Python ML models',
      'Interactive input forms & confidence scoring visualizations',
      'Structured error handling & graceful fallback states',
      'Bilingual diagnostic & explanation user flows',
      'Live cloud deployment with frontend-backend CORS & env setup',
    ],
    outcomes: [
      { value: '2×', label: 'NASA Space Apps' },
      { value: 'Award', label: 'Galactic Problem Solver' },
      { value: 'Live', label: 'Deployed ML Demos' },
    ],
    process: [
      {
        step: '01',
        title: 'Model Contract',
        detail: 'Standardize feature inputs, output probabilities, and latency expectations with the ML pipeline.',
      },
      {
        step: '02',
        title: 'Inference API',
        detail: 'Wrap preprocessing and prediction cleanly inside Flask or FastAPI endpoints.',
      },
      {
        step: '03',
        title: 'Explainable UI',
        detail: 'Present results visually with clear confidence indicators and guided exploration.',
      },
    ],
    stack: ['Python', 'Flask', 'FastAPI', 'React', 'TypeScript', 'NASA Open Data'],
    relatedProjectIds: ['exoneural', 'careos', 'galactic-museum'],
    previewKind: 'ai',
  },
  {
    id: 'rtl',
    slug: 'motion-arabic-rtl',
    number: '06',
    shortCategory: 'Design & RTL',
    title: 'Motion Systems & Arabic RTL',
    tagline: 'Studio-grade frontend craft engineered for both English and Arabic users.',
    summary:
      'Native bilingual AR/EN interfaces, accessible component libraries, and disciplined 60fps Framer Motion.',
    description:
      'Great software feels effortless in every language. I craft responsive design systems with Tailwind CSS v4, shadcn patterns, zero-shift Arabic RTL typography, and purposeful micro-interactions that guide attention without clutter.',
    tags: [
      'Native AR / EN RTL',
      'Framer Motion',
      'Tailwind v4',
      'shadcn/ui Systems',
      'Accessible UX',
    ],
    deliverables: [
      'Bidirectional LTR / RTL layout architecture with zero layout shift',
      'Reusable component tokens & accessible keyboard/focus states',
      'Signature Framer Motion transitions & scroll-linked reveals',
      'Responsive grid tuning from 360px mobile to wide desktop',
      'Static prerendering & Core Web Vitals optimization',
    ],
    outcomes: [
      { value: 'AR/EN', label: 'Native Bilingual RTL' },
      { value: '60fps', label: 'Spring Motion System' },
      { value: 'SSR', label: 'Prerendered Delivery' },
    ],
    process: [
      {
        step: '01',
        title: 'System Tokens',
        detail: 'Establish typography scale, spacing rhythm, semantic colors, and directional rules.',
      },
      {
        step: '02',
        title: 'Component Craft',
        detail: 'Build composable, accessible React primitives that stay consistent across pages.',
      },
      {
        step: '03',
        title: 'Motion Choreography',
        detail: 'Add subtle entrance, hover, and page transitions honoring prefers-reduced-motion.',
      },
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS v4', 'Framer Motion', 'shadcn/ui', 'RTL CSS'],
    relatedProjectIds: ['cinemaverse', 'careos'],
    previewKind: 'rtl',
  },
];

export function getServiceBySlug(slug: string): ServiceDetail | undefined {
  return serviceDetails.find((service) => service.slug === slug);
}
