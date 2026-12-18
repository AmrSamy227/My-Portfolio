export interface ExperienceItem {
  organization: string;
  role: string;
  period: string;
  location: string;
  badge: string;
  points: string[];
}

export const experiences: ExperienceItem[] = [
  {
    organization: 'NASA Space Apps Challenge 2026',
    role: 'Primary Developer — Galactic Museum',
    period: '2026',
    location: 'Global Challenge · 3D WebGL',
    badge: 'Hackathon',
    points: [
      'Tackled the "Abandoned but not Forgotten" challenge with an interactive Three.js museum featuring Mars Rover & Ingenuity.',
      'Led core 3D development and frontend architecture while teammates supported deployment and GitHub collaboration.',
    ],
  },
  {
    organization: 'NASA Space Apps Cairo 2025',
    role: 'Frontend & API Integration — ExoNeural',
    period: '2025',
    location: 'Cairo, Egypt',
    badge: 'Galactic Problem Solver',
    points: [
      'Built the React frontend and wired it to a Flask machine-learning backend trained on NASA Kepler observations.',
      'Earned the official "Galactic Problem Solver" certificate.',
    ],
  },
  {
    organization: 'Information Technology Institute (ITI)',
    role: 'Full Stack Development Trainee',
    period: 'Aug 2025 – Sep 2025',
    location: 'Cairo, Egypt · Remote',
    badge: 'Training',
    points: [
      'Hands-on training with Flask, Django, PostgreSQL, and REST API design.',
      'Built a full-featured PlayStation lounge booking system reducing manual scheduling workload by ~60%.',
    ],
  },
  {
    organization: 'OrbScope Academy',
    role: 'Mobile App Development Trainee',
    period: 'Jul 2025 – Aug 2025',
    location: 'Cairo, Egypt · On-site',
    badge: 'Training',
    points: [
      'Built interactive Flutter & Dart mobile screens with real-time data handling and API integration.',
    ],
  },
  {
    organization: 'TAG SiS Company',
    role: 'Frontend Development Trainee',
    period: 'Feb 2025 – Apr 2025',
    location: 'Egypt',
    badge: 'Training',
    points: [
      'Completed structured frontend training and shipped 10+ responsive web pages with accessibility fundamentals.',
    ],
  },
];
