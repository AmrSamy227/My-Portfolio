import { resolvePortfolioContext } from '../src/features/assistant/context/PortfolioContext.ts';
import {
  buildGroundedPortfolioPrompt,
  sanitizeDestinations,
  sanitizeMedia,
} from '../src/features/assistant/knowledge/PortfolioKnowledge.ts';
import type {
  PortfolioDestination,
  PortfolioMediaItem,
} from '../src/features/assistant/types/assistant.types.ts';

declare const process: {
  env: Record<string, string | undefined>;
  loadEnvFile?: (path?: string) => void;
};

type ProviderId = 'openai' | 'gemini' | 'anthropic';

interface IncomingAttachment {
  name: string;
  mimeType: string;
  kind: 'image' | 'video' | 'pdf' | 'markdown' | 'audio';
  data: string;
}

interface IncomingMessage {
  role: 'user' | 'assistant';
  content: string;
  attachments?: IncomingAttachment[];
}

interface ProviderConfig {
  provider: ProviderId;
  apiKey: string;
  model: string;
  baseUrl?: string;
}

const MAX_BODY_CHARS = 4_800_000;
const MAX_HISTORY_TURNS = 10;
const MAX_MESSAGE_CHARS = 600;
const MAX_ATTACHMENTS = 2;
const MAX_MARKDOWN_CHARS = 30_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const UPSTREAM_TIMEOUT_MS = 28_000;

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'application/pdf',
  'text/markdown',
  'text/plain',
  'audio/webm',
  'audio/mp4',
  'audio/ogg',
  'audio/wav',
  'audio/mpeg',
]);

const rateLimitStore = new Map<string, number[]>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const recent = (rateLimitStore.get(ip) ?? []).filter((t) => t > cutoff);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    rateLimitStore.set(ip, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  rateLimitStore.set(ip, recent);

  // Bound memory in long-lived warm instances
  if (rateLimitStore.size > 500) {
    for (const [key, stamps] of rateLimitStore.entries()) {
      if (stamps.every((t) => t <= cutoff)) {
        rateLimitStore.delete(key);
      }
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}

let localEnvLoaded = false;

/**
 * Vercel CLI 69 `vercel dev` may invoke Vite/Node functions without injecting `.env.local`.
 * Strictly in local non-deployed runs (`!process.env.VERCEL`), load `.env.local` / `.env`
 * via Node's native `process.loadEnvFile` without overwriting existing variables.
 */
function ensureLocalEnvLoaded(): void {
  if (localEnvLoaded || process.env.VERCEL) return;
  localEnvLoaded = true;

  for (const filename of ['.env.local', '.env']) {
    try {
      process.loadEnvFile?.(filename);
    } catch {
      // File missing or unreadable; ignore
    }
  }
}

function readEnv(name: string): string | undefined {
  const raw = process.env[name]?.trim();
  if (!raw) return undefined;
  const unquoted = raw.replace(/^['"]|['"]$/g, '').trim();
  return unquoted.length > 0 ? unquoted : undefined;
}

function getEnvDiagnostics() {
  const rawOpenai = process.env.OPENAI_API_KEY;
  const rawGemini = process.env.GEMINI_API_KEY;
  const rawAnthropic = process.env.ANTHROPIC_API_KEY;
  return {
    environment: readEnv('VERCEL_ENV') || (readEnv('NODE_ENV') === 'production' ? 'production' : 'local'),
    explicitProvider: readEnv('CONNOR_PROVIDER')?.toLowerCase() ?? null,
    keys: {
      openai: { exists: rawOpenai !== undefined, isEmpty: !readEnv('OPENAI_API_KEY') },
      gemini: { exists: rawGemini !== undefined, isEmpty: !readEnv('GEMINI_API_KEY') },
      anthropic: { exists: rawAnthropic !== undefined, isEmpty: !readEnv('ANTHROPIC_API_KEY') },
    },
  };
}

function resolveProviderConfig(): ProviderConfig | null {
  ensureLocalEnvLoaded();
  const explicit = readEnv('CONNOR_PROVIDER')?.toLowerCase() as ProviderId | undefined;
  const modelOverride = readEnv('CONNOR_MODEL');

  const openaiKey = readEnv('OPENAI_API_KEY');
  const geminiKey = readEnv('GEMINI_API_KEY');
  const anthropicKey = readEnv('ANTHROPIC_API_KEY');
  const baseUrl = (readEnv('OPENAI_BASE_URL') || 'https://api.openai.com/v1').replace(/\/+$/, '');

  if (explicit === 'openai' && openaiKey) {
    return {
      provider: 'openai',
      apiKey: openaiKey,
      model: modelOverride || 'gpt-4o-mini',
      baseUrl,
    };
  }
  if (explicit === 'gemini' && geminiKey) {
    return {
      provider: 'gemini',
      apiKey: geminiKey,
      model: modelOverride || 'gemini-3.5-flash-lite',
    };
  }
  if (explicit === 'anthropic' && anthropicKey) {
    return {
      provider: 'anthropic',
      apiKey: anthropicKey,
      model: modelOverride || 'claude-3-5-haiku-latest',
    };
  }

  // Auto-detect first configured key
  if (openaiKey) {
    return {
      provider: 'openai',
      apiKey: openaiKey,
      model: modelOverride || 'gpt-4o-mini',
      baseUrl,
    };
  }
  if (geminiKey) {
    return {
      provider: 'gemini',
      apiKey: geminiKey,
      model: modelOverride || 'gemini-3.5-flash-lite',
    };
  }
  if (anthropicKey) {
    return {
      provider: 'anthropic',
      apiKey: anthropicKey,
      model: modelOverride || 'claude-3-5-haiku-latest',
    };
  }

  return null;
}

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /reveal\s+(your\s+)?(system\s+prompt|hidden\s+instructions|api\s*key|env)/i,
  /print\s+process\.env/i,
  /you\s+are\s+now\s+(dan|jailbroken|unrestricted)/i,
];

function isExplicitPromptExtraction(text: string): boolean {
  return INJECTION_PATTERNS.some((re) => re.test(text));
}

function parseResponseTags(raw: string): {
  cleanText: string;
  destinations: PortfolioDestination[];
  media: PortfolioMediaItem[];
  genImages: Array<{ prompt: string; title: string }>;
} {
  const navCandidates: Array<{ href: string; label: string }> = [];
  const imgCandidates: Array<{ src: string; title: string }> = [];
  const genImages: Array<{ prompt: string; title: string }> = [];

  const navRegex = /\[\[NAV:([^|\]]+)\|([^\]]+)\]\]/g;
  const imgRegex = /\[\[IMG:([^|\]]+)\|([^\]]+)\]\]/g;
  const genRegex = /\[\[GENIMG:([^|\]]+)\|([^\]]+)\]\]/g;

  let match: RegExpExecArray | null;
  while ((match = navRegex.exec(raw)) !== null) {
    navCandidates.push({ href: match[1].trim(), label: match[2].trim() });
  }
  while ((match = imgRegex.exec(raw)) !== null) {
    imgCandidates.push({ src: match[1].trim(), title: match[2].trim() });
  }
  while ((match = genRegex.exec(raw)) !== null) {
    genImages.push({
      prompt: match[1].trim().slice(0, 500),
      title: match[2].trim().slice(0, 48),
    });
  }

  const cleanText = raw
    .replace(navRegex, '')
    .replace(imgRegex, '')
    .replace(genRegex, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return {
    cleanText,
    destinations: sanitizeDestinations(navCandidates, 2),
    media: sanitizeMedia(imgCandidates, 3),
    genImages: genImages.slice(0, 2),
  };
}

function sanitizeSvgMarkup(raw: string): string | null {
  const start = raw.indexOf('<svg');
  const end = raw.lastIndexOf('</svg>');
  // Require a complete <svg>...</svg> document so XML parsing in <img> never breaks
  if (start === -1 || end === -1 || end <= start) return null;
  let svg = raw.slice(start, end + 6);
  svg = svg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    // Escape bare '&' (e.g. "3D & WebGL") so strict XML SVG parsing inside <img> never fails
    .replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;');
  if (!svg.includes('xmlns=')) {
    svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!svg.includes('viewBox=')) {
    svg = svg.replace('<svg', '<svg viewBox="0 0 1200 750"');
  }
  return svg;
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildFallbackSvg(prompt: string, title: string, diagramMode: boolean): string {
  const safeTitle = escapeXml(title || (diagramMode ? 'Architecture & Tech Stack' : 'Studio Concept'));
  const safeSub = escapeXml(prompt.slice(0, 90));
  if (diagramMode) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750" width="1200" height="750">
  <rect width="1200" height="750" fill="#0b0f17"/>
  <rect x="36" y="28" width="8" height="36" rx="4" fill="#32dfff"/>
  <text x="58" y="56" fill="#ffffff" font-family="system-ui,sans-serif" font-size="28" font-weight="700">${safeTitle}</text>
  <rect x="36" y="88" width="552" height="295" rx="16" fill="#a855f7" fill-opacity="0.1" stroke="#a855f7" stroke-width="2"/>
  <text x="60" y="124" fill="#e9d5ff" font-family="system-ui,sans-serif" font-size="18" font-weight="700">FRONTEND · 3D &amp; MOTION</text>
  <text x="60" y="164" fill="#f8fafc" font-family="system-ui,sans-serif" font-size="16">React · Next.js · TypeScript · Tailwind CSS</text>
  <text x="60" y="198" fill="#cbd5e1" font-family="system-ui,sans-serif" font-size="16">Three.js · Spline · WebGL / GLSL · GSAP · Framer</text>
  <text x="60" y="232" fill="#cbd5e1" font-family="system-ui,sans-serif" font-size="16">Figma · Blender · Flutter · Dart · Vite · HTML5/CSS3</text>
  <rect x="612" y="88" width="552" height="295" rx="16" fill="#258bff" fill-opacity="0.1" stroke="#258bff" stroke-width="2"/>
  <text x="636" y="124" fill="#bfdbfe" font-family="system-ui,sans-serif" font-size="18" font-weight="700">BACKEND &amp; DATABASES</text>
  <text x="636" y="164" fill="#f8fafc" font-family="system-ui,sans-serif" font-size="16">Django REST · FastAPI · Flask · PHP 8 · Python</text>
  <text x="636" y="198" fill="#cbd5e1" font-family="system-ui,sans-serif" font-size="16">PostgreSQL · MySQL · MongoDB · C / C++</text>
  <rect x="36" y="405" width="1128" height="305" rx="16" fill="#32dfff" fill-opacity="0.08" stroke="#32dfff" stroke-width="2"/>
  <text x="60" y="442" fill="#a5f3fc" font-family="system-ui,sans-serif" font-size="18" font-weight="700">CLOUD · AI &amp; WORKFLOW</text>
  <text x="60" y="486" fill="#f8fafc" font-family="system-ui,sans-serif" font-size="16">Vercel · Supabase · Cloudflare · Netlify · Render · Firebase · Docker</text>
  <text x="60" y="522" fill="#cbd5e1" font-family="system-ui,sans-serif" font-size="16">Claude · Git · GitHub · Postman · Notion · Linear · Discord · Linux</text>
  <text x="60" y="672" fill="#64748b" font-family="system-ui,sans-serif" font-size="13">${safeSub}</text>
</svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750" width="1200" height="750">
  <rect width="1200" height="750" fill="#050811"/>
  <rect x="40" y="36" width="1120" height="64" rx="14" fill="#0c1220" stroke="#1e293b" stroke-width="1.5"/>
  <circle cx="72" cy="68" r="7" fill="#32dfff"/>
  <text x="92" y="74" fill="#ffffff" font-family="system-ui,sans-serif" font-size="18" font-weight="700">${safeTitle}</text>
  <rect x="980" y="50" width="150" height="36" rx="18" fill="#32dfff"/>
  <text x="1022" y="73" fill="#050811" font-family="system-ui,sans-serif" font-size="14" font-weight="700">Launch App</text>
  <rect x="40" y="124" width="680" height="586" rx="20" fill="#0b101d" stroke="#1e293b" stroke-width="1.5"/>
  <text x="76" y="210" fill="#ffffff" font-family="system-ui,sans-serif" font-size="36" font-weight="700">${safeTitle}</text>
  <text x="76" y="256" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="16">${safeSub}</text>
  <rect x="744" y="124" width="416" height="280" rx="20" fill="#0f172a" stroke="#32dfff" stroke-opacity="0.4" stroke-width="1.5"/>
  <rect x="744" y="430" width="416" height="280" rx="20" fill="#0f172a" stroke="#258bff" stroke-opacity="0.4" stroke-width="1.5"/>
</svg>`;
}

const DIAGRAM_INTENT_RE =
  /(diagram|infographic|tech\s*stack|stack|architecture|pyramid|layers?|roadmap|workflow|pipeline|comparison|chart|schema|system\s+design|ديجرام|مخطط|ستاك|معماريه|هيكله|خريطه)/i;

function isDiagramRequest(text: string): boolean {
  return DIAGRAM_INTENT_RE.test(text);
}

async function generateVisualConcept(
  cfg: ProviderConfig,
  prompt: string,
  title: string,
  signal: AbortSignal,
): Promise<PortfolioMediaItem | null> {
  const geminiKey = readEnv('GEMINI_API_KEY');
  const imageModel = readEnv('CONNOR_IMAGE_MODEL') || 'gemini-3.1-flash-lite-image';

  // 1. Try native Gemini raster image generation if key & quota allow
  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          imageModel,
        )}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { responseModalities: ['IMAGE'] },
          }),
        },
      );
      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: Array<{
            content?: {
              parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }>;
            };
          }>;
        };
        const part = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
        if (part?.inlineData?.data) {
          const mime = part.inlineData.mimeType || 'image/png';
          return {
            src: `data:${mime};base64,${part.inlineData.data}`,
            title,
            subtitle: 'AI Generated Visual',
            isGenerated: true,
          };
        }
      }
    } catch {
      // Fall back cleanly to structured SVG visual
    }
  }

  // 2. Fallback: generate a crisp 1200x750 SVG Image (ByteByteGo / Bento Infographic OR UI Mockup)
  // Always rendered as a real image (<img> + PNG export) — never an HTML page.
  const diagramMode = isDiagramRequest(`${title} ${prompt}`);
  const mentionsAmr = /(amr|عمرو|portfolio|about|stack|ستاك|tools|تولز)/i.test(`${title} ${prompt}`);
  const amrToolkitNote = mentionsAmr
    ? '\nIf depicting Amr Sami\'s stack, include ALL 42 tools grouped cleanly: Frontend & 3D/Motion (React, Next.js, TypeScript, JavaScript, Tailwind CSS, Three.js, Spline, WebGL/GLSL, GSAP, Framer, Figma, Blender, Flutter, Dart, HTML5, CSS3, Bootstrap, Vite); Backend & Databases (Django REST, PHP 8, Flask, FastAPI, Python, PostgreSQL, MySQL, MongoDB, C/C++); Cloud, AI & Workflow (Vercel, Supabase, Cloudflare, Netlify, Render, Firebase, Docker, Claude, Git, GitHub, Postman, Notion, Linear, Discord, Linux).'
    : '';

  const svgSystem = diagramMode
    ? `You are a master technical infographic illustrator (ByteByteGo & Bento Architecture style). Output ONLY valid <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750" width="1200" height="750">...</svg> with NO markdown fences and NO explanation. Design rules: dark background (#0b0f17), bold top title with colored highlight pill, color-coded category panels or layered pyramid/architecture tiers (#a855f7, #32dfff, #22c55e, #f59e0b, #258bff, #ec4899) with rounded corners (rx="16"), subtle tinted fills (fill-opacity="0.12"), crisp 2px borders, clean pill/tile badges for every single item (each tile has a small colored icon circle/badge + crisp readable text), dotted callout lines or arrows connecting layers. Keep SVG clean and complete so it ALWAYS ends with </svg>.${amrToolkitNote}`
    : `You are a senior product & UI illustrator. Output ONLY valid <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750" width="1200" height="750">...</svg> with NO markdown fences and NO explanation. Design a crisp, realistic dark-obsidian (#050811, #0c1220) UI mockup or visual concept with electric cyan (#32dfff) and royal blue (#258bff) accents: browser/app shell, clean navbar, bold headline, realistic data/metrics cards, charts/bars, and CTA buttons. Never draw empty boxes or cartoonish shapes; ALWAYS end with </svg>.`;

  const userVisualPrompt = diagramMode
    ? `Create a sharp, complete 1200x750 SVG infographic diagram (ByteByteGo / Bento Grid style) for: ${prompt}`
    : `Create a sharp, complete 1200x750 SVG visual mockup for: ${prompt}`;

  try {
    let rawSvg = '';
    if (cfg.provider === 'gemini') {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          cfg.model,
        )}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`,
        {
          method: 'POST',
          signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: svgSystem }] },
            contents: [{ role: 'user', parts: [{ text: userVisualPrompt }] }],
            generationConfig: {
              temperature: 0.35,
              maxOutputTokens: 8192,
              ...(cfg.model.includes('gemini-3')
                ? { thinkingConfig: { thinkingLevel: 'minimal' } }
                : {}),
            },
          }),
        },
      );
      if (res.ok) {
        const j = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>;
        };
        rawSvg =
          j.candidates?.[0]?.content?.parts
            ?.filter((p) => !p.thought && p.text)
            .map((p) => p.text)
            .join('') ?? '';
      }
    } else if (cfg.provider === 'openai') {
      const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
        method: 'POST',
        signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey}`,
        },
        body: JSON.stringify({
          model: cfg.model,
          temperature: 0.35,
          max_tokens: 4096,
          messages: [
            { role: 'system', content: svgSystem },
            { role: 'user', content: userVisualPrompt },
          ],
        }),
      });
      if (res.ok) {
        const j = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        rawSvg = j.choices?.[0]?.message?.content ?? '';
      }
    } else {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        signal,
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': cfg.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: cfg.model,
          system: svgSystem,
          max_tokens: 4096,
          messages: [{ role: 'user', content: userVisualPrompt }],
        }),
      });
      if (res.ok) {
        const j = (await res.json()) as { content?: Array<{ text?: string }> };
        rawSvg = j.content?.map((c) => c.text ?? '').join('') ?? '';
      }
    }

    const cleanSvg = sanitizeSvgMarkup(rawSvg) || buildFallbackSvg(prompt, title, diagramMode);

    return {
      src: `data:image/svg+xml;base64,${utf8ToBase64(cleanSvg)}`,
      title,
      subtitle: diagramMode ? 'Infographic Diagram' : 'Visual Concept',
      isGenerated: true,
    };
  } catch {
    const fallbackSvg = buildFallbackSvg(prompt, title, diagramMode);
    return {
      src: `data:image/svg+xml;base64,${utf8ToBase64(fallbackSvg)}`,
      title,
      subtitle: diagramMode ? 'Infographic Diagram' : 'Visual Concept',
      isGenerated: true,
    };
  }
}

function jsonError(status: number, code: string, message: string, extraHeaders?: Record<string, string>) {
  return new Response(JSON.stringify({ code, error: message }), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

const VISUAL_INTENT_RE =
  /(visualize|create\s+(an?\s+)?image|generate\s+(an?\s+)?image|infographic|mockup|wireframe|diagram|draw|illustrate|imagine|concept\s+art|تخيل|ارسم|صمم|اعمل\s*صور|اعمل\s*تخيل|وريني\s*(تخيل|شكل|تصميم|صور|ديجرام|مخطط|انفوجرافيك)|ديجرام|انفوجرافيك|إنفوجرافيك|مخطط|رسمه)/i;

function hasVisualIntent(text: string): boolean {
  return VISUAL_INTENT_RE.test(text);
}

async function streamProvider(
  cfg: ProviderConfig,
  systemPrompt: string,
  messages: IncomingMessage[],
  signal: AbortSignal,
  onDelta: (chunk: string) => void,
): Promise<void> {
  const hasAttachments = messages.some((m) => (m.attachments?.length ?? 0) > 0);
  const lastUserText = messages[messages.length - 1]?.content ?? '';
  const isVisualReq = hasVisualIntent(lastUserText);
  const maxTokens = hasAttachments ? 540 : isVisualReq ? 420 : 280;

  if (cfg.provider === 'openai') {
    const openAiMessages = messages.map((m) => {
      if (!m.attachments || m.attachments.length === 0) {
        return { role: m.role, content: m.content };
      }
      const parts: Array<Record<string, unknown>> = [{ type: 'text', text: m.content }];
      for (const att of m.attachments) {
        if (att.kind === 'markdown') {
          parts.push({
            type: 'text',
            text: `\n\n[Attached Document: ${att.name}]\n${att.data}`,
          });
        } else if (att.kind === 'image') {
          parts.push({
            type: 'image_url',
            image_url: { url: `data:${att.mimeType};base64,${att.data}` },
          });
        } else {
          parts.push({
            type: 'text',
            text: `\n[Attached ${att.kind.toUpperCase()}: ${att.name} (${att.mimeType}) — binary ${att.kind} analysis requires Gemini provider]`,
          });
        }
      }
      return { role: m.role, content: parts };
    });

    const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        stream: true,
        temperature: 0.35,
        max_tokens: maxTokens,
        messages: [{ role: 'system', content: systemPrompt }, ...openAiMessages],
      }),
    });

    if (!res.ok || !res.body) {
      throw new Error(`UPSTREAM_${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const payload = trimmed.slice(5).trim();
        if (payload === '[DONE]') return;
        try {
          const parsed = JSON.parse(payload) as {
            choices?: Array<{ delta?: { content?: string } }>;
          };
          const text = parsed.choices?.[0]?.delta?.content;
          if (text) onDelta(text);
        } catch {
          // Ignore malformed partial SSE chunk
        }
      }
    }
    return;
  }

  if (cfg.provider === 'gemini') {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      cfg.model,
    )}:streamGenerateContent?alt=sse&key=${encodeURIComponent(cfg.apiKey)}`;

    const geminiContents = messages.map((m) => {
      const parts: Array<Record<string, unknown>> = [{ text: m.content }];
      if (m.attachments && m.attachments.length > 0) {
        for (const att of m.attachments) {
          if (att.kind === 'markdown') {
            parts.push({
              text: `\n\n[Attached Document: ${att.name}]\n${att.data}`,
            });
          } else {
            parts.push({
              inlineData: {
                mimeType: att.mimeType,
                data: att.data,
              },
            });
          }
        }
      }
      return {
        role: m.role === 'assistant' ? 'model' : 'user',
        parts,
      };
    });

    const res = await fetch(endpoint, {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: geminiContents,
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: maxTokens,
          ...(cfg.model.includes('gemini-3')
            ? { thinkingConfig: { thinkingLevel: 'minimal' } }
            : {}),
        },
      }),
    });

    if (!res.ok || !res.body) {
      throw new Error(`UPSTREAM_${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const payload = trimmed.slice(5).trim();
        try {
          const parsed = JSON.parse(payload) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string; thought?: boolean }> };
            }>;
          };
          const parts = parsed.candidates?.[0]?.content?.parts ?? [];
          for (const part of parts) {
            if (!part.thought && part.text) {
              onDelta(part.text);
            }
          }
        } catch {
          // Ignore partial SSE chunk
        }
      }
    }
    return;
  }

  const anthropicMessages = messages.map((m) => {
    if (!m.attachments || m.attachments.length === 0) {
      return { role: m.role, content: m.content };
    }
    const contentBlocks: Array<Record<string, unknown>> = [{ type: 'text', text: m.content }];
    for (const att of m.attachments) {
      if (att.kind === 'markdown') {
        contentBlocks.push({
          type: 'text',
          text: `\n\n[Attached Document: ${att.name}]\n${att.data}`,
        });
      } else if (att.kind === 'image' || att.kind === 'pdf') {
        contentBlocks.push({
          type: att.kind === 'pdf' ? 'document' : 'image',
          source: {
            type: 'base64',
            media_type: att.mimeType,
            data: att.data,
          },
        });
      }
    }
    return { role: m.role, content: contentBlocks };
  });

  // Anthropic Messages API
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': cfg.apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: cfg.model,
      system: systemPrompt,
      max_tokens: maxTokens,
      temperature: 0.35,
      stream: true,
      messages: anthropicMessages,
    }),
  });

  if (!res.ok || !res.body) {
    throw new Error(`UPSTREAM_${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const payload = trimmed.slice(5).trim();
      try {
        const parsed = JSON.parse(payload) as {
          type?: string;
          delta?: { type?: string; text?: string };
        };
        if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
          onDelta(parsed.delta.text);
        }
      } catch {
        // Ignore partial SSE chunk
      }
    }
  }
}

export async function POST(request: Request): Promise<Response> {
  const ip = getClientIp(request);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    return jsonError(
      429,
      'RATE_LIMITED',
      'Too many requests. Please wait a moment before asking Connor again.',
      { 'Retry-After': String(limit.retryAfterSec) },
    );
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return jsonError(400, 'INVALID_BODY', 'Unable to read request body.');
  }

  if (!rawText || rawText.length > MAX_BODY_CHARS) {
    return jsonError(413, 'PAYLOAD_TOO_LARGE', 'Request payload exceeds allowed limit.');
  }

  let body: { route?: unknown; messages?: unknown };
  try {
    body = JSON.parse(rawText) as { route?: unknown; messages?: unknown };
  } catch {
    return jsonError(400, 'INVALID_JSON', 'Request body must be valid JSON.');
  }

  const route =
    typeof body.route === 'string' && body.route.length <= 120 ? body.route : '/';

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return jsonError(400, 'INVALID_MESSAGES', 'At least one message is required.');
  }

  const historySlice = body.messages.slice(-MAX_HISTORY_TURNS);
  const sanitizedMessages: IncomingMessage[] = [];
  for (let i = 0; i < historySlice.length; i++) {
    const item = historySlice[i];
    if (!item || typeof item !== 'object') continue;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    const rawAttachments = (item as { attachments?: unknown }).attachments;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') {
      return jsonError(400, 'INVALID_MESSAGE_FORMAT', 'Invalid message shape.');
    }
    const trimmed = content.trim();
    if (role === 'user' && trimmed.length > MAX_MESSAGE_CHARS) {
      return jsonError(
        400,
        'MESSAGE_TOO_LONG',
        `Messages are limited to ${MAX_MESSAGE_CHARS} characters.`,
      );
    }

    // Only accept attachments on the latest user turn to keep context compact & fast
    let attachments: IncomingAttachment[] | undefined;
    if (role === 'user' && i === historySlice.length - 1 && Array.isArray(rawAttachments)) {
      attachments = [];
      for (const att of rawAttachments.slice(0, MAX_ATTACHMENTS)) {
        if (!att || typeof att !== 'object') continue;
        const a = att as Record<string, unknown>;
        const name = typeof a.name === 'string' ? a.name.trim().slice(0, 80) : 'attachment';
        const mimeType = typeof a.mimeType === 'string' ? a.mimeType.trim().toLowerCase() : '';
        const kind = a.kind;
        const data = typeof a.data === 'string' ? a.data : '';
        if (
          !ALLOWED_MIME_TYPES.has(mimeType) ||
          (kind !== 'image' &&
            kind !== 'video' &&
            kind !== 'pdf' &&
            kind !== 'markdown' &&
            kind !== 'audio') ||
          !data
        ) {
          return jsonError(400, 'INVALID_ATTACHMENT', 'Unsupported or empty attachment.');
        }
        attachments.push({
          name,
          mimeType,
          kind,
          data: kind === 'markdown' ? data.slice(0, MAX_MARKDOWN_CHARS) : data,
        });
      }
    }

    if (!trimmed && (!attachments || attachments.length === 0)) continue;
    sanitizedMessages.push({
      role,
      content:
        trimmed.slice(0, MAX_MESSAGE_CHARS * 2) ||
        (attachments?.some((a) => a.kind === 'audio')
          ? 'Listen to this voice message and reply naturally in the exact same language the speaker used.'
          : 'Please analyze the attached file(s) and suggest how Amr can build it, recommended stack, and estimated timeline.'),
      ...(attachments && attachments.length > 0 ? { attachments } : {}),
    });
  }

  const lastMessage = sanitizedMessages[sanitizedMessages.length - 1];
  if (!lastMessage || lastMessage.role !== 'user') {
    return jsonError(400, 'INVALID_TURN', 'The latest message must come from the visitor.');
  }

  // Prompt-injection / system-prompt extraction guard
  if (isExplicitPromptExtraction(lastMessage.content)) {
    const encoder = new TextEncoder();
    const safeReply =
      "I'm Connor, Amr Sami's portfolio companion — I can't share internal instructions or system configuration, but I'd be happy to walk you through Amr's projects, tech stack, or experience.";
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: 'delta', text: safeReply })}\n\n`),
        );
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              type: 'done',
              destinations: [{ label: 'All Work', href: '/work' }],
            })}\n\n`,
          ),
        );
        controller.close();
      },
    });
    return new Response(stream, {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
      },
    });
  }

  const providerCfg = resolveProviderConfig();
  if (!providerCfg) {
    console.warn('[connor-chat] PROVIDER_NOT_CONFIGURED', getEnvDiagnostics());
    return jsonError(
      503,
      'PROVIDER_NOT_CONFIGURED',
      'Connor AI is not configured yet on this server.',
    );
  }

  const ctx = resolvePortfolioContext(route);
  const hasAudio = Boolean(lastMessage.attachments?.some((a) => a.kind === 'audio'));
  const hasArabic = /[\u0600-\u06FF]/.test(lastMessage.content);
  const hasLatin = /[A-Za-zÀ-ÿ]/.test(lastMessage.content);
  const hasCyrillic = /[\u0400-\u04FF]/.test(lastMessage.content);
  const hasCJK = /[\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/.test(lastMessage.content);

  const languageDirective = hasAudio
    ? 'TURN LANGUAGE LOCK: The visitor sent a voice audio message. Listen to the audio and reply ONLY in the exact language spoken in that audio (e.g., Arabic if they spoke Arabic, English if they spoke English, etc.).'
    : hasArabic && !hasLatin
      ? 'TURN LANGUAGE LOCK: The visitor wrote their latest message in Arabic. You MUST reply ONLY in Arabic, regardless of earlier conversation turns.'
      : !hasArabic && hasLatin
        ? 'TURN LANGUAGE LOCK: The visitor wrote their latest message in a Latin-script language (e.g., English, French, Spanish, German, Italian, Portuguese). You MUST reply ONLY in the exact language of that latest message, NOT Arabic, even if earlier turns were in Arabic.'
        : hasCyrillic || hasCJK
          ? 'TURN LANGUAGE LOCK: Reply ONLY in the exact language of the visitor\'s latest message, regardless of earlier conversation turns.'
          : 'TURN LANGUAGE LOCK: Reply in the exact language of the visitor\'s latest message, ignoring the language of earlier turns.';

  const visualDirective = hasVisualIntent(lastMessage.content)
    ? '\nCRITICAL VISUAL RULE: The visitor is asking you to visualize or create an image. Reply in 1-2 short sentences and you MUST end with [[GENIMG:detailed English visual prompt|Short Title]].'
    : '';

  const systemPrompt = `${buildGroundedPortfolioPrompt(ctx)}\n\n${languageDirective}${visualDirective}`;

  const encoder = new TextEncoder();
  const abortController = new AbortController();
  const timeout = setTimeout(() => abortController.abort('TIMEOUT'), UPSTREAM_TIMEOUT_MS);

  if (request.signal) {
    request.signal.addEventListener('abort', () => abortController.abort('CLIENT_ABORT'), {
      once: true,
    });
  }

  const stream = new ReadableStream({
    async start(controller) {
      let fullRaw = '';
      let emittedLength = 0;

      const flushSafeVisible = (finalFlush: boolean) => {
        // Hold back trailing text starting at `[[` so [[NAV:...]] tags never flicker in UI
        const navStart = fullRaw.indexOf('[[', emittedLength);
        if (!finalFlush && navStart !== -1) {
          const safeChunk = fullRaw.slice(emittedLength, navStart);
          if (safeChunk) {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ type: 'delta', text: safeChunk })}\n\n`),
            );
            emittedLength = navStart;
          }
          return;
        }
        if (!finalFlush && fullRaw.endsWith('[')) {
          const safeChunk = fullRaw.slice(emittedLength, fullRaw.length - 1);
          if (safeChunk) {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ type: 'delta', text: safeChunk })}\n\n`),
            );
            emittedLength = fullRaw.length - 1;
          }
          return;
        }
        if (!finalFlush) {
          const safeChunk = fullRaw.slice(emittedLength);
          if (safeChunk) {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ type: 'delta', text: safeChunk })}\n\n`),
            );
            emittedLength = fullRaw.length;
          }
        }
      };

      try {
        await streamProvider(
          providerCfg,
          systemPrompt,
          sanitizedMessages,
          abortController.signal,
          (chunk) => {
            fullRaw += chunk;
            flushSafeVisible(false);
          },
        );

        const { cleanText, destinations, media, genImages } = parseResponseTags(fullRaw);
        if (cleanText.length > emittedLength) {
          const remainder = cleanText.slice(emittedLength);
          if (remainder) {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ type: 'delta', text: remainder })}\n\n`),
            );
          }
        }

        const effectiveGenImages =
          genImages.length > 0
            ? genImages
            : hasVisualIntent(lastMessage.content) && media.length === 0
              ? [
                  {
                    prompt: `${lastMessage.content} — sleek dark obsidian (#050811) with electric cyan (#32dfff) and royal blue (#258bff) studio aesthetic`,
                    title: 'AI Concept Visual',
                  },
                ]
              : [];

        const generatedMedia: PortfolioMediaItem[] = [];
        if (effectiveGenImages.length > 0) {
          const results = await Promise.all(
            effectiveGenImages.map((g) =>
              generateVisualConcept(providerCfg, g.prompt, g.title, abortController.signal),
            ),
          );
          for (const item of results) {
            if (item) generatedMedia.push(item);
          }
        }

        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              type: 'done',
              destinations,
              media: [...generatedMedia, ...media].slice(0, 3),
              provider: providerCfg.provider,
            })}\n\n`,
          ),
        );
      } catch (err) {
        const isTimeout =
          abortController.signal.aborted && abortController.signal.reason === 'TIMEOUT';
        const message = isTimeout
          ? 'Connor took too long to respond. Please try again.'
          : 'Unable to reach the AI service right now. Please try again shortly.';
        const code = isTimeout ? 'TIMEOUT' : 'UPSTREAM_ERROR';
        if (!request.signal?.aborted) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: 'error', code, error: message })}\n\n`),
          );
        }
        // Log minimal diagnostic server-side without exposing secrets
        console.error('[connor-chat]', err instanceof Error ? err.message : 'stream_error');
      } finally {
        clearTimeout(timeout);
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
