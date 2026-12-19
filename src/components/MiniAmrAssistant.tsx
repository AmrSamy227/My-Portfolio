'use client';

import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Footprints,
  MessageCircle,
  Pause,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useRouter } from '../lib/router';
import { person } from '../data/site';
import {
  answerVisitorQuestion,
  getIdleGreeting,
  getPageArrivalTip,
  QUICK_PROMPTS,
  type AssistantAction,
} from '../data/assistantKnowledge';

const MiniAmr3D = lazy(() => import('./MiniAmr3D'));

interface ChatMessage {
  id: string;
  role: 'amr' | 'user';
  text: string;
  actions?: AssistantAction[];
}

const IDLE_MS = 14000;

export function MiniAmrAssistant() {
  const { path, navigate } = useRouter();

  const [mounted, setMounted] = useState(false);
  const [roaming, setRoaming] = useState(true);
  const [isWalking, setIsWalking] = useState(true);
  const [isWaving, setIsWaving] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [posX, setPosX] = useState(28);
  const [chatOpen, setChatOpen] = useState(false);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'amr',
      text: "Hey! I'm Mini-Amr. Ask me anything about my projects, stack, NASA Space Apps, or how we can work together.",
      actions: [
        { label: 'Explore Work', href: '/work' },
        { label: 'Open CV', href: '/Amr-Sami-CV.pdf', external: true },
      ],
    },
  ]);

  const posXRef = useRef(28);
  const dirRef = useRef<1 | -1>(1);
  const pauseUntilRef = useRef(0);
  const hoverRef = useRef(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const idleTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const pathRef = useRef(path);
  pathRef.current = path;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Autonomous walking patrol across bottom viewport
  useEffect(() => {
    if (!mounted) return undefined;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduce) {
      setIsWalking(false);
      return undefined;
    }

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const maxX = Math.max(32, window.innerWidth - 96);
      const shouldWalk =
        roaming && !chatOpen && !hoverRef.current && !bubbleText && now > pauseUntilRef.current;

      if (shouldWalk) {
        setIsWalking(true);
        const speed = 38; // px per second — relaxed natural stroll
        let nextX = posXRef.current + dirRef.current * speed * dt;

        if (nextX >= maxX) {
          nextX = maxX;
          dirRef.current = -1;
          setDirection(-1);
          pauseUntilRef.current = now + 1800;
          setIsWaving(true);
          window.setTimeout(() => setIsWaving(false), 1600);
        } else if (nextX <= 20) {
          nextX = 20;
          dirRef.current = 1;
          setDirection(1);
          pauseUntilRef.current = now + 1800;
          setIsWaving(true);
          window.setTimeout(() => setIsWaving(false), 1600);
        } else if (Math.random() < 0.0025) {
          // Occasional natural pause to look around
          pauseUntilRef.current = now + 2000;
        }

        posXRef.current = nextX;
        setPosX(nextX);
      } else {
        setIsWalking(false);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mounted, roaming, chatOpen, bubbleText]);

  // Idle detection: pop up helpful English prompt if visitor stops moving for 14s
  useEffect(() => {
    if (!mounted) return undefined;

    const resetIdle = () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      if (chatOpen) return;

      idleTimerRef.current = window.setTimeout(() => {
        setBubbleText(getIdleGreeting(pathRef.current));
        setIsWaving(true);
        window.setTimeout(() => setIsWaving(false), 2400);
      }, IDLE_MS);
    };

    resetIdle();
    const events = ['pointermove', 'keydown', 'scroll', 'touchstart'] as const;
    events.forEach((ev) => window.addEventListener(ev, resetIdle, { passive: true }));

    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetIdle));
    };
  }, [mounted, chatOpen]);

  // Contextual arrival tip when switching routes
  useEffect(() => {
    if (!mounted || chatOpen) return undefined;
    const tip = getPageArrivalTip(path);
    if (!tip) return undefined;

    const showTimer = window.setTimeout(() => {
      setBubbleText(tip);
      setIsWaving(true);
      window.setTimeout(() => setIsWaving(false), 1800);
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
      bubbleTimerRef.current = window.setTimeout(() => {
        setBubbleText((curr) => (curr === tip ? null : curr));
      }, 4800);
    }, 900);

    return () => {
      window.clearTimeout(showTimer);
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    };
  }, [path, mounted, chatOpen]);

  // Scroll chat to bottom on new message
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, thinking, chatOpen]);

  const askQuestion = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setThinking(true);

    window.setTimeout(() => {
      const reply = answerVisitorQuestion(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'amr',
          text: reply.text,
          actions: reply.actions,
        },
      ]);
      setThinking(false);
      setIsTalking(true);
      window.setTimeout(() => setIsTalking(false), 2600);
    }, 420);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    askQuestion(input);
  };

  const handleAction = async (action: AssistantAction) => {
    if (action.copyEmail) {
      try {
        await navigator.clipboard.writeText(person.email);
        setCopiedEmail(true);
        window.setTimeout(() => setCopiedEmail(false), 2000);
      } catch {
        window.location.href = `mailto:${person.email}`;
      }
      return;
    }
    if (action.href) {
      if (action.external) {
        window.open(action.href, '_blank', 'noopener,noreferrer');
      } else {
        setChatOpen(false);
        navigate(action.href);
      }
    }
  };

  if (!mounted) return null;

  // Keep popup anchored inside viewport horizontally regardless of where Mini-Amr is walking
  const winW = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const alignRight = posX > winW * 0.52;

  return (
    <div
      className="fixed bottom-3 left-0 z-[95] pointer-events-none select-none"
      style={{ transform: `translate3d(${posX.toFixed(1)}px, 0px, 0px)` }}
    >
      {/* Proactive Speech Bubble when idle or arriving on a new page */}
      <AnimatePresence>
        {bubbleText && !chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={[
              'pointer-events-auto absolute bottom-[114px] w-[248px] sm:w-[272px] rounded-2xl border border-[#38bdf8]/40 bg-[#060c1a]/95 p-3.5 text-left text-xs text-[#e6eefc] shadow-[0_18px_48px_-12px_rgba(30,63,216,0.55)] backdrop-blur-xl',
              alignRight ? 'right-0' : 'left-0',
            ].join(' ')}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#38bdf8]">
                <Sparkles className="size-3" />
                <span>Mini-Amr</span>
              </div>
              <button
                type="button"
                onClick={() => setBubbleText(null)}
                aria-label="Dismiss tip"
                className="text-[#8fa0bd] hover:text-white cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            </div>

            <p className="mt-1.5 leading-relaxed text-[#dbeafe]">{bubbleText}</p>

            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setBubbleText(null);
                  setChatOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1e3fd8] px-3 py-1 text-[11px] font-medium text-white transition-colors hover:bg-[#38bdf8] hover:text-[#050811] cursor-pointer"
              >
                <MessageCircle className="size-3" />
                Ask me
              </button>
              <button
                type="button"
                onClick={() => setBubbleText(null)}
                className="rounded-full px-2.5 py-1 text-[11px] text-[#94a3b8] hover:text-white cursor-pointer"
              >
                Later
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Ask-Amr Chat Drawer */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={[
              'pointer-events-auto absolute bottom-[116px] flex h-[390px] w-[min(330px,calc(100vw-32px))] flex-col overflow-hidden rounded-3xl border border-[#38bdf8]/35 bg-[#050914]/96 text-[#f6f8ff] shadow-[0_28px_72px_-16px_rgba(5,8,17,0.9)] backdrop-blur-2xl',
              alignRight ? 'right-0' : 'left-0',
            ].join(' ')}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#0b1328]/80 px-4 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative flex size-8 shrink-0 items-center justify-center rounded-full border border-[#38bdf8]/55 bg-gradient-to-br from-[#1e3fd8] to-[#081024] font-display text-xs font-bold text-white shadow-[0_0_16px_rgba(56,189,248,0.45)]">
                  A✦
                  <span className="absolute bottom-0 right-0 size-2 rounded-full bg-[#38bdf8] ring-2 ring-[#050811]" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-display text-xs font-semibold text-white">
                    Mini-Amr · AI Guide
                  </p>
                  <p className="truncate font-mono text-[10px] text-[#7dd3fc]">
                    Ask me anything in English
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setRoaming((r) => !r)}
                  title={roaming ? 'Park avatar in corner' : 'Let avatar walk'}
                  aria-label={roaming ? 'Pause walking' : 'Resume walking'}
                  className="flex size-7 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#9fb2ce] transition-colors hover:border-[#38bdf8]/50 hover:text-white cursor-pointer"
                >
                  {roaming ? <Pause className="size-3.5" /> : <Footprints className="size-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setChatOpen(false)}
                  aria-label="Close chat"
                  className="flex size-7 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#9fb2ce] transition-colors hover:border-[#38bdf8]/50 hover:text-white cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={chatScrollRef}
              className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3 text-xs [scrollbar-width:thin]"
            >
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={[
                      'max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed',
                      m.role === 'user'
                        ? 'rounded-br-sm bg-[#1e3fd8] text-white'
                        : 'rounded-bl-sm border border-white/10 bg-[#0c1428] text-[#dce7f9]',
                    ].join(' ')}
                  >
                    {m.text}
                  </div>

                  {m.actions && m.actions.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {m.actions.map((act) => (
                        <button
                          key={act.label}
                          type="button"
                          onClick={() => void handleAction(act)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#38bdf8]/35 bg-[#38bdf8]/10 px-2.5 py-1 font-mono text-[10px] text-[#7dd3fc] transition-colors hover:bg-[#38bdf8] hover:text-[#050811] cursor-pointer"
                        >
                          {act.copyEmail && copiedEmail ? (
                            <>
                              <Check className="size-3" />
                              Copied!
                            </>
                          ) : (
                            <>
                              {act.label}
                              <ArrowUpRight className="size-3" />
                            </>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {thinking && (
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-white/10 bg-[#0c1428] px-3 py-2 text-[11px] text-[#7dd3fc]">
                  <span className="size-1.5 animate-bounce rounded-full bg-[#38bdf8]" />
                  <span
                    className="size-1.5 animate-bounce rounded-full bg-[#38bdf8]"
                    style={{ animationDelay: '0.15s' }}
                  />
                  <span
                    className="size-1.5 animate-bounce rounded-full bg-[#38bdf8]"
                    style={{ animationDelay: '0.3s' }}
                  />
                </div>
              )}
            </div>

            {/* Quick Suggestion Chips */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-white/10 px-3 py-2 no-scrollbar">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => askQuestion(q)}
                  className="shrink-0 rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[10.5px] text-[#cbd5e1] transition-colors hover:border-[#38bdf8]/50 hover:text-white cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-white/10 bg-[#070d1c] px-3 py-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects, skills, CV..."
                className="h-8 flex-1 min-w-0 rounded-full border border-white/12 bg-white/[0.04] px-3.5 text-xs text-white placeholder:text-[#64748b] focus:border-[#38bdf8] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send question"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#38bdf8] text-[#050811] transition-transform hover:scale-105 cursor-pointer"
              >
                <Send className="size-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3D Animated Walking Mini-Amr Character (Three.js + React Three Fiber) */}
      <button
        type="button"
        onClick={() => {
          setBubbleText(null);
          setChatOpen((o) => !o);
        }}
        onMouseEnter={() => {
          hoverRef.current = true;
          setIsWaving(true);
        }}
        onMouseLeave={() => {
          hoverRef.current = false;
          setIsWaving(false);
        }}
        aria-label={chatOpen ? 'Close Mini-Amr 3D assistant' : 'Talk to Mini-Amr 3D'}
        className="pointer-events-auto group relative flex flex-col items-center cursor-pointer focus:outline-none"
      >
        <Suspense fallback={<div className="size-[112px]" />}>
          <MiniAmr3D
            isWalking={isWalking}
            isWaving={isWaving}
            isTalking={isTalking || thinking || Boolean(bubbleText)}
            direction={direction}
            faceForward={chatOpen || isWaving || Boolean(bubbleText)}
            size={112}
          />
        </Suspense>
      </button>
    </div>
  );
}
