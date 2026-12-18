export type ProjectCategory = 'Full-Stack' | '3D & WebGL' | 'AI & Space';

export type Project = {
  id: string;
  number: string;
  name: string;
  subtitle: string;
  category: ProjectCategory;
  status: string;
  description: string;
  role: string;
  technologies: string[];
  features: string[];
  highlight: string;
  visualTheme: 'handoff' | 'findora' | 'cinemaverse' | 'galactic' | 'exoneural' | 'careos';
  imageSrc?: string;
  metrics: { label: string; value: string }[];
  githubUrl: string | null;
  liveUrl: string | null;
};

export const projects: Project[] = [
  {
    id: 'handoff',
    number: '01',
    name: 'HANDOFF',
    subtitle: 'Freelance & Agency Work Approval SaaS',
    category: 'Full-Stack',
    status: 'Working Backend & SaaS',
    description:
      'A multi-tenant SaaS built to replace scattered WhatsApp threads and Drive folders with a structured approval workflow for freelancers and creative agencies.',
    role:
      'Architected the full-stack system from schema to UI: Django REST API with PostgreSQL multi-tenant isolation, RBAC permissions, invitation flows, and a Next.js + TypeScript frontend powered by React Query.',
    technologies: ['Django REST', 'PostgreSQL', 'Next.js', 'TypeScript', 'React Query', 'RBAC'],
    features: [
      'Multi-tenant workspace architecture with strict data isolation',
      'Role-Based Access Control (Owner, Team, Client reviewer)',
      'Email invitation system & token-based onboarding',
      'Versioned deliverable submissions and approval states',
      'Optimistic cache updates via TanStack React Query',
    ],
    highlight: 'Real, working Django REST + PostgreSQL backend engineered for multi-tenant agency workflows.',
    visualTheme: 'handoff',
    imageSrc: '/projects/handoff.jpg',
    metrics: [
      { label: 'Architecture', value: 'Multi-Tenant' },
      { label: 'Security', value: 'RBAC + Invites' },
      { label: 'Stack', value: 'DRF + Next.js' },
    ],
    githubUrl: 'https://github.com/AmrSamy227',
    liveUrl: null,
  },
  {
    id: 'findora',
    number: '02',
    name: 'FINDORA',
    subtitle: 'Multi-Tenant Real Estate CRM',
    category: 'Full-Stack',
    status: 'Independent Build',
    description:
      'A comprehensive 21-page multi-tenant real estate CRM engineered independently in PHP and MySQL — uniting Command Center analytics, projects, units, HR roles, reports, and interactive maps.',
    role:
      'Sole developer responsible for relational database modeling, backend business logic, RBAC, REST endpoints, interactive mapping, reporting, and responsive light/dark UI across all 21 pages.',
    technologies: ['PHP 8', 'MySQL', 'JavaScript', 'Maps', 'RBAC', 'Dark / Light'],
    features: [
      '21 interconnected CRM modules & executive Command Center',
      'Multi-tenant agency isolation with granular HR & role permissions',
      'Projects, units, leads, and deal pipeline management',
      'Interactive property maps & financial reports',
      'Persistent Light and Dark theme system',
    ],
    highlight: '100% independently built 21-page SaaS CRM from database design to UI polish.',
    visualTheme: 'findora',
    imageSrc: '/projects/findora.jpg',
    metrics: [
      { label: 'Pages', value: '21 Modules' },
      { label: 'Ownership', value: '100% Solo' },
      { label: 'Themes', value: 'Light & Dark' },
    ],
    githubUrl: 'https://github.com/AmrSamy227/Findora-CRM-Final-Touch',
    liveUrl: null,
  },
  {
    id: 'cinemaverse',
    number: '03',
    name: 'CinemaVerse',
    subtitle: '3D Egyptian Cinema Booking Platform',
    category: '3D & WebGL',
    status: 'Commercial Product',
    description:
      'An Egyptian cinema booking platform featuring an interactive 3D Three.js seat viewer — with VOX MAX and IMAX halls reconstructed from real seat maps, 360° orbit, smart best-seat recommendations, seat comparison, and Arabic RTL support.',
    role:
      'Leading product engineering and 3D WebGL hall reconstruction using Three.js, building real-time camera orbit controls, seat sightline evaluation, comparison views, and full RTL booking UX.',
    technologies: ['Three.js', 'React', 'TypeScript', 'WebGL', 'RTL Arabic', 'Tailwind CSS'],
    features: [
      'VOX MAX & IMAX halls modeled from real-world seat maps',
      'Smooth 360° camera orbit & seat-view perspective preview',
      'Best-seat recommendation engine & side-by-side comparison',
      'Native Arabic RTL layout & responsive booking flow',
      'Real-time seat selection state and pricing breakdown',
    ],
    highlight: 'Commercial-grade 3D cinema experience built from real Egyptian hall layouts.',
    visualTheme: 'cinemaverse',
    imageSrc: '/projects/cinemaverse.jpg',
    metrics: [
      { label: 'Halls', value: 'VOX MAX & IMAX' },
      { label: 'Viewer', value: '360° Three.js' },
      { label: 'Locale', value: 'Arabic RTL' },
    ],
    githubUrl: 'https://github.com/AmrSamy227',
    liveUrl: null,
  },
  {
    id: 'galactic-museum',
    number: '04',
    name: 'Galactic Museum',
    subtitle: 'NASA Space Apps 2026 · 3D Experience',
    category: '3D & WebGL',
    status: 'NASA Space Apps 2026',
    description:
      'Built for the NASA Space Apps 2026 challenge "Abandoned but not Forgotten" — an interactive Three.js museum experience spotlighting the Mars Rover and Ingenuity helicopter with atmospheric 3D exploration.',
    role:
      'Primary developer leading the Three.js scene, camera choreography, interactive rover/Ingenuity inspection, and frontend architecture while teammates supported deployment and GitHub workflow.',
    technologies: ['Three.js', 'React', 'WebGL', 'Space Data', 'Framer Motion'],
    features: [
      'Interactive 3D Mars Rover & Ingenuity helicopter exhibits',
      'Atmospheric space lighting and orbital camera transitions',
      'Storytelling plaques honoring abandoned NASA missions',
      'Optimized WebGL rendering for smooth browser exploration',
    ],
    highlight: 'Primary developer for NASA Space Apps 2026 — "Abandoned but not Forgotten" challenge.',
    visualTheme: 'galactic',
    imageSrc: '/projects/galactic-museum.jpg',
    metrics: [
      { label: 'Event', value: 'Space Apps 26' },
      { label: 'Role', value: 'Lead Dev' },
      { label: 'Engine', value: 'Three.js 3D' },
    ],
    githubUrl: 'https://github.com/AmrSamy227',
    liveUrl: null,
  },
  {
    id: 'exoneural',
    number: '05',
    name: 'ExoNeural',
    subtitle: 'NASA Space Apps Cairo 2025 · AI Platform',
    category: 'AI & Space',
    status: 'Galactic Problem Solver',
    description:
      'An AI-powered exoplanet detection platform created for NASA Space Apps Cairo 2025 using the NASA Kepler dataset, connecting a responsive React frontend to a Flask machine-learning inference backend.',
    role:
      'Built the interactive React frontend, connected it to the Flask ML prediction API, designed data visualization flows for planetary candidates, and collaborated on live deployment.',
    technologies: ['React.js', 'Flask', 'Python', 'Machine Learning', 'NASA Kepler'],
    features: [
      'Real-time exoplanet candidate testing via Flask ML API',
      'Built on NASA Kepler astronomical transit observations',
      'Clean interactive scoring and prediction visualizations',
      'Awarded Galactic Problem Solver certificate',
    ],
    highlight: 'Awarded the "Galactic Problem Solver" certificate at NASA Space Apps Cairo 2025.',
    visualTheme: 'exoneural',
    imageSrc: '/projects/exoneural.jpg',
    metrics: [
      { label: 'Award', value: 'Problem Solver' },
      { label: 'Backend', value: 'Flask + ML' },
      { label: 'Dataset', value: 'NASA Kepler' },
    ],
    githubUrl: 'https://github.com/YounesElshafi/ExoNeural/tree/main',
    liveUrl: 'https://exoneuralapp2.netlify.app/',
  },
  {
    id: 'careos',
    number: '06',
    name: 'SMAP (CareOs)',
    subtitle: 'Bilingual AI Healthcare Platform',
    category: 'AI & Space',
    status: 'Live on Vercel',
    description:
      'A bilingual Arabic/English healthcare platform connecting patients, doctors, and clinics through appointment scheduling and AI-powered preliminary diagnosis workflows.',
    role:
      'Led frontend development in React 18 & TypeScript, implemented bilingual UX, integrated FastAPI REST endpoints with JWT authentication, and wired appointment and AI symptom modules.',
    technologies: ['React 18', 'TypeScript', 'FastAPI', 'Zustand', 'Tailwind CSS'],
    features: [
      'Full Arabic & English bilingual experience',
      'Patient, doctor, and clinic portal views',
      'Smart appointment booking & JWT auth flows',
      'AI-powered preliminary diagnosis integration',
    ],
    highlight: 'Live bilingual healthcare platform deployed on Vercel.',
    visualTheme: 'careos',
    imageSrc: '/projects/careos.jpg',
    metrics: [
      { label: 'Languages', value: 'AR / EN' },
      { label: 'Auth', value: 'JWT REST' },
      { label: 'Status', value: 'Live Demo' },
    ],
    githubUrl: 'https://github.com/AmrSamy227/SMAP-Project',
    liveUrl: 'https://smap-project.vercel.app/',
  },
];
