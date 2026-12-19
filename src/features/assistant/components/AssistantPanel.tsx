'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  AlertCircle,
  ArrowUpIcon,
  ArrowUpRight,
  Calculator,
  Code2,
  Compass,
  Download,
  FileText,
  Film,
  ImageIcon,
  Layers,
  Mail,
  Mic,
  Minimize2,
  Palette,
  Paperclip,
  Pause,
  Play,
  Plus,
  Rocket,
  Sparkles,
  Square,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { Link } from '../../../lib/router';
import { useAssistant } from '../context/AssistantContext';
import type { ChatAttachment, PortfolioMediaItem } from '../types/assistant.types';

interface AssistantPanelProps {
  isFullBody: boolean;
  onToggleBodyMode: () => void;
  onMinimize: () => void;
  onHide: () => void;
}

function useAutoResizeTextarea({
  minHeight,
  maxHeight,
}: {
  minHeight: number;
  maxHeight: number;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = useCallback(
    (reset?: boolean) => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      textarea.style.height = `${minHeight}px`;
      if (reset) return;
      const next = Math.max(minHeight, Math.min(textarea.scrollHeight, maxHeight));
      textarea.style.height = `${next}px`;
    },
    [minHeight, maxHeight],
  );

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = `${minHeight}px`;
    }
  }, [minHeight]);

  return { textareaRef, adjustHeight };
}

const MAX_BINARY_BYTES = 3 * 1024 * 1024; // 3 MB raw (fits Vercel 4.5 MB request limit as base64)
const MAX_MARKDOWN_CHARS = 30_000;

function fileToBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error(`Unable to read ${'file'}.`));
    reader.readAsDataURL(file);
  });
}

async function compressImageIfNeeded(file: File): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  const objectUrl = URL.createObjectURL(file);
  if (file.size <= 900 * 1024) {
    const base64 = await fileToBase64(file);
    return { base64, mimeType: file.type || 'image/jpeg', previewUrl: objectUrl };
  }
  const img = new Image();
  img.src = objectUrl;
  await new Promise<void>((res, rej) => {
    img.onload = () => res();
    img.onerror = () => rej(new Error('Image load failed'));
  });
  const maxDim = 1440;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const base64 = await fileToBase64(file);
    return { base64, mimeType: file.type || 'image/jpeg', previewUrl: objectUrl };
  }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
  const commaIdx = dataUrl.indexOf(',');
  return {
    base64: commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl,
    mimeType: 'image/jpeg',
    previewUrl: dataUrl,
  };
}

async function parseUploadedFile(file: File): Promise<ChatAttachment> {
  const lower = file.name.toLowerCase();
  const id = `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  if (lower.endsWith('.md') || lower.endsWith('.markdown') || lower.endsWith('.txt') || file.type === 'text/markdown' || file.type === 'text/plain') {
    const text = (await file.text()).slice(0, MAX_MARKDOWN_CHARS);
    if (!text.trim()) throw new Error(`"${file.name}" is empty.`);
    return {
      id,
      name: file.name,
      mimeType: lower.endsWith('.txt') ? 'text/plain' : 'text/markdown',
      kind: 'markdown',
      sizeBytes: file.size,
      data: text,
    };
  }

  if (file.type.startsWith('image/')) {
    if (file.size > 12 * 1024 * 1024) {
      throw new Error(`Image "${file.name}" is too large (max 12 MB).`);
    }
    const { base64, mimeType, previewUrl } = await compressImageIfNeeded(file);
    return {
      id,
      name: file.name,
      mimeType,
      kind: 'image',
      sizeBytes: file.size,
      data: base64,
      previewUrl,
    };
  }

  if (file.type === 'application/pdf' || lower.endsWith('.pdf')) {
    if (file.size > MAX_BINARY_BYTES) {
      throw new Error(`PDF "${file.name}" exceeds the 3 MB limit.`);
    }
    const base64 = await fileToBase64(file);
    return {
      id,
      name: file.name,
      mimeType: 'application/pdf',
      kind: 'pdf',
      sizeBytes: file.size,
      data: base64,
    };
  }

  if (file.type.startsWith('video/') || lower.endsWith('.mp4') || lower.endsWith('.webm') || lower.endsWith('.mov')) {
    if (file.size > MAX_BINARY_BYTES) {
      throw new Error(`Video "${file.name}" exceeds the 3 MB limit for inline analysis.`);
    }
    const mimeType =
      file.type && ['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type)
        ? file.type
        : lower.endsWith('.webm')
          ? 'video/webm'
          : 'video/mp4';
    const base64 = await fileToBase64(file);
    return {
      id,
      name: file.name,
      mimeType,
      kind: 'video',
      sizeBytes: file.size,
      data: base64,
      previewUrl: URL.createObjectURL(file),
    };
  }

  throw new Error(`Unsupported file "${file.name}". Upload images, videos (MP4/WebM), PDFs, or Markdown (.md).`);
}

const PROMPT_ICONS = [Code2, Rocket, Layers, Sparkles];

function MessageLoading() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className="text-[#32dfff]"
    >
      <circle cx="4" cy="12" r="2" fill="currentColor">
        <animate
          id="spinner_qFRN"
          begin="0;spinner_OcgL.end+0.25s"
          attributeName="cy"
          calcMode="spline"
          dur="0.6s"
          values="12;6;12"
          keySplines=".33,.66,.66,1;.33,0,.66,.33"
        />
      </circle>
      <circle cx="12" cy="12" r="2" fill="currentColor">
        <animate
          begin="spinner_qFRN.begin+0.1s"
          attributeName="cy"
          calcMode="spline"
          dur="0.6s"
          values="12;6;12"
          keySplines=".33,.66,.66,1;.33,0,.66,.33"
        />
      </circle>
      <circle cx="20" cy="12" r="2" fill="currentColor">
        <animate
          id="spinner_OcgL"
          begin="spinner_qFRN.begin+0.2s"
          attributeName="cy"
          calcMode="spline"
          dur="0.6s"
          values="12;6;12"
          keySplines=".33,.66,.66,1;.33,0,.66,.33"
        />
      </circle>
    </svg>
  );
}

type QuickChip = { label: string; prompt: string };

const WAVEFORM_BARS = [
  35, 65, 50, 85, 45, 95, 60, 40, 80, 70, 55, 90, 50, 75, 40, 85, 60, 45, 70, 50,
];

function formatAudioTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function VoiceNotePlayer({
  src,
  initialDuration = 0,
}: {
  src: string;
  initialDuration?: number;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(initialDuration);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => setCurrentTime(audio.currentTime || 0);
    const onMeta = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const onEnded = () => {
      setPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      void audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  return (
    <div className="flex items-center gap-2.5 rounded-2xl rounded-br-sm bg-[#258bff] px-3 py-2 text-white shadow-[0_6px_18px_rgba(37,139,255,0.28)]">
      <audio ref={audioRef} src={src} preload="metadata" />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? 'Pause voice message' : 'Play voice message'}
        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-[#258bff] transition-transform active:scale-95 cursor-pointer"
      >
        {playing ? (
          <Pause className="size-3.5 fill-current" />
        ) : (
          <Play className="size-3.5 fill-current ml-0.5" />
        )}
      </button>

      <div
        className="flex items-center gap-[2.5px] h-6 cursor-pointer"
        onClick={(e) => {
          const audio = audioRef.current;
          if (!audio || !duration) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          audio.currentTime = ratio * duration;
          setCurrentTime(audio.currentTime);
        }}
      >
        {WAVEFORM_BARS.map((heightPct, i) => {
          const filled = i / WAVEFORM_BARS.length <= progress;
          return (
            <span
              key={i}
              style={{ height: `${Math.max(22, heightPct)}%` }}
              className={`w-[2.5px] rounded-full transition-colors ${
                filled ? 'bg-white' : 'bg-white/40'
              }`}
            />
          );
        })}
      </div>

      <span className="min-w-[28px] text-right font-mono text-[10px] text-white/90">
        {formatAudioTime(playing ? currentTime : duration)}
      </span>
    </div>
  );
}

function buildQuickChips(
  ctx: ReturnType<typeof useAssistant>['portfolioContext'],
): QuickChip[] {
  switch (ctx.pageType) {
    case 'project-detail':
      return [
        { label: 'Why it stands out', prompt: `What makes ${ctx.pageTitle} different?` },
        { label: "Amr's role", prompt: `What was Amr's role in ${ctx.pageTitle}?` },
        { label: 'Tech stack', prompt: `Which technologies power ${ctx.pageTitle}?` },
        { label: 'All projects', prompt: 'Show me all shipped projects' },
        { label: 'Architecture', prompt: `How is ${ctx.pageTitle} architected?` },
        { label: 'Book similar', prompt: 'How can I contact Amr for a project?' },
      ];
    case 'service-detail':
      return [
        { label: 'Deliverables', prompt: `What is included in ${ctx.pageTitle}?` },
        { label: 'Case studies', prompt: `Which projects use ${ctx.pageTitle}?` },
        { label: 'Backends', prompt: 'How does Amr architect backends?' },
        { label: 'Book service', prompt: 'How can I book this service?' },
        { label: 'Tech stack', prompt: 'What is his core tech stack?' },
        { label: 'RTL & Motion', prompt: 'Does Amr handle Arabic RTL & Motion?' },
      ];
    case 'work-index':
      return [
        { label: 'SaaS Systems', prompt: 'Which project shows Full-Stack SaaS?' },
        { label: 'CinemaVerse 3D', prompt: 'Tell me about CinemaVerse 3D' },
        { label: 'NASA Space Apps', prompt: 'Tell me about NASA Space Apps projects' },
        { label: 'FINDORA', prompt: 'How is FINDORA architected?' },
        { label: 'HANDOFF', prompt: 'What makes HANDOFF different?' },
        { label: 'Start project', prompt: 'How do I start a project?' },
      ];
    case 'services-index':
      return [
        { label: 'End-to-End', prompt: 'What does Amr build end to end?' },
        { label: '3D WebGL', prompt: 'Can Amr build 3D Three.js products?' },
        { label: 'Arabic RTL', prompt: 'Does Amr handle Arabic RTL & Motion?' },
        { label: 'Book now', prompt: 'How do I start a project?' },
        { label: 'AI Platforms', prompt: 'Tell me about his AI & Space platforms' },
        { label: 'Tech stack', prompt: 'What is his core tech stack?' },
      ];
    case 'about':
      return [
        { label: 'Background', prompt: "Summarize Amr's background & education" },
        { label: 'ITI Alumni', prompt: 'Tell me about his ITI & training experience' },
        { label: 'Certifications', prompt: 'What certifications does Amr hold?' },
        { label: 'Tech Stack', prompt: 'What is his core tech stack?' },
        { label: 'NASA Awards', prompt: 'Tell me about NASA Space Apps projects' },
        { label: 'Hire Amr', prompt: 'How can I contact Amr for a project?' },
      ];
    case 'home':
    default:
      return [
        { label: 'About Amr', prompt: 'Who is Amr Sami & what does he build?' },
        { label: 'Top Project', prompt: 'Which project should I inspect first?' },
        { label: '3D & DBs', prompt: 'How does Amr connect DBs to 3D UI?' },
        { label: 'Contact', prompt: 'How can I contact Amr for a project?' },
        { label: 'Services', prompt: 'What does Amr build end to end?' },
        { label: 'Tech Stack', prompt: 'What is his core tech stack?' },
      ];
  }
}

/**
 * Compact Ruixen-Moon Chat UI adapted to Amr's obsidian + electric-blue/cyan
 * portfolio identity, featuring the signature glowing planetary horizon arc.
 */
export function AssistantPanel({
  isFullBody,
  onToggleBodyMode,
  onMinimize,
  onHide,
}: AssistantPanelProps) {
  const {
    portfolioContext,
    messages,
    status,
    errorMessage,
    sendMessage,
    stopGeneration,
    clearConversation,
    dismissError,
  } = useAssistant();

  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [attachError, setAttachError] = useState<string | null>(null);
  const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [lightboxMedia, setLightboxMedia] = useState<PortfolioMediaItem | null>(null);
  const [openSeed, setOpenSeed] = useState(() => Math.floor(Math.random() * 10000));
  const feedRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const plusMenuRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const latestAssistantRef = useRef<HTMLDivElement>(null);

  const visibleChips = useMemo(() => {
    const pool = buildQuickChips(portfolioContext);
    const copy = [...pool];
    // Deterministic Fisher-Yates shuffle per openSeed so every open shows fresh order
    let s = openSeed + portfolioContext.route.length * 31;
    for (let i = copy.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const j = s % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, 3);
  }, [portfolioContext, openSeed]);
  const { textareaRef, adjustHeight } = useAutoResizeTextarea({
    minHeight: 24,
    maxHeight: 84,
  });

  useEffect(() => {
    if (!isPlusMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(e.target as Node)) {
        setIsPlusMenuOpen(false);
      }
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setIsPlusMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [isPlusMenuOpen]);

  const cleanupRecorder = useCallback(() => {
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
    setIsRecording(false);
    setRecordSec(0);
  }, []);

  useEffect(() => {
    return () => cleanupRecorder();
  }, [cleanupRecorder]);

  const startVoiceRecording = async () => {
    if (isBusy || isRecording) return;
    setAttachError(null);
    setIsPlusMenuOpen(false);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setAttachError('Voice recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const chosenMime = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || '';
      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (evt) => {
        if (evt.data && evt.data.size > 0) {
          audioChunksRef.current.push(evt.data);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(200);
      setIsRecording(true);
      setRecordSec(0);

      recordTimerRef.current = window.setInterval(() => {
        setRecordSec((s) => {
          if (s >= 59) {
            // Auto-cap at 60s so audio stays lightweight for Vercel Serverless
            void finishVoiceRecording(true);
            return 60;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      cleanupRecorder();
      setAttachError('Microphone permission denied or unavailable.');
    }
  };

  const finishVoiceRecording = async (shouldSend: boolean) => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) {
      cleanupRecorder();
      return;
    }

    if (!shouldSend) {
      recorder.onstop = null;
      if (recorder.state !== 'inactive') recorder.stop();
      cleanupRecorder();
      return;
    }

    await new Promise<void>((resolve) => {
      recorder.onstop = async () => {
        try {
          const rawMime = (recorder.mimeType || 'audio/webm').split(';')[0].trim().toLowerCase();
          const normalizedMime = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/mpeg'].includes(rawMime)
            ? rawMime
            : 'audio/webm';
          const blob = new Blob(audioChunksRef.current, { type: normalizedMime });
          if (blob.size > 0 && blob.size <= MAX_BINARY_BYTES) {
            const base64 = await fileToBase64(blob);
            const ext = normalizedMime.split('/')[1] || 'webm';
            const audioUrl = URL.createObjectURL(blob);
            const audioAtt: ChatAttachment = {
              id: `aud-${Date.now()}`,
              name: `voice-message.${ext}`,
              mimeType: normalizedMime,
              kind: 'audio',
              sizeBytes: blob.size,
              data: base64,
              previewUrl: audioUrl,
              durationSec: Math.max(1, recordSec),
            };
            sendMessage(input.trim(), [audioAtt, ...attachments].slice(0, 2));
            setInput('');
            setAttachments([]);
            adjustHeight(true);
          } else if (blob.size > MAX_BINARY_BYTES) {
            setAttachError('Voice message is too long (max 3 MB).');
          }
        } catch {
          setAttachError('Unable to process voice message.');
        } finally {
          cleanupRecorder();
          resolve();
        }
      };
      if (recorder.state !== 'inactive') {
        recorder.stop();
      } else {
        resolve();
      }
    });
  };

  useEffect(() => {
    if (!lightboxMedia) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxMedia(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxMedia]);

  useEffect(() => {
    const el = feedRef.current;
    if (!el) return;

    const lastMsg = messages[messages.length - 1];
    // When user just sent a message (assistant bubble still empty), scroll to show it
    if (!lastMsg || lastMsg.role === 'user' || (lastMsg.role === 'assistant' && !lastMsg.content)) {
      el.scrollTop = el.scrollHeight;
      return;
    }

    // When Connor is replying/finished, keep the TOP of his reply visible so user reads from top
    const replyEl = latestAssistantRef.current;
    if (replyEl) {
      const targetTop = Math.max(0, replyEl.offsetTop - 8);
      if (el.scrollTop < targetTop || replyEl.offsetHeight > el.clientHeight - 24) {
        el.scrollTop = targetTop;
      } else {
        el.scrollTop = el.scrollHeight;
      }
    }
  }, [messages, status]);

  const isBusy = status === 'thinking' || status === 'streaming';
  const canSend = Boolean((input.trim() || attachments.length > 0) && !isBusy);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setAttachError(null);
    const remaining = Math.max(0, 2 - attachments.length);
    if (remaining === 0) {
      setAttachError('You can attach up to 2 files per message.');
      return;
    }
    const picked = Array.from(files).slice(0, remaining);
    const parsed: ChatAttachment[] = [];
    for (const file of picked) {
      try {
        parsed.push(await parseUploadedFile(file));
      } catch (err) {
        setAttachError(err instanceof Error ? err.message : 'Unable to attach file.');
      }
    }
    if (parsed.length > 0) {
      setAttachments((prev) => [...prev, ...parsed].slice(0, 2));
    }
  };

  const submitCurrent = () => {
    if (!canSend) return;
    sendMessage(input, attachments.length > 0 ? attachments : undefined);
    setInput('');
    setAttachments([]);
    setAttachError(null);
    adjustHeight(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitCurrent();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitCurrent();
    }
  };

  return (
    <div
      data-connor-ui="true"
      className="relative flex h-full w-full min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#03050a] shadow-[0_28px_80px_-14px_rgba(37,139,255,0.35)]"
    >
      {/* Signature Ruixen-Moon Luminous Horizon Arc (Royal Blue + Sky Cyan) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[-28%] -bottom-[42%] h-[92%] rounded-[100%] bg-[radial-gradient(ellipse_at_50%_20%,rgba(108,235,255,0.42)_0%,rgba(37,139,255,0.38)_28%,rgba(30,63,216,0.22)_52%,rgba(3,5,10,0)_74%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[-18%] -bottom-[46%] h-[82%] rounded-[100%] border-t-2 border-[#6cebff]/55 bg-[#03050a]/92 shadow-[0_-14px_50px_rgba(50,223,255,0.35)]"
      />

      {/* Top Subtle Window Controls */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-3.5 pt-3 pb-1">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-black/45 px-2.5 py-0.5 font-mono text-[10px] text-[#a5d8ff] backdrop-blur-md truncate max-w-[60%]">
          <Compass className="size-3 shrink-0 text-[#32dfff]" />
          <span className="truncate">{portfolioContext.contextBadge}</span>
        </span>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleBodyMode}
            title={isFullBody ? 'Switch to Floating Head' : 'Expand Full-Body Hologram'}
            className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-black/45 px-2 py-0.5 font-mono text-[9.5px] text-neutral-300 transition-colors hover:border-[#32dfff]/60 hover:text-white cursor-pointer"
          >
            <User className="size-2.5 text-[#32dfff]" />
            <span>{isFullBody ? 'Head' : 'Full'}</span>
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearConversation();
                setOpenSeed((n) => n + 1);
              }}
              title="Clear conversation"
              aria-label="Clear conversation"
              className="flex size-6 items-center justify-center rounded-full border border-white/12 bg-black/45 text-neutral-400 transition-colors hover:border-[#32dfff]/50 hover:text-white cursor-pointer"
            >
              <Trash2 className="size-3" />
            </button>
          )}

          <button
            type="button"
            onClick={onMinimize}
            title="Minimize to Floating Head"
            aria-label="Minimize to Floating Head"
            className="flex size-6 items-center justify-center rounded-full border border-white/12 bg-black/45 text-neutral-400 transition-colors hover:border-[#32dfff]/50 hover:text-[#32dfff] cursor-pointer"
          >
            <Minimize2 className="size-3" />
          </button>

          <button
            type="button"
            onClick={onHide}
            title="Hide Connor"
            aria-label="Hide assistant"
            className="flex size-6 items-center justify-center rounded-full border border-white/12 bg-black/45 text-neutral-400 transition-colors hover:border-rose-400/60 hover:text-rose-300 cursor-pointer"
          >
            <X className="size-3" />
          </button>
        </div>
      </div>

      {/* Main Content Area: Centered Ruixen Hero Title OR Conversation Stream */}
      <div
        ref={feedRef}
        className="relative z-10 flex-1 overflow-y-auto px-4 py-2 [scrollbar-width:thin]"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center px-2">
            <h3 className="font-display text-2xl font-semibold tracking-tight text-white drop-shadow-sm">
              Connor AI
            </h3>
            <p className="mt-1.5 max-w-[260px] text-xs leading-relaxed text-neutral-300">
              Viewing <span className="text-[#6cebff] font-medium">{portfolioContext.pageTitle}</span> — just start typing below.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 py-2">
            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              const isLatestAssistant = !isUser && idx === messages.length - 1;
              return (
                <div
                  key={msg.id}
                  ref={isLatestAssistant ? latestAssistantRef : undefined}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  {isUser && msg.attachments && msg.attachments.length > 0 && (
                    <div className="mb-1.5 flex max-w-[90%] flex-col items-end gap-1.5">
                      {msg.attachments.map((att) =>
                        att.kind === 'audio' && att.previewUrl ? (
                          <VoiceNotePlayer
                            key={att.id}
                            src={att.previewUrl}
                            initialDuration={att.durationSec}
                          />
                        ) : att.kind === 'image' && att.previewUrl ? (
                          <img
                            key={att.id}
                            src={att.previewUrl}
                            alt={att.name}
                            className="h-14 w-20 rounded-lg border border-white/20 object-cover"
                          />
                        ) : (
                          <span
                            key={att.id}
                            className="inline-flex items-center gap-1 rounded-full border border-[#32dfff]/35 bg-black/70 px-2.5 py-0.5 font-mono text-[9.5px] text-[#cfefff]"
                          >
                            {att.kind === 'audio' ? (
                              <Mic className="size-2.5 text-[#32dfff]" />
                            ) : att.kind === 'video' ? (
                              <Film className="size-2.5 text-[#32dfff]" />
                            ) : (
                              <FileText className="size-2.5 text-[#32dfff]" />
                            )}
                            <span className="max-w-[120px] truncate">{att.name}</span>
                          </span>
                        ),
                      )}
                    </div>
                  )}

                  {(msg.content.trim().length > 0 || !isUser) && (
                    <div
                      dir="auto"
                      className={[
                        'max-w-[90%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed whitespace-pre-line backdrop-blur-md',
                        isUser
                          ? 'bg-[#258bff] text-white rounded-br-sm'
                          : 'border border-white/12 bg-black/65 text-neutral-100 rounded-bl-sm',
                      ].join(' ')}
                    >
                      {!isUser && !msg.content ? <MessageLoading /> : msg.content}
                    </div>
                  )}

                  {!isUser && msg.media && msg.media.length > 0 && (
                    <div className="mt-2 grid w-full max-w-[94%] grid-cols-2 gap-1.5">
                      {msg.media.map((item, mediaIdx) => (
                        <button
                          key={item.src || `${item.title}-${mediaIdx}`}
                          type="button"
                          onClick={() => setLightboxMedia(item)}
                          title={`Preview ${item.title}`}
                          className="group/img relative overflow-hidden rounded-xl border border-white/15 bg-black/70 text-left transition-colors hover:border-[#32dfff]/60 cursor-pointer"
                        >
                          {item.html ? (
                            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#050811]">
                              <iframe
                                title={item.title}
                                srcDoc={item.html}
                                sandbox=""
                                tabIndex={-1}
                                className="pointer-events-none h-[500px] w-[800px] origin-top-left scale-[0.19] border-0"
                              />
                            </div>
                          ) : (
                            <img
                              src={item.src}
                              alt={item.title}
                              loading="lazy"
                              className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover/img:scale-105"
                            />
                          )}
                          <div className="flex items-center justify-between gap-1 bg-gradient-to-t from-black/90 via-black/70 to-transparent px-2 py-1">
                            <span className="truncate font-mono text-[9.5px] font-medium text-white">
                              {item.title}
                            </span>
                            <span className="shrink-0 font-mono text-[8.5px] text-[#6cebff]">
                              View
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {!isUser && msg.destinations && msg.destinations.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {msg.destinations.map((dest) => (
                        <Link
                          key={dest.href + dest.label}
                          to={dest.href}
                          className="inline-flex items-center gap-1 rounded-full border border-[#32dfff]/35 bg-black/60 px-2.5 py-0.5 font-mono text-[10px] text-[#6cebff] transition-colors hover:border-[#32dfff] hover:text-white"
                        >
                          <span>{dest.label}</span>
                          <ArrowUpRight className="size-3" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {errorMessage && (
              <div className="flex items-start justify-between gap-2 rounded-xl border border-rose-400/35 bg-rose-950/70 px-3 py-2 text-[11px] text-rose-200 backdrop-blur-md">
                <div className="flex items-start gap-2">
                  <AlertCircle className="size-3.5 shrink-0 mt-0.5 text-rose-400" />
                  <span>{errorMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={dismissError}
                  className="font-mono text-[10px] text-rose-300 underline cursor-pointer shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sleek Pill Input Bar + Gemini-Style Portfolio "+" Menu + Voice Audio Message */}
      <div className="relative z-10 px-3.5 pb-3 pt-1.5">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/mp4,video/webm,video/quicktime,.md,.markdown,.txt,.pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            void handleFilesSelected(e.target.files);
            e.target.value = '';
          }}
        />
        <input
          ref={docInputRef}
          type="file"
          multiple
          accept=".md,.markdown,.txt,.pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            void handleFilesSelected(e.target.files);
            e.target.value = '';
          }}
        />

        {attachError && (
          <div className="mb-1.5 flex items-center justify-between gap-2 rounded-lg border border-rose-400/35 bg-rose-950/75 px-2.5 py-1 text-[10px] text-rose-200">
            <span className="truncate">{attachError}</span>
            <button
              type="button"
              onClick={() => setAttachError(null)}
              className="shrink-0 text-rose-300 hover:text-white cursor-pointer"
            >
              <X className="size-3" />
            </button>
          </div>
        )}

        {attachments.length > 0 && (
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            {attachments.map((att) => (
              <span
                key={att.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/75 pl-2 pr-1.5 py-1 text-[10px] text-neutral-200 backdrop-blur-md"
              >
                {att.kind === 'image' && att.previewUrl ? (
                  <img
                    src={att.previewUrl}
                    alt={att.name}
                    className="size-4 rounded-full object-cover"
                  />
                ) : att.kind === 'image' ? (
                  <ImageIcon className="size-3 text-[#32dfff]" />
                ) : att.kind === 'video' ? (
                  <Film className="size-3 text-[#32dfff]" />
                ) : (
                  <FileText className="size-3 text-[#32dfff]" />
                )}
                <span className="max-w-[115px] truncate">{att.name}</span>
                <button
                  type="button"
                  onClick={() =>
                    setAttachments((prev) => prev.filter((item) => item.id !== att.id))
                  }
                  aria-label={`Remove ${att.name}`}
                  className="flex size-4 items-center justify-center rounded-full text-neutral-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="size-2.5" />
                </button>
              </span>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div
            ref={plusMenuRef}
            className="relative flex items-center gap-1 rounded-full border border-white/12 bg-[#141821]/95 p-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.45)] backdrop-blur-md focus-within:border-[#32dfff]/55 transition-colors"
          >
            {/* Portfolio "+" Action Menu (Gemini-style popover) */}
            {isPlusMenuOpen && (
              <div
                role="menu"
                className="absolute bottom-full left-0 mb-2 w-56 overflow-hidden rounded-2xl border border-white/12 bg-[#161b26]/98 p-1.5 shadow-[0_18px_50px_rgba(0,0,0,0.75)] backdrop-blur-xl z-30"
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsPlusMenuOpen(false);
                    fileInputRef.current?.click();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[11.5px] text-neutral-200 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <Paperclip className="size-3.5 text-[#32dfff]" />
                  <span>Upload files (img, video, PDF)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlusMenuOpen(false);
                    docInputRef.current?.click();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[11.5px] text-neutral-200 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <FileText className="size-3.5 text-[#32dfff]" />
                  <span>Analyze PRD / MVP (.md, .pdf)</span>
                </button>

                <div className="my-1 border-t border-white/10" />

                <button
                  type="button"
                  onClick={() => {
                    setIsPlusMenuOpen(false);
                    setInput('Visualize a website concept in Amr style for: ');
                    textareaRef.current?.focus();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[11.5px] text-neutral-200 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <Sparkles className="size-3.5 text-[#32dfff]" />
                  <span>Visualize a concept</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlusMenuOpen(false);
                    sendMessage('Show me visuals of your projects and design style');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[11.5px] text-neutral-200 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <Palette className="size-3.5 text-[#32dfff]" />
                  <span>Show design style</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlusMenuOpen(false);
                    setInput('Estimate timeline & stack for my project: ');
                    textareaRef.current?.focus();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[11.5px] text-neutral-200 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <Calculator className="size-3.5 text-[#32dfff]" />
                  <span>Estimate a project</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlusMenuOpen(false);
                    sendMessage("What is Amr's core tech stack and architecture approach?");
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[11.5px] text-neutral-200 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <Layers className="size-3.5 text-[#32dfff]" />
                  <span>Explore tech stack</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlusMenuOpen(false);
                    sendMessage('How can I contact or book Amr for a project?');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[11.5px] text-neutral-200 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <Mail className="size-3.5 text-[#32dfff]" />
                  <span>Book / contact Amr</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsPlusMenuOpen((v) => !v)}
              disabled={isBusy || isRecording}
              title={isPlusMenuOpen ? 'Close menu' : 'Attach files or portfolio actions'}
              aria-label="Open portfolio actions and file upload menu"
              aria-expanded={isPlusMenuOpen}
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40 cursor-pointer"
            >
              {isPlusMenuOpen ? <X className="size-4" /> : <Plus className="size-4" />}
            </button>

            {isRecording ? (
              <div className="flex flex-1 items-center justify-between gap-2 px-2">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-rose-500 animate-pulse" />
                  <span className="font-mono text-[11px] text-rose-200">
                    Recording 0:{String(recordSec).padStart(2, '0')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void finishVoiceRecording(false)}
                  className="font-mono text-[10px] text-neutral-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  adjustHeight();
                }}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything..."
                aria-label="Ask Connor anything or attach a file"
                className="w-full resize-none border-0 bg-transparent px-1 py-1 text-xs leading-6 text-white placeholder:text-neutral-400 outline-none focus:outline-none focus-visible:outline-none ring-0 focus:ring-0 min-h-[24px] max-h-[84px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                style={{ overflowY: 'auto', outline: 'none', boxShadow: 'none' }}
              />
            )}

            {isBusy ? (
              <button
                type="button"
                onClick={stopGeneration}
                aria-label="Stop response"
                title="Stop response"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/40 hover:bg-rose-500/30 transition-colors cursor-pointer"
              >
                <Square className="size-3 fill-current" />
              </button>
            ) : isRecording ? (
              <button
                type="button"
                onClick={() => void finishVoiceRecording(true)}
                aria-label="Send voice message"
                title="Send voice message"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-[#050811] hover:bg-[#e2f7ff] shadow-[0_2px_12px_rgba(255,255,255,0.28)] cursor-pointer"
              >
                <ArrowUpIcon className="size-4 stroke-[2.25]" />
              </button>
            ) : canSend ? (
              <button
                type="submit"
                aria-label="Send message"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-[#050811] hover:bg-[#e2f7ff] shadow-[0_2px_12px_rgba(255,255,255,0.28)] transition-all cursor-pointer"
              >
                <ArrowUpIcon className="size-4 stroke-[2.25]" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void startVoiceRecording()}
                aria-label="Record voice message"
                title="Record voice audio message"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-[#050811] hover:bg-[#e2f7ff] shadow-[0_2px_12px_rgba(255,255,255,0.28)] transition-all cursor-pointer"
              >
                <Mic className="size-4 stroke-[2.1]" />
              </button>
            )}
          </div>
        </form>

        {/* Ruixen-Moon Centered Pill Quick Actions (compact, side-by-side, rotated per open) */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
          {visibleChips.map((chip, idx) => {
            const Icon = PROMPT_ICONS[(idx + openSeed) % PROMPT_ICONS.length];
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => sendMessage(chip.prompt)}
                className="inline-flex items-center gap-1 rounded-full border border-neutral-700/90 bg-black/55 px-2.5 py-1 text-[10px] whitespace-nowrap text-neutral-300 backdrop-blur-sm transition-colors hover:border-[#32dfff]/60 hover:bg-neutral-800/80 hover:text-white cursor-pointer"
              >
                <Icon className="size-2.5 shrink-0 text-[#32dfff]" />
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* In-Place Image Lightbox Preview (without leaving the current page) */}
      {lightboxMedia && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxMedia.title}
          onClick={() => setLightboxMedia(null)}
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#050811] shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-white">
                  {lightboxMedia.title}
                </p>
                {lightboxMedia.subtitle && (
                  <p className="truncate text-[11px] text-neutral-400">
                    {lightboxMedia.subtitle}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {lightboxMedia.isGenerated && lightboxMedia.src && (
                  <button
                    type="button"
                    onClick={() => {
                      const safeName =
                        lightboxMedia.title.toLowerCase().replace(/[^a-z0-9]+/gi, '-') ||
                        'connor-visual';
                      if (!lightboxMedia.src.includes('svg+xml')) {
                        const a = document.createElement('a');
                        a.href = lightboxMedia.src;
                        a.download = `${safeName}.png`;
                        a.click();
                        return;
                      }
                      const img = new Image();
                      img.onload = () => {
                        const canvas = document.createElement('canvas');
                        canvas.width = 1200;
                        canvas.height = 750;
                        const ctx = canvas.getContext('2d');
                        if (!ctx) return;
                        ctx.drawImage(img, 0, 0, 1200, 750);
                        const a = document.createElement('a');
                        a.href = canvas.toDataURL('image/png');
                        a.download = `${safeName}.png`;
                        a.click();
                      };
                      img.src = lightboxMedia.src;
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-[10px] text-white transition-colors hover:bg-white/20 cursor-pointer"
                  >
                    <Download className="size-3" />
                    <span>Save PNG</span>
                  </button>
                )}
                {lightboxMedia.href && (
                  <Link
                    to={lightboxMedia.href}
                    onClick={() => setLightboxMedia(null)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#32dfff]/40 bg-[#32dfff]/10 px-2.5 py-1 font-mono text-[10px] text-[#6cebff] transition-colors hover:bg-[#32dfff]/20 hover:text-white"
                  >
                    <span>Open page</span>
                    <ArrowUpRight className="size-3" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxMedia(null)}
                  aria-label="Close image preview"
                  className="flex size-7 items-center justify-center rounded-full border border-white/15 bg-black/60 text-neutral-300 transition-colors hover:border-white/40 hover:text-white cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            </div>

            <div className="bg-black/90 p-2 sm:p-3">
              {lightboxMedia.html ? (
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-[#050811]">
                  <iframe
                    title={lightboxMedia.title}
                    srcDoc={lightboxMedia.html}
                    sandbox=""
                    className="h-full w-full border-0"
                  />
                </div>
              ) : (
                <img
                  src={lightboxMedia.src}
                  alt={lightboxMedia.title}
                  className="max-h-[72vh] w-full rounded-xl object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
