import { sanitizeDestinations, sanitizeMedia } from '../knowledge/PortfolioKnowledge';
import type {
  ChatAttachment,
  ChatMessage,
  PortfolioDestination,
  PortfolioMediaItem,
} from '../types/assistant.types';

export class ConnorApiError extends Error {
  public readonly code: string;
  public readonly status: number;

  constructor(message: string, code = 'REQUEST_FAILED', status = 500) {
    super(message);
    this.name = 'ConnorApiError';
    this.code = code;
    this.status = status;
  }
}

export interface StreamConnorChatParams {
  route: string;
  messages: Pick<ChatMessage, 'role' | 'content' | 'attachments'>[];
  signal?: AbortSignal;
  onDelta: (chunk: string) => void;
  onDone: (destinations: PortfolioDestination[], media: PortfolioMediaItem[]) => void;
}

const CLIENT_TIMEOUT_MS = 30_000;

/**
 * Streams a context-aware response from the server-side `/api/connor-chat`
 * Vercel Serverless Function. Enforces client timeout, abort cancellation,
 * and client-side defense-in-depth destination allowlisting.
 */
export async function streamConnorChat({
  route,
  messages,
  signal,
  onDelta,
  onDone,
}: StreamConnorChatParams): Promise<void> {
  const localController = new AbortController();
  const timeoutId = window.setTimeout(() => {
    localController.abort('TIMEOUT');
  }, CLIENT_TIMEOUT_MS);

  const onExternalAbort = () => localController.abort('CANCELLED');
  if (signal) {
    if (signal.aborted) {
      window.clearTimeout(timeoutId);
      throw new ConnorApiError('Request cancelled.', 'CANCELLED', 0);
    }
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const response = await fetch('/api/connor-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: localController.signal,
      body: JSON.stringify({
        route,
        messages: messages.slice(-10).map((m, idx, arr) => ({
          role: m.role,
          content: m.content,
          ...(idx === arr.length - 1 && m.attachments && m.attachments.length > 0
            ? {
                attachments: m.attachments.map((a: ChatAttachment) => ({
                  name: a.name,
                  mimeType: a.mimeType,
                  kind: a.kind,
                  data: a.data,
                })),
              }
            : {}),
        })),
      }),
    });

    if (!response.ok) {
      let errCode = `HTTP_${response.status}`;
      let errMsg = 'Connor could not respond right now. Please try again.';
      try {
        const data = (await response.json()) as { code?: string; error?: string };
        if (data.code) errCode = data.code;
        if (data.error) errMsg = data.error;
      } catch {
        if (response.status === 404) {
          errCode = 'ENDPOINT_UNAVAILABLE';
          errMsg =
            'Live AI endpoint (/api/connor-chat) is unavailable in static dev mode. Deploy on Vercel or run with `vercel dev`.';
        }
      }
      throw new ConnorApiError(errMsg, errCode, response.status);
    }

    if (!response.body) {
      throw new ConnorApiError('Empty response stream from server.', 'EMPTY_STREAM', 502);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let finished = false;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split('\n\n');
      buffer = events.pop() ?? '';

      for (const evt of events) {
        const lines = evt.split('\n');
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const payloadStr = trimmed.slice(5).trim();
          if (!payloadStr) continue;

          let parsed: {
            type?: string;
            text?: string;
            destinations?: Array<{ label?: string; href?: string }>;
            media?: Array<{
              src?: string;
              title?: string;
              subtitle?: string;
              isGenerated?: boolean;
              html?: string;
            }>;
            error?: string;
            code?: string;
          };
          try {
            parsed = JSON.parse(payloadStr);
          } catch {
            continue;
          }

          if (parsed.type === 'delta' && typeof parsed.text === 'string' && parsed.text.length > 0) {
            onDelta(parsed.text);
          } else if (parsed.type === 'done') {
            finished = true;
            const safeDestinations = Array.isArray(parsed.destinations)
              ? sanitizeDestinations(parsed.destinations, 2)
              : [];
            const rawMedia = Array.isArray(parsed.media) ? parsed.media : [];
            const allowlistedMedia = sanitizeMedia(
              rawMedia.filter((m) => !m?.isGenerated),
              3,
            );
            const generatedMedia: PortfolioMediaItem[] = rawMedia
              .filter(
                (m) =>
                  Boolean(m?.isGenerated) &&
                  ((typeof m?.src === 'string' &&
                    /^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,/i.test(m.src)) ||
                    (typeof m?.html === 'string' && m.html.trim().length > 0)),
              )
              .slice(0, 2)
              .map((m) => ({
                src: typeof m.src === 'string' ? m.src : '',
                ...(typeof m.html === 'string' ? { html: m.html } : {}),
                title:
                  typeof m.title === 'string' && m.title.trim()
                    ? m.title.trim().slice(0, 48)
                    : 'Studio Concept Preview',
                subtitle: m.subtitle || 'Studio Concept Preview',
                isGenerated: true,
              }));
            onDone(safeDestinations, [...generatedMedia, ...allowlistedMedia].slice(0, 3));
          } else if (parsed.type === 'error') {
            throw new ConnorApiError(
              parsed.error || 'AI stream interrupted.',
              parsed.code || 'STREAM_ERROR',
              502,
            );
          }
        }
      }
    }

    if (!finished) {
      onDone([], []);
    }
  } catch (err) {
    if (err instanceof ConnorApiError) {
      throw err;
    }
    if (localController.signal.aborted) {
      if (localController.signal.reason === 'TIMEOUT') {
        throw new ConnorApiError(
          'Response timed out. Please try a shorter question.',
          'TIMEOUT',
          408,
        );
      }
      throw new ConnorApiError('Request cancelled.', 'CANCELLED', 0);
    }
    throw new ConnorApiError(
      'Network error while reaching Connor AI. Check your connection and try again.',
      'NETWORK_ERROR',
      0,
    );
  } finally {
    window.clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener('abort', onExternalAbort);
    }
  }
}
