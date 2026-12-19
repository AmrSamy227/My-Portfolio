import { projectArchitectures } from '../../../data/architecture.ts';
import { certifications, languages } from '../../../data/credentials.ts';
import { education } from '../../../data/education.ts';
import { experiences } from '../../../data/experience.ts';
import { projects, type Project } from '../../../data/projects.ts';
import { getServiceBySlug, serviceDetails, type ServiceDetail } from '../../../data/services.ts';
import { person, positioning } from '../../../data/site.ts';
import { skillGroups } from '../../../data/skills.ts';
import type { PortfolioContextSnapshot, PortfolioDestination } from '../types/assistant.types.ts';

const CORE_DESTINATIONS: PortfolioDestination[] = [
  { label: 'Home', href: '/' },
  { label: 'Work', href: '/work' },
  { label: 'Services', href: '/services' },
  { label: 'About & CV', href: '/about' },
  { label: 'Contact', href: '/#contact' },
];

export function resolvePortfolioContext(rawPath: string): PortfolioContextSnapshot {
  const path = rawPath === '' ? '/' : rawPath;

  // 1. Project Detail (/work/:id)
  if (path.startsWith('/work/')) {
    const id = path.slice('/work/'.length);
    const project = projects.find((p) => p.id === id);
    if (project) {
      return {
        route: path,
        pageType: 'project-detail',
        pageTitle: project.name,
        contextBadge: `${project.name} · ${project.category}`,
        summary: `${project.name} (${project.subtitle}): ${project.description}`,
        activeProjectId: project.id,
        activeServiceSlug: null,
        suggestedPrompts: [
          `What makes ${project.name} different?`,
          `What was Amr's role in ${project.name}?`,
          `Which technologies power ${project.name}?`,
          'Show me all shipped projects',
        ],
        destinations: [
          { label: 'All Work', href: '/work' },
          { label: 'Services', href: '/services' },
          { label: 'Start a Project', href: '/#contact' },
        ],
      };
    }
  }

  // 2. Service Detail (/services/:slug)
  if (path.startsWith('/services/')) {
    const slug = path.slice('/services/'.length);
    const service = getServiceBySlug(slug);
    if (service) {
      return {
        route: path,
        pageType: 'service-detail',
        pageTitle: service.title,
        contextBadge: `Service · ${service.shortCategory}`,
        summary: `${service.title}: ${service.summary}`,
        activeProjectId: null,
        activeServiceSlug: service.slug,
        suggestedPrompts: [
          `What is included in ${service.shortCategory}?`,
          `Which projects use ${service.shortCategory}?`,
          'How does Amr architect backends?',
          'How can I book this service?',
        ],
        destinations: [
          { label: 'All Services', href: '/services' },
          { label: 'Work Gallery', href: '/work' },
          { label: 'Contact Amr', href: '/#contact' },
        ],
      };
    }
  }

  // 3. Work Index (/work | /projects)
  if (path === '/work' || path === '/projects') {
    return {
      route: path,
      pageType: 'work-index',
      pageTitle: 'Selected Work',
      contextBadge: 'Work Gallery · 06 Systems',
      summary: `Showcasing ${projects.length} flagship systems spanning Full-Stack SaaS (HANDOFF, FINDORA), 3D WebGL (CinemaVerse, Galactic Museum), and AI/Space platforms (ExoNeural, CareOs).`,
      activeProjectId: null,
      activeServiceSlug: null,
      suggestedPrompts: [
        'Which project shows Full-Stack SaaS?',
        'Tell me about CinemaVerse 3D',
        'Tell me about NASA Space Apps projects',
        'How is FINDORA architected?',
      ],
      destinations: CORE_DESTINATIONS,
    };
  }

  // 4. Services Index (/services)
  if (path === '/services') {
    return {
      route: path,
      pageType: 'services-index',
      pageTitle: 'Services & Capabilities',
      contextBadge: '6 Disciplines',
      summary:
        'End-to-end product engineering across Multi-Tenant SaaS, Interactive 3D WebGL, Backend APIs, Enterprise CRMs, AI Platforms, and Bilingual Arabic RTL Motion.',
      activeProjectId: null,
      activeServiceSlug: null,
      suggestedPrompts: [
        'What does Amr build end to end?',
        'Can Amr build 3D Three.js products?',
        'Does Amr handle Arabic RTL & Motion?',
        'How do I start a project?',
      ],
      destinations: CORE_DESTINATIONS,
    };
  }

  // 5. About Page (/about)
  if (path === '/about') {
    return {
      route: path,
      pageType: 'about',
      pageTitle: `About ${person.shortName}`,
      contextBadge: 'About · Journey & CV',
      summary: `${person.name} — ${person.title} based in ${person.location}. 3rd-year CS/IT student at OTU, ITI Full-Stack Alumni, and 2× NASA Space Apps participant.`,
      activeProjectId: null,
      activeServiceSlug: null,
      suggestedPrompts: [
        "Summarize Amr's background & education",
        'Tell me about his ITI & training experience',
        'What certifications does Amr hold?',
        'What is his core tech stack?',
      ],
      destinations: [
        { label: 'View Work', href: '/work' },
        { label: 'Services', href: '/services' },
        { label: 'Contact Amr', href: '/#contact' },
      ],
    };
  }

  // 6. Home (/)
  return {
    route: path,
    pageType: 'home',
    pageTitle: `${person.shortName} Portfolio`,
    contextBadge: 'Home · Overview',
    summary: positioning,
    activeProjectId: null,
    activeServiceSlug: null,
    suggestedPrompts: [
      'Who is Amr Sami & what does he build?',
      'Which project should I inspect first?',
      'How does Amr connect DBs to 3D UI?',
      'How can I contact Amr for a project?',
    ],
    destinations: CORE_DESTINATIONS,
  };
}

/**
 * Phase 5 Controlled Demonstration Responder.
 * Strictly reads verified public portfolio data (no fake LLM claims, no network calls).
 */
export function buildControlledDemoResponse(
  rawQuery: string,
  ctx: PortfolioContextSnapshot,
): {
  content: string;
  destinations: PortfolioDestination[];
} {
  const q = rawQuery.toLowerCase();

  const activeProject: Project | undefined = ctx.activeProjectId
    ? projects.find((p) => p.id === ctx.activeProjectId)
    : undefined;
  const activeService: ServiceDetail | undefined = ctx.activeServiceSlug
    ? getServiceBySlug(ctx.activeServiceSlug)
    : undefined;

  // Match explicit project names anywhere in query first
  const mentionedProject = projects.find(
    (p) => q.includes(p.id) || q.includes(p.name.toLowerCase()),
  );
  const targetProject = mentionedProject ?? activeProject;

  if (targetProject && (mentionedProject || activeProject)) {
    const roleRequested = q.includes('role') || q.includes('contribut') || q.includes('build');
    const techRequested = q.includes('tech') || q.includes('stack') || q.includes('power');

    if (roleRequested) {
      return {
        content: `[Preview Mode · Verified Portfolio Data]\n\nAmr's role on ${targetProject.name}: ${targetProject.role}`,
        destinations: [
          { label: `Open ${targetProject.name}`, href: `/work/${targetProject.id}` },
          { label: 'All Projects', href: '/work' },
        ],
      };
    }

    if (techRequested) {
      return {
        content: `[Preview Mode · Verified Portfolio Data]\n\n${targetProject.name} uses: ${targetProject.technologies.join(' · ')}.\n\nHighlight: ${targetProject.highlight}`,
        destinations: [{ label: `Open ${targetProject.name}`, href: `/work/${targetProject.id}` }],
      };
    }

    return {
      content: `[Preview Mode · Verified Portfolio Data]\n\n${targetProject.name} — ${targetProject.subtitle}.\n${targetProject.description}\n\nKey stack: ${targetProject.technologies.slice(0, 5).join(', ')}.`,
      destinations: [
        { label: `View ${targetProject.name}`, href: `/work/${targetProject.id}` },
        { label: 'Contact About Similar Build', href: '/#contact' },
      ],
    };
  }

  // Match active or mentioned service
  const mentionedService = serviceDetails.find(
    (s) => q.includes(s.slug) || q.includes(s.shortCategory.toLowerCase()),
  );
  const targetService = mentionedService ?? activeService;

  if (targetService) {
    return {
      content: `[Preview Mode · Verified Portfolio Data]\n\n${targetService.title}: ${targetService.summary}\n\nCore deliverables: ${targetService.deliverables.slice(0, 3).join(' • ')}.`,
      destinations: [
        { label: `Open ${targetService.shortCategory}`, href: `/services/${targetService.slug}` },
        { label: 'Start a Project', href: '/#contact' },
      ],
    };
  }

  if (q.includes('contact') || q.includes('email') || q.includes('hire') || q.includes('book')) {
    return {
      content: `[Preview Mode · Verified Portfolio Data]\n\nYou can reach ${person.name} directly at ${person.email} (${person.location} · ${person.availability}), or use the Contact form at the bottom of the page.`,
      destinations: [{ label: 'Jump to Contact', href: '/#contact' }],
    };
  }

  if (q.includes('iti') || q.includes('experience') || q.includes('training')) {
    const summary = experiences
      .map((e) => `• ${e.role} @ ${e.organization} (${e.period})`)
      .join('\n');
    return {
      content: `[Preview Mode · Verified Portfolio Data]\n\nVerified Experience:\n${summary}`,
      destinations: [{ label: 'Open About & Journey', href: '/about' }],
    };
  }

  if (q.includes('cert') || q.includes('education') || q.includes('background')) {
    const eduLine = education.map((e) => `${e.institution} (${e.period})`).join(' · ');
    const langLine = languages.map((l) => `${l.name}: ${l.level}`).join(' · ');
    return {
      content: `[Preview Mode · Verified Portfolio Data]\n\nEducation: ${eduLine}.\nCertifications (${certifications.length}): ${certifications.slice(0, 4).join(', ')}...\nLanguages: ${langLine}.`,
      destinations: [{ label: 'View About & CV', href: '/about' }],
    };
  }

  if (q.includes('stack') || q.includes('skill') || q.includes('db') || q.includes('architect')) {
    const domains = skillGroups
      .map((d) => `${d.name}: ${d.items.slice(0, 4).map((i) => i.name).join(', ')}`)
      .join('\n');
    const handoffArch = projectArchitectures[0]?.nodes.map((n) => n.title).join(' → ') ?? '';
    return {
      content: `[Preview Mode · Verified Portfolio Data]\n\nVertical Architecture: ${handoffArch}.\n\n${domains}`,
      destinations: [
        { label: 'Explore Services', href: '/services' },
        { label: 'Engineering Lab', href: '/#lab' },
      ],
    };
  }

  // Default contextual preview overview
  return {
    content: `[Preview Mode · Verified Portfolio Data]\n\nYou're currently on ${ctx.pageTitle} (${ctx.route}).\n${ctx.summary}\n\nNote: Live AI Q&A connects in Phase 6 — right now you can test contextual routing, conversation states, and Connor's synchronized animations.`,
    destinations: ctx.destinations.slice(0, 3),
  };
}
