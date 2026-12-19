'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageSquare, Sparkles } from 'lucide-react';
import { useAssistant } from '../context/AssistantContext';
import { ConnorViewerEngine } from '../engine/ConnorViewerEngine';
import { PresenceController } from '../engine/PresenceController';
import {
  buildCandidateAnchors,
  evaluateSpatialPlacement,
  getPodDimensions,
} from '../engine/SpatialPlacement';
import type {
  CharacterAnimationState,
  PresenceMode,
  PresenceSnapshot,
  SpatialCoords,
} from '../types/assistant.types';
import { AssistantPanel } from './AssistantPanel';

const RELOCATION_COOLDOWN_MS = 1800;

/**
 * Boxless Floating Spatial Companion + Compact Context-Aware Conversation Panel.
 * Connor floats directly in open viewport space (no widget box/card/border) and
 * holo-relocates smoothly when his current anchor would obscure key project content.
 */
export default function ConnorAssistant() {
  const {
    portfolioContext,
    isPanelOpen,
    openPanel,
    closePanel,
    registerCharacterBridge,
  } = useAssistant();

  const rootRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<PresenceController | null>(null);
  const engineRef = useRef<ConnorViewerEngine | null>(null);

  const [presence, setPresence] = useState<PresenceSnapshot>({
    mode: 'floating',
    targetMode: 'floating',
    phase: 'idle',
    isTransitioning: false,
  });
  const [charState, setCharState] = useState<CharacterAnimationState>('idle');
  const [ready, setReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [viewport, setViewport] = useState(() =>
    typeof window !== 'undefined'
      ? { w: window.innerWidth, h: window.innerHeight }
      : { w: 1280, h: 800 },
  );

  const [anchor, setAnchor] = useState<SpatialCoords>(() => {
    if (typeof window === 'undefined') {
      return {
        anchorId: 'bottom-right',
        left: 1100,
        top: 580,
        width: 158,
        height: 196,
        side: 'right',
      };
    }
    const { width, height } = getPodDimensions('floating', window.innerWidth, window.innerHeight);
    return buildCandidateAnchors(width, height, window.innerWidth, window.innerHeight)[0];
  });

  const anchorRef = useRef(anchor);
  anchorRef.current = anchor;
  const presenceRef = useRef(presence);
  presenceRef.current = presence;
  const panelOpenRef = useRef(isPanelOpen);
  panelOpenRef.current = isPanelOpen;
  const lastRelocateAtRef = useRef(0);

  // Run throttled spatial evaluation (scroll / resize / route / panel toggle)
  const runSpatialCheck = useCallback((allowRelocateAnimation: boolean) => {
    if (typeof window === 'undefined') return;
    const p = presenceRef.current;
    if (p.mode === 'hidden' || p.isTransitioning) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setViewport({ w: vw, h: vh });

    const modeKey = p.mode === 'full-body' ? 'full-body' : 'floating';
    const res = evaluateSpatialPlacement({
      currentAnchorId: anchorRef.current.anchorId,
      mode: modeKey,
      panelOpen: panelOpenRef.current,
      connorRootEl: rootRef.current,
    });

    // Always keep exact coordinates synced for current anchorId on resize/mode change
    if (res.anchor.anchorId === anchorRef.current.anchorId) {
      if (
        Math.abs(res.anchor.left - anchorRef.current.left) > 2 ||
        Math.abs(res.anchor.top - anchorRef.current.top) > 2 ||
        res.anchor.width !== anchorRef.current.width
      ) {
        setAnchor(res.anchor);
      }
      return;
    }

    if (!res.shouldRelocate) return;

    const now = performance.now();
    if (allowRelocateAnimation && now - lastRelocateAtRef.current < RELOCATION_COOLDOWN_MS) {
      return;
    }

    lastRelocateAtRef.current = now;
    if (allowRelocateAnimation && controllerRef.current) {
      controllerRef.current.relocate(() => {
        setAnchor(res.anchor);
      });
    } else {
      setAnchor(res.anchor);
    }
  }, []);

  useEffect(() => {
    const controller = new PresenceController('floating', (snap) => {
      setPresence(snap);
    });
    controllerRef.current = controller;

    const el = mountRef.current;
    if (!el) return () => controller.dispose();

    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') ||
        testCanvas.getContext('webgl') ||
        testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setWebglFailed(true);
        return () => controller.dispose();
      }
    } catch {
      setWebglFailed(true);
      return () => controller.dispose();
    }

    const engine = new ConnorViewerEngine(
      el,
      {
        onLoaded: () => setReady(true),
        onError: () => setWebglFailed(true),
        onStats: () => {},
        onPlaybackTick: () => {},
        onAnimationStateChange: (snap) => setCharState(snap.state),
      },
      {
        transparentBackground: true,
        showGrid: false,
        enableOrbit: true,
        initialMode: 'floating',
      },
    );

    engineRef.current = engine;
    controller.attachEngine(engine);

    registerCharacterBridge({
      setState: (st, opts) => engine.setState(st, opts),
      returnToIdle: () => engine.returnToIdle(),
      transitionPresence: (mode) => controller.transitionTo(mode),
    });

    const onVisibility = () => {
      if (document.hidden) {
        engine.setPaused(true);
      } else if (controller.getSnapshot().mode !== 'hidden') {
        engine.setPaused(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      registerCharacterBridge(null);
      controller.dispose();
      engine.dispose();
      controllerRef.current = null;
      engineRef.current = null;
    };
  }, [registerCharacterBridge]);

  // Throttled scroll + resize observer for spatial awareness
  useEffect(() => {
    let timer = 0;
    const scheduleCheck = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => runSpatialCheck(true), 360);
    };

    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
    };
  }, [runSpatialCheck]);

  // Re-evaluate placement smoothly after route changes, mode changes, or panel toggle
  useEffect(() => {
    const t = window.setTimeout(() => runSpatialCheck(true), 260);
    return () => window.clearTimeout(t);
  }, [portfolioContext.route, presence.mode, isPanelOpen, runSpatialCheck]);

  const isHidden = presence.mode === 'hidden';
  const isFull = presence.mode === 'full-body';

  const switchTo = (mode: PresenceMode) => {
    controllerRef.current?.transitionTo(mode);
  };

  const handleOpenConversation = () => {
    // Clicking the Floating Head triggers Full Holographic Emergence + opens compact chat
    if (isHidden) {
      switchTo('full-body');
    } else if (!isFull) {
      switchTo('full-body');
    }
    openPanel();
  };

  const handleMinimizePanel = () => {
    closePanel();
    // Returning from conversation smoothly dematerializes back to calm Floating Head
    if (isFull) switchTo('floating');
  };

  const handleHideAll = () => {
    closePanel();
    switchTo('hidden');
  };

  // Compute compact floating chat coordinates adjacent to Connor's spatial anchor
  const isMob = viewport.w < 640;
  const panelW = isMob ? Math.min(312, viewport.w - 20) : 356;
  const panelH = isMob ? Math.min(370, Math.round(viewport.h * 0.56)) : 410;
  const panelLeft = isMob
    ? Math.max(12, Math.min(viewport.w - panelW - 12, anchor.side === 'right' ? viewport.w - panelW - 12 : 12))
    : anchor.side === 'right'
      ? Math.max(16, anchor.left - panelW - 12)
      : Math.min(viewport.w - panelW - 16, anchor.left + anchor.width + 12);
  const panelTop = isMob
    ? anchor.top > viewport.h * 0.45
      ? Math.max(76, anchor.top - panelH - 8)
      : Math.min(viewport.h - panelH - 16, anchor.top + anchor.height + 8)
    : Math.max(88, Math.min(viewport.h - panelH - 18, anchor.top + anchor.height - panelH));

  return (
    <div ref={rootRef} data-connor-ui="true">
      {/* Hidden state: minimal summon pill (WebGL loop paused = 0 GPU usage) */}
      {isHidden && !presence.isTransitioning && (
        <button
          type="button"
          onClick={() => switchTo('floating')}
          aria-label="Summon Connor holographic companion"
          className="fixed bottom-[max(14px,env(safe-area-inset-bottom))] right-3.5 sm:bottom-5 sm:right-5 z-[95] inline-flex items-center gap-2 rounded-full border border-[#32dfff]/40 bg-[#07111c]/88 px-3.5 py-2 font-mono text-[11px] text-[#e6f7ff] backdrop-blur-xl shadow-[0_12px_36px_-8px_rgba(37,139,255,0.45)] transition-transform hover:scale-105 hover:border-[#32dfff] cursor-pointer"
        >
          <span className="size-2 rounded-full bg-[#32dfff] shadow-[0_0_10px_#32dfff] animate-pulse" />
          <span>Connor</span>
          <Sparkles className="size-3 text-[#32dfff]" />
        </button>
      )}

      {/* Boxless Floating 3D Hologram Character (NO card, NO background, NO border!) */}
      <div
        aria-label="Connor 3D Holographic Companion"
        style={
          isHidden
            ? { right: 16, bottom: 16, width: 4, height: 4 }
            : {
                left: anchor.left,
                top: anchor.top,
                width: anchor.width,
                height: anchor.height,
              }
        }
        className={[
          'group fixed z-[95] select-none',
          isHidden ? 'pointer-events-none opacity-0 overflow-hidden' : 'pointer-events-auto opacity-100',
        ].join(' ')}
      >
        {/* Transparent WebGL Hologram Canvas OR 2D fallback */}
        {webglFailed ? (
          <button
            type="button"
            onClick={handleOpenConversation}
            className="flex h-full w-full items-center justify-center cursor-pointer"
          >
            <span className="flex size-12 items-center justify-center rounded-full border border-[#32dfff]/50 bg-[#07111c]/80 font-display text-base font-semibold text-[#6cebff] shadow-[0_0_24px_rgba(50,223,255,0.4)]">
              C
            </span>
          </button>
        ) : (
          <div
            ref={mountRef}
            onMouseEnter={() => engineRef.current?.setHovered(true)}
            onMouseLeave={() => engineRef.current?.setHovered(false)}
            onClick={() => {
              if (!isPanelOpen && !presence.isTransitioning) {
                handleOpenConversation();
              }
            }}
            className={`h-full w-full ${!isPanelOpen ? 'cursor-pointer' : ''}`}
          />
        )}

        {/* Minimal Floating Trigger Pill directly beneath Connor's head / projection */}
        {!isHidden && (
          <div className="absolute inset-x-0 -bottom-1 z-20 flex justify-center">
            {!ready && !webglFailed ? (
              <span className="font-mono text-[9px] text-[#6cebff]/85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                Projecting…
              </span>
            ) : !isPanelOpen ? (
              <button
                type="button"
                onClick={handleOpenConversation}
                className="inline-flex items-center gap-1 rounded-full border border-[#32dfff]/30 bg-[#050811]/70 px-2.5 py-0.5 font-mono text-[9px] text-[#e6f7ff] backdrop-blur-sm transition-all hover:scale-105 hover:border-[#32dfff] cursor-pointer shadow-[0_4px_16px_rgba(5,8,17,0.75)] opacity-85 group-hover:opacity-100"
              >
                <MessageSquare className="size-2.5 text-[#32dfff]" />
                <span>Connor</span>
              </button>
            ) : (
              <span className="rounded-full bg-[#050811]/75 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#6cebff]">
                {charState}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Compact Ruixen-Moon Floating Conversation Panel beside Connor */}
      {!isHidden && isPanelOpen && (
        <div
          style={{
            left: panelLeft,
            top: panelTop,
            width: panelW,
            height: panelH,
          }}
          className="fixed z-[96] transition-[left,top] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          <AssistantPanel
            isFullBody={isFull}
            onToggleBodyMode={() => switchTo(isFull ? 'floating' : 'full-body')}
            onMinimize={handleMinimizePanel}
            onHide={handleHideAll}
          />
        </div>
      )}
    </div>
  );
}
