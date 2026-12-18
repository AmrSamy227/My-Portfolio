export type ArchNode = {
  id: string;
  layer: string;
  title: string;
  tech: string;
  detail: string;
};

export type ProjectArchitecture = {
  id: string;
  name: string;
  summary: string;
  nodes: ArchNode[];
};

export const projectArchitectures: ProjectArchitecture[] = [
  {
    id: 'handoff',
    name: 'HANDOFF',
    summary: 'Multi-tenant approval SaaS with strict RBAC isolation & cached React Query state.',
    nodes: [
      { id: 'client', layer: 'CLIENT', title: 'Next.js App', tech: 'TypeScript · React Query', detail: 'Optimistic approvals, workspace switcher & role-aware UI.' },
      { id: 'api', layer: 'API', title: 'Django REST', tech: 'DRF · JWT Auth', detail: 'Tenant-scoped serializers, invitation tokens & permission classes.' },
      { id: 'domain', layer: 'LOGIC', title: 'RBAC Engine', tech: 'Owner / Team / Client', detail: 'Verifies workspace membership before mutating deliverable states.' },
      { id: 'db', layer: 'STORAGE', title: 'PostgreSQL', tech: 'Relational Multi-Tenant', detail: 'Normalized workspaces, invites, deliverables & audit trail.' },
    ],
  },
  {
    id: 'findora',
    name: 'FINDORA',
    summary: 'Independent 21-page real estate CRM uniting units, HR, reports & maps.',
    nodes: [
      { id: 'client', layer: 'CLIENT', title: 'Command Center', tech: 'JS · Light / Dark UI', detail: '21 responsive modules with persistent theme & map views.' },
      { id: 'api', layer: 'API', title: 'PHP 8 Controllers', tech: 'Session & RBAC Guards', detail: 'Tenant-scoped routing across leads, units, HR & billing.' },
      { id: 'domain', layer: 'LOGIC', title: 'CRM Workflows', tech: 'Deals · Reports · Maps', detail: 'Aggregates unit availability, agent KPIs & financial reports.' },
      { id: 'db', layer: 'STORAGE', title: 'MySQL 8', tech: 'Indexed Schema', detail: 'Multi-tenant company isolation with relational foreign keys.' },
    ],
  },
  {
    id: 'cinemaverse',
    name: 'CinemaVerse',
    summary: 'Real-map 3D hall reconstruction for VOX MAX & IMAX booking with RTL UX.',
    nodes: [
      { id: 'client', layer: 'VIEW', title: 'RTL Booking UI', tech: 'React · TypeScript', detail: 'Arabic RTL seat picker, comparison drawer & price summary.' },
      { id: 'engine', layer: '3D ENGINE', title: 'Three.js Scene', tech: 'WebGL · 360° Orbit', detail: 'Procedural VOX MAX & IMAX geometry from real seat maps.' },
      { id: 'solver', layer: 'LOGIC', title: 'Seat Scorer', tech: 'Sightline Heuristic', detail: 'Ranks optimal seats by screen distance, angle & row height.' },
      { id: 'state', layer: 'STATE', title: 'Live Hall Map', tech: 'Reactive Seat State', detail: 'Synchronizes held, available & compared seats in real time.' },
    ],
  },
  {
    id: 'exoneural',
    name: 'ExoNeural',
    summary: 'NASA Space Apps 2025 exoplanet classifier connecting React to Flask ML.',
    nodes: [
      { id: 'client', layer: 'CLIENT', title: 'React Explorer', tech: 'Data Viz · Forms', detail: 'Candidate parameter input & instant probability readout.' },
      { id: 'api', layer: 'API', title: 'Flask Server', tech: 'Python · REST JSON', detail: 'Validates transit features and routes requests to the model.' },
      { id: 'ml', layer: 'INFERENCE', title: 'ML Pipeline', tech: 'Kepler Features', detail: 'Scores orbital period, radius & transit depth signatures.' },
      { id: 'data', layer: 'DATASET', title: 'NASA Kepler', tech: 'Exoplanet Archive', detail: 'Trained & evaluated on real astronomical observations.' },
    ],
  },
];

export type ApiPreset = {
  id: string;
  label: string;
  method: 'GET' | 'POST';
  endpoint: string;
  latencyMs: number;
  status: number;
  requestBody?: Record<string, unknown>;
  responseBody: Record<string, unknown>;
};

export const apiPresets: ApiPreset[] = [
  {
    id: 'handoff-deliverables',
    label: 'HANDOFF · Deliverables',
    method: 'GET',
    endpoint: '/api/v1/workspaces/studio-cairo/deliverables/?status=in_review',
    latencyMs: 42,
    status: 200,
    responseBody: {
      tenant: 'studio-cairo',
      role: 'OWNER',
      count: 2,
      results: [
        { id: 'dlv_91a', title: 'Hero Motion Specs v3', status: 'IN_REVIEW', approvals: '1/2' },
        { id: 'dlv_92b', title: 'Checkout Flow Wireframe', status: 'APPROVED', approvals: '2/2' },
      ],
    },
  },
  {
    id: 'handoff-invite',
    label: 'HANDOFF · Invite Client',
    method: 'POST',
    endpoint: '/api/v1/workspaces/studio-cairo/invitations/',
    latencyMs: 68,
    status: 201,
    requestBody: {
      email: 'reviewer@client.co',
      role: 'CLIENT_REVIEWER',
      expires_in_hours: 72,
    },
    responseBody: {
      id: 'inv_48c2',
      tenant: 'studio-cairo',
      role: 'CLIENT_REVIEWER',
      status: 'PENDING',
      token_preview: 'hof_live_••••9d1a',
    },
  },
  {
    id: 'exoneural-predict',
    label: 'ExoNeural · Predict',
    method: 'POST',
    endpoint: '/api/predict',
    latencyMs: 114,
    status: 200,
    requestBody: {
      orbital_period: 3.5247,
      transit_depth_ppm: 14200,
      planetary_radius_re: 11.2,
    },
    responseBody: {
      classification: 'CONFIRMED_EXOPLANET',
      confidence: 0.942,
      dataset_ref: 'NASA_KEPLER_DR25',
      award: 'Galactic Problem Solver 2025',
    },
  },
];
