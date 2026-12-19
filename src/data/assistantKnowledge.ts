import { person } from './site';
import { projects } from './projects';
import { serviceDetails } from './services';

export interface AssistantAction {
  label: string;
  href?: string;
  external?: boolean;
  copyEmail?: boolean;
}

export interface AssistantReply {
  text: string;
  actions?: AssistantAction[];
}

export const QUICK_PROMPTS = [
  'What is your strongest project?',
  'Tell me about your tech stack',
  'Tell me about NASA Space Apps',
  'Are you available for work?',
  'Can I see your CV?',
];

export function getIdleGreeting(path: string): string {
  if (path === '/work' || path.startsWith('/work/')) {
    return "Hey! Checking out the builds? Ask me how I engineered CinemaVerse's 3D halls or HANDOFF's backend.";
  }
  if (path === '/about') {
    return 'Hey there! Want the quick rundown of my journey, ITI training, or my CV?';
  }
  if (path === '/services' || path.startsWith('/services/')) {
    return 'Looking for a Full-Stack or 3D WebGL build? Tell me your idea and I can suggest the right stack!';
  }
  return 'Hey! Need a hand exploring my portfolio, or curious about any of my projects?';
}

export function getPageArrivalTip(path: string): string | null {
  if (path === '/work') return 'Welcome to the 3D Museum! Tilt or drag to explore.';
  if (path === '/about') return 'Here is my story — from AI high school to full-stack SaaS.';
  if (path === '/services') return 'Six disciplines, one builder. Tap any service to dive in.';
  if (path.startsWith('/work/')) {
    const id = path.slice('/work/'.length);
    const proj = projects.find((p) => p.id === id);
    if (proj) return `Inspecting ${proj.name} — ask me anything about its architecture!`;
  }
  return null;
}

export function answerVisitorQuestion(raw: string): AssistantReply {
  const q = raw.toLowerCase().trim();

  if (!q) {
    return {
      text: "Ask me anything about Amr's projects, tech stack, NASA Space Apps, experience, or how to start a project!",
    };
  }

  // Greetings
  if (/^(hi|hello|hey|yo|sup|hola|good morning|good evening)\b/.test(q)) {
    return {
      text: "Hey! I'm Mini-Amr — Amr's interactive portfolio guide. Ask me about any project (HANDOFF, FINDORA, CinemaVerse, NASA Space Apps), my stack, or how we can work together!",
      actions: [
        { label: 'Explore Work', href: '/work' },
        { label: 'Open CV', href: '/Amr-Sami-CV.pdf', external: true },
      ],
    };
  }

  // CV / Resume
  if (/(cv|resume|pdf|download)/.test(q)) {
    return {
      text: 'You can open or download my latest PDF CV right here — it covers my B.Sc. in IT, ITI Full-Stack training, NASA Space Apps awards, and flagship builds.',
      actions: [
        { label: 'Open CV (PDF)', href: '/Amr-Sami-CV.pdf', external: true },
        { label: 'About & Journey', href: '/about' },
      ],
    };
  }

  // Contact / Hire / Availability / Freelance
  if (/(hire|contact|email|reach|available|availability|freelance|project|collaborate|price|rate|cost|quote)/.test(q)) {
    return {
      text: `I'm currently ${person.availability} based in ${person.location} (working with teams worldwide). You can reach me directly at ${person.email} or use the interactive contact form!`,
      actions: [
        { label: 'Go to Contact', href: '/#contact' },
        { label: 'Copy Email', copyEmail: true },
      ],
    };
  }

  // HANDOFF
  if (/handoff/.test(q)) {
    const p = projects.find((x) => x.id === 'handoff')!;
    return {
      text: `${p.name} is a multi-tenant freelance & agency approval SaaS built to replace scattered WhatsApp threads and Drive folders. It runs on Django REST + PostgreSQL (with RBAC and email invitations) paired with a Next.js, TypeScript & React Query frontend.`,
      actions: [{ label: 'View HANDOFF Case Study', href: '/work/handoff' }],
    };
  }

  // FINDORA
  if (/(findora|crm|real estate|php)/.test(q)) {
    const p = projects.find((x) => x.id === 'findora')!;
    return {
      text: `${p.name} is a 21-page multi-tenant Real Estate CRM I engineered 100% independently in PHP 8 & MySQL — featuring a Command Center, projects & units, HR roles, financial reports, interactive maps, and Light/Dark modes.`,
      actions: [{ label: 'View FINDORA Case Study', href: '/work/findora' }],
    };
  }

  // CinemaVerse
  if (/(cinemaverse|cinema|vox|imax|seat|movie)/.test(q)) {
    const p = projects.find((x) => x.id === 'cinemaverse')!;
    return {
      text: `${p.name} is a commercial Egyptian cinema booking platform featuring a Three.js 3D seat viewer with VOX MAX & IMAX halls modeled from real seat maps, 360° orbit, best-seat recommendations, seat comparison, and native Arabic RTL.`,
      actions: [{ label: 'View CinemaVerse', href: '/work/cinemaverse' }],
    };
  }

  // Galactic Museum / Mars Rover
  if (/(galactic|museum|mars|rover|ingenuity|2026)/.test(q)) {
    const p = projects.find((x) => x.id === 'galactic-museum')!;
    return {
      text: `${p.name} was built for NASA Space Apps 2026 ("Abandoned but not Forgotten"). As primary developer, I crafted the interactive Three.js 3D museum experience spotlighting the Mars Rover and Ingenuity helicopter.`,
      actions: [{ label: 'View Galactic Museum', href: '/work/galactic-museum' }],
    };
  }

  // ExoNeural / NASA 2025
  if (/(exoneural|exoplanet|kepler|2025|problem solver)/.test(q)) {
    const p = projects.find((x) => x.id === 'exoneural')!;
    return {
      text: `${p.name} earned the "Galactic Problem Solver" certificate at NASA Space Apps Cairo 2025. It connects a responsive React frontend (deployed on Netlify) to a Flask ML inference backend (deployed on Render) trained on NASA Kepler data.`,
      actions: [
        { label: 'View ExoNeural', href: '/work/exoneural' },
        { label: 'Live Demo', href: 'https://exoneuralapp2.netlify.app/', external: true },
      ],
    };
  }

  // CareOs / SMAP
  if (/(careos|smap|health|medical|doctor|clinic|fastapi)/.test(q)) {
    const p = projects.find((x) => x.id === 'careos')!;
    return {
      text: `${p.name} is a bilingual (Arabic & English) AI healthcare platform deployed live on Vercel. I led the React 18 + TypeScript + Framer Motion frontend and integrated FastAPI REST endpoints with JWT auth and AI diagnosis flows.`,
      actions: [
        { label: 'View CareOs', href: '/work/careos' },
        { label: 'Live on Vercel', href: 'https://smap-project.vercel.app/', external: true },
      ],
    };
  }

  // General NASA Space Apps
  if (/nasa|space/.test(q)) {
    return {
      text: 'I competed in NASA Space Apps twice! In 2025 (Cairo), ExoNeural won the "Galactic Problem Solver" badge for AI exoplanet detection. In 2026, I was lead developer on Galactic Museum — a 3D Three.js experience for Mars Rover & Ingenuity.',
      actions: [
        { label: 'ExoNeural (2025)', href: '/work/exoneural' },
        { label: 'Galactic Museum (2026)', href: '/work/galactic-museum' },
      ],
    };
  }

  // Strongest / best / all projects
  if (/(project|work|best|strongest|built|build|portfolio|showcase)/.test(q)) {
    return {
      text: 'My top 6 flagship builds are HANDOFF (Django + Next.js SaaS), FINDORA (21-page PHP/MySQL CRM), CinemaVerse (3D Three.js Cinema), Galactic Museum (NASA 2026 3D), ExoNeural (NASA 2025 AI), and CareOs (Bilingual AI Healthcare).',
      actions: [{ label: 'Open 3D Work Gallery', href: '/work' }],
    };
  }

  // Tech stack / skills
  if (/(stack|tech|skill|language|framework|backend|frontend|database|three|gsap|react|django|python|3d)/.test(q)) {
    return {
      text: 'I build from database to animation: PostgreSQL & MySQL on the data layer; Django REST, PHP 8, Flask & FastAPI on the backend; React, Next.js & TypeScript on the frontend; plus Three.js, WebGL/GLSL, GSAP & Framer Motion for 3D and motion.',
      actions: [
        { label: 'Interactive Stack Lens', href: '/about' },
        { label: 'Explore Services', href: '/services' },
      ],
    };
  }

  // Services
  if (/(service|offer|help|do you do|what can you)/.test(q)) {
    const names = serviceDetails.map((s) => s.title).join(', ');
    return {
      text: `I offer 6 core engineering services: ${names}. Every engagement covers architecture, clean APIs, and responsive UI polish.`,
      actions: [{ label: 'Browse All Services', href: '/services' }],
    };
  }

  // Experience / ITI / Education / Journey / Background
  if (/(experience|iti|orbscope|tag|education|university|school|study|student|journey|about|who are you)/.test(q)) {
    return {
      text: "I'm a 3rd-year IT student at October Technological University (following an AI-speciality high school at HST). I completed Full-Stack training at ITI (cutting booking manual work by ~60%), Mobile (Flutter/Dart) at OrbScope, and Frontend at TAG SIS.",
      actions: [
        { label: 'View My Journey', href: '/about' },
        { label: 'Open CV', href: '/Amr-Sami-CV.pdf', external: true },
      ],
    };
  }

  // GitHub / Socials
  if (/(github|linkedin|social|link|code|repo)/.test(q)) {
    return {
      text: 'You can inspect my repositories on GitHub (@AmrSamy227) or connect with me on LinkedIn!',
      actions: [
        { label: 'GitHub (@AmrSamy227)', href: person.github, external: true },
        { label: 'LinkedIn', href: person.linkedin, external: true },
      ],
    };
  }

  // Fallback smart response
  return {
    text: "Great question! I'm Amr Sami — a Full-Stack Product Engineer building from database to 3D animation. Would you like to check out my flagship projects, inspect my tech stack, or start a conversation?",
    actions: [
      { label: 'Browse Work', href: '/work' },
      { label: 'About & Stack', href: '/about' },
      { label: 'Contact Amr', href: '/#contact' },
    ],
  };
}
