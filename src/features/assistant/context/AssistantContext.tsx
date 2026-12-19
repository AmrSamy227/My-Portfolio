'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from '../../../lib/router';
import { ConnorApiError, streamConnorChat } from '../services/connorClient';
import type {
  CharacterAnimationState,
  CharacterStateOptions,
  ChatAttachment,
  ChatMessage,
  ConversationStatus,
  PortfolioContextSnapshot,
  PresenceMode,
} from '../types/assistant.types';
import { resolvePortfolioContext } from './PortfolioContext';

export interface CharacterBridge {
  setState: (state: CharacterAnimationState, options?: CharacterStateOptions) => boolean;
  returnToIdle: () => void;
  transitionPresence: (mode: PresenceMode) => void;
}

interface AssistantContextValue {
  portfolioContext: PortfolioContextSnapshot;
  isPanelOpen: boolean;
  hasGreeted: boolean;
  messages: ChatMessage[];
  status: ConversationStatus;
  errorMessage: string | null;
  openPanel: () => void;
  closePanel: () => void;
  sendMessage: (text: string, attachments?: ChatAttachment[]) => void;
  stopGeneration: () => void;
  clearConversation: () => void;
  dismissError: () => void;
  registerCharacterBridge: (bridge: CharacterBridge | null) => void;
}

const AssistantContext = createContext<AssistantContextValue | null>(null);

export function AssistantProvider({ children }: { children: ReactNode }) {
  const { path } = useRouter();
  const portfolioContext = useMemo(() => resolvePortfolioContext(path), [path]);

  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ConversationStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const bridgeRef = useRef<CharacterBridge | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]);
  const pendingBufferRef = useRef('');
  const pendingDestinationsRef = useRef<ChatMessage['destinations']>(undefined);
  const pendingMediaRef = useRef<ChatMessage['media']>(undefined);
  const activeAssistantIdRef = useRef<string | null>(null);
  const streamDoneRef = useRef(false);
  const typeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const stopTypewriter = useCallback(() => {
    if (typeTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearInterval(typeTimerRef.current);
      typeTimerRef.current = null;
    }
    pendingBufferRef.current = '';
    pendingDestinationsRef.current = undefined;
    pendingMediaRef.current = undefined;
    activeAssistantIdRef.current = null;
    streamDoneRef.current = false;
  }, []);

  const abortInFlight = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    stopTypewriter();
  }, [stopTypewriter]);

  const startTypewriter = useCallback(
    (assistantMsgId: string) => {
      if (typeTimerRef.current !== null) return;
      activeAssistantIdRef.current = assistantMsgId;
      streamDoneRef.current = false;

      typeTimerRef.current = window.setInterval(() => {
        const buf = pendingBufferRef.current;
        if (buf.length > 0) {
          // Snappy real-time word-by-word flow that never lags behind incoming SSE chunks
          const step = Math.max(3, Math.ceil(buf.length / 6));
          const chunk = buf.slice(0, step);
          pendingBufferRef.current = buf.slice(step);

          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId ? { ...m, content: m.content + chunk } : m,
            ),
          );
          return;
        }

        if (streamDoneRef.current) {
          const finalDestinations = pendingDestinationsRef.current;
          const finalMedia = pendingMediaRef.current;
          stopTypewriter();
          if (
            (finalDestinations && finalDestinations.length > 0) ||
            (finalMedia && finalMedia.length > 0)
          ) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      ...(finalDestinations?.length ? { destinations: finalDestinations } : {}),
                      ...(finalMedia?.length ? { media: finalMedia } : {}),
                    }
                  : m,
              ),
            );
          }
          setStatus('idle');
          bridgeRef.current?.setState('speaking', { durationMs: 1200 });
        }
      }, 16);
    },
    [stopTypewriter],
  );

  useEffect(() => {
    return () => abortInFlight();
  }, [abortInFlight]);

  const registerCharacterBridge = useCallback((bridge: CharacterBridge | null) => {
    bridgeRef.current = bridge;
  }, []);

  const openPanel = useCallback(() => {
    setIsPanelOpen(true);
    setErrorMessage(null);
    if (!hasGreeted) {
      setHasGreeted(true);
      bridgeRef.current?.setState('greeting', { durationMs: 2200 });
    } else {
      bridgeRef.current?.setState('listening', { autoReturnToIdle: false });
    }
  }, [hasGreeted]);

  const closePanel = useCallback(() => {
    abortInFlight();
    setStatus('idle');
    setIsPanelOpen(false);
    bridgeRef.current?.returnToIdle();
  }, [abortInFlight]);

  const stopGeneration = useCallback(() => {
    abortInFlight();
    setStatus('idle');
    // Remove empty streaming placeholder if stopped before first token
    setMessages((prev) =>
      prev.filter((m, idx) => !(idx === prev.length - 1 && m.role === 'assistant' && !m.content.trim())),
    );
    bridgeRef.current?.returnToIdle();
  }, [abortInFlight]);

  const sendMessage = useCallback(
    async (rawText: string, attachments?: ChatAttachment[]) => {
      const trimmed = rawText.trim();
      const hasAttachments = Boolean(attachments && attachments.length > 0);
      if ((!trimmed && !hasAttachments) || status === 'thinking' || status === 'streaming') return;
      if (trimmed.length > 600) {
        setStatus('error');
        setErrorMessage('Please keep your message under 600 characters.');
        return;
      }

      abortInFlight();
      setErrorMessage(null);

      const hasAudioOnly = !trimmed && Boolean(attachments?.some((a) => a.kind === 'audio'));

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed || (hasAudioOnly ? '' : 'Analyze attached file(s)'),
        timestamp: Date.now(),
        contextBadge: portfolioContext.contextBadge,
        ...(hasAttachments ? { attachments } : {}),
      };
      const assistantMsgId = `a-${Date.now() + 1}`;
      const historyForApi = [...messagesRef.current, userMsg];

      // Add assistant bubble immediately (renders MessageLoading until first token arrives)
      setMessages((prev) => [
        ...prev,
        userMsg,
        {
          id: assistantMsgId,
          role: 'assistant',
          content: '',
          timestamp: Date.now(),
          contextBadge: portfolioContext.contextBadge,
        },
      ]);
      setStatus('thinking');
      bridgeRef.current?.setState('thinking', { autoReturnToIdle: false });

      const controller = new AbortController();
      abortRef.current = controller;
      let hasReceivedToken = false;

      try {
        await streamConnorChat({
          route: portfolioContext.route,
          messages: historyForApi,
          signal: controller.signal,
          onDelta: (chunk) => {
            if (!hasReceivedToken) {
              hasReceivedToken = true;
              setStatus('streaming');
              bridgeRef.current?.setState('speaking', { autoReturnToIdle: false });
              startTypewriter(assistantMsgId);
            }
            pendingBufferRef.current += chunk;
          },
          onDone: (destinations, media) => {
            if (!hasReceivedToken) {
              setStatus('idle');
              bridgeRef.current?.returnToIdle();
              return;
            }
            pendingDestinationsRef.current = destinations;
            pendingMediaRef.current = media;
            streamDoneRef.current = true;
          },
        });
      } catch (err) {
        if (err instanceof ConnorApiError && err.code === 'CANCELLED') {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to reach Connor AI right now. Please try again.';
        setMessages((prev) =>
          prev.filter((m) => !(m.id === assistantMsgId && !m.content.trim())),
        );
        setStatus('error');
        setErrorMessage(message);
        bridgeRef.current?.returnToIdle();
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [abortInFlight, portfolioContext, startTypewriter, status],
  );

  const clearConversation = useCallback(() => {
    abortInFlight();
    setMessages([]);
    setStatus('idle');
    setErrorMessage(null);
    bridgeRef.current?.setState(isPanelOpen ? 'listening' : 'idle', {
      autoReturnToIdle: false,
    });
  }, [abortInFlight, isPanelOpen]);

  const dismissError = useCallback(() => {
    setStatus('idle');
    setErrorMessage(null);
  }, []);

  const value = useMemo<AssistantContextValue>(
    () => ({
      portfolioContext,
      isPanelOpen,
      hasGreeted,
      messages,
      status,
      errorMessage,
      openPanel,
      closePanel,
      sendMessage,
      stopGeneration,
      clearConversation,
      dismissError,
      registerCharacterBridge,
    }),
    [
      portfolioContext,
      isPanelOpen,
      hasGreeted,
      messages,
      status,
      errorMessage,
      openPanel,
      closePanel,
      sendMessage,
      stopGeneration,
      clearConversation,
      dismissError,
      registerCharacterBridge,
    ],
  );

  return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>;
}

export function useAssistant(): AssistantContextValue {
  const ctx = useContext(AssistantContext);
  if (!ctx) {
    throw new Error('useAssistant must be used inside <AssistantProvider>');
  }
  return ctx;
}
