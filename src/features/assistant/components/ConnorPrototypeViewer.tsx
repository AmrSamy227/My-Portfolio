'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Box,
  Camera,
  Cpu,
  Eye,
  Grid,
  Layers,
  Monitor,
  Pause,
  Play,
  Power,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Sparkles,
  Sun,
  Zap,
} from 'lucide-react';
import { Link } from '../../../lib/router';
import { CAMERA_PRESETS, ConnorViewerEngine } from '../engine/ConnorViewerEngine';
import { PresenceController } from '../engine/PresenceController';
import {
  DEFAULT_HOLOGRAM_PARAMS,
  type HologramParams,
} from '../engine/HologramMaterial';
import type {
  AnimationStateSnapshot,
  CameraPresetId,
  CharacterAction,
  CharacterAnimationState,
  ConnorDebugOptions,
  ConnorHologramTelemetry,
  ConnorJointInfo,
  ConnorModelMetrics,
  ConnorPerfStats,
  ConnorPresenceDebug,
  ConnorProceduralOverrides,
  PresenceMode,
  PresenceSnapshot,
} from '../types/assistant.types';

const DEFAULT_DEBUG: ConnorDebugOptions = {
  showSkeleton: false,
  showBounds: false,
  showGrid: true,
  wireframe: false,
  autoRotate: false,
  keyLightIntensity: 2.2,
  rimLightIntensity: 1.85,
};

const DEFAULT_PROCEDURAL: ConnorProceduralOverrides = {
  blinkAmount: 0,
  headYawDeg: 0,
  headPitchDeg: 0,
  antennaSwayDeg: 0,
};

export default function ConnorPrototypeViewer() {
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<ConnorViewerEngine | null>(null);
  const presenceCtrlRef = useRef<PresenceController | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<ConnorModelMetrics | null>(null);
  const [stats, setStats] = useState<ConnorPerfStats | null>(null);
  const [presenceDebug, setPresenceDebug] = useState<ConnorPresenceDebug | null>(null);
  const [secondaryMotion, setSecondaryMotion] = useState(true);
  const [joints, setJoints] = useState<ConnorJointInfo[]>([]);

  const [activeClip, setActiveClip] = useState<number>(3);
  const [isPlaying, setIsPlaying] = useState(true);
  const [loopClip, setLoopClip] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [crossFade, setCrossFade] = useState(0.35);
  const [playback, setPlayback] = useState({ time: 0, duration: 0, running: false });

  const [activePreset, setActivePreset] = useState<CameraPresetId>('threeQuarter');
  const [mobilePreview, setMobilePreview] = useState(false);
  const [debug, setDebug] = useState<ConnorDebugOptions>(DEFAULT_DEBUG);
  const [procedural, setProcedural] = useState<ConnorProceduralOverrides>(DEFAULT_PROCEDURAL);
  const [holoParams, setHoloParams] = useState<HologramParams>(DEFAULT_HOLOGRAM_PARAMS);
  const [holoTelemetry, setHoloTelemetry] = useState<ConnorHologramTelemetry>({
    state: 'dematerialized',
    reveal: 0,
    baseIntensity: 0,
    particleCount: 85,
  });
  const [presence, setPresence] = useState<PresenceSnapshot>({
    mode: 'full-body',
    targetMode: 'full-body',
    phase: 'idle',
    isTransitioning: false,
  });
  const [animState, setAnimState] = useState<AnimationStateSnapshot>({
    state: 'idle',
    priority: 10,
    interruptible: true,
    activeClipIndex: 3,
    activeClipName: 'pose 4 - warm welcome',
    transitionProgress: 1,
    secondaryBlend: 1,
    holoPulseBoost: 0,
    isPresenceLocked: false,
  });
  const [stressRunning, setStressRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<'states' | 'hologram' | 'clips' | 'rig' | 'materials'>('states');

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return undefined;

    // WebGL availability guard
    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') ||
        testCanvas.getContext('webgl') ||
        testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setError('WebGL is unavailable in this browser environment.');
        setLoading(false);
        return undefined;
      }
    } catch {
      setError('Failed to initialize WebGL context.');
      setLoading(false);
      return undefined;
    }

    const engine = new ConnorViewerEngine(el, {
      onLoaded: (m) => {
        setMetrics(m);
        setJoints(m.joints);
        setLoading(false);
      },
      onError: (msg) => {
        setError(msg);
        setLoading(false);
      },
      onStats: (s, liveJoints, pDebug) => {
        setStats(s);
        setJoints(liveJoints);
        if (pDebug) setPresenceDebug(pDebug);
      },
      onPlaybackTick: (time, duration, running) => {
        setPlayback({ time, duration, running });
      },
      onHologramChange: (telemetry) => {
        setHoloTelemetry(telemetry);
      },
      onAnimationStateChange: (snap) => {
        setAnimState(snap);
      },
    });

    engineRef.current = engine;
    const presenceCtrl = new PresenceController('full-body', (snap) => setPresence(snap));
    presenceCtrlRef.current = presenceCtrl;
    presenceCtrl.attachEngine(engine);

    return () => {
      presenceCtrl.dispose();
      engine.dispose();
      presenceCtrlRef.current = null;
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setDebugOptions(debug);
  }, [debug]);

  useEffect(() => {
    engineRef.current?.setProceduralOverrides(procedural);
  }, [procedural]);

  useEffect(() => {
    engineRef.current?.setHologramParams(holoParams);
  }, [holoParams]);

  const handleSelectClip = (idx: number) => {
    setActiveClip(idx);
    setIsPlaying(true);
    engineRef.current?.playClip(idx, crossFade);
  };

  const togglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    engineRef.current?.setPlaying(next);
  };

  const toggleLoop = () => {
    const next = !loopClip;
    setLoopClip(next);
    engineRef.current?.setLoopClip(next);
  };

  const handleSpeed = (val: number) => {
    setSpeed(val);
    engineRef.current?.setPlaybackSpeed(val);
  };

  const handlePreset = (id: CameraPresetId) => {
    setActivePreset(id);
    engineRef.current?.setCameraPreset(id);
  };

  const triggerBlink = () => {
    setProcedural((p) => ({ ...p, blinkAmount: 1 }));
    window.setTimeout(() => {
      setProcedural((p) => ({ ...p, blinkAmount: 0 }));
    }, 140);
  };

  const runRapidStateStressTest = () => {
    if (stressRunning || !engineRef.current) return;
    setStressRunning(true);
    const seq: CharacterAnimationState[] = [
      'greeting',
      'listening',
      'thinking',
      'speaking',
      'explaining',
      'greeting',
      'idle',
    ];
    seq.forEach((st, idx) => {
      window.setTimeout(() => {
        engineRef.current?.setState(st);
        if (idx === seq.length - 1) setStressRunning(false);
      }, idx * 320);
    });
  };

  return (
    <div className="min-h-screen bg-[#07111c] text-[#f6f8ff] pt-24 pb-12 px-4 sm:px-6">
      <div className="mx-auto max-w-[1440px]">
        {/* Top Lab Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs text-[#32dfff]">
              <span className="size-2 rounded-full bg-[#32dfff] animate-pulse" />
              <span>PHASE 4 · CENTRALIZED ANIMATION CONTROLLER</span>
              <span className="text-white/30">·</span>
              <span className="text-[#8fa0bd]">/connor-lab (unlisted)</span>
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-medium tracking-tight text-white">
              Connor — Animation &amp; Interaction States Lab
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobilePreview((v) => !v)}
              className={[
                'inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs transition-colors cursor-pointer',
                mobilePreview
                  ? 'border-[#32dfff] bg-[#32dfff]/15 text-[#32dfff]'
                  : 'border-white/15 bg-white/[0.04] text-[#cbd5e1] hover:border-white/30',
              ].join(' ')}
            >
              {mobilePreview ? <Smartphone className="size-3.5" /> : <Monitor className="size-3.5" />}
              {mobilePreview ? 'Mobile Viewport (390×700)' : 'Desktop Viewport'}
            </button>

            <Link
              to="/"
              className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 font-mono text-xs text-[#cbd5e1] transition-colors hover:border-[#32dfff] hover:text-white"
            >
              ← Back to Portfolio
            </Link>
          </div>
        </div>

        {/* Main 12-Col Lab Grid */}
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Left: 3D Viewport + Live Diagnostics Strip */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="flex justify-center rounded-3xl border border-white/10 bg-[#050b14] p-2 sm:p-3 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
              <div
                className={[
                  'relative overflow-hidden rounded-2xl border border-white/10 bg-[#07111c] transition-all duration-300',
                  mobilePreview ? 'w-[390px] h-[640px] max-w-full' : 'w-full h-[540px] sm:h-[640px]',
                ].join(' ')}
              >
                <div ref={mountRef} className="h-full w-full" />

                {/* Loading / Error Overlays */}
                {loading && (
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#07111c]/90 backdrop-blur-sm">
                    <RefreshCw className="size-6 animate-spin text-[#32dfff]" />
                    <p className="font-mono text-xs text-[#a5d8ff]">
                      Loading poddy_m1 GLB (7.63 MB)…
                    </p>
                  </div>
                )}

                {error && (
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[#07111c] p-6 text-center">
                    <p className="font-display text-lg font-medium text-rose-400">
                      3D Viewer Unavailable
                    </p>
                    <p className="max-w-md font-mono text-xs text-[#9fb2ce]">{error}</p>
                  </div>
                )}

                {/* Top-left Camera Presets Overlay */}
                <div className="pointer-events-auto absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
                  {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((pid) => {
                    const p = CAMERA_PRESETS[pid];
                    const active = activePreset === pid;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => handlePreset(pid)}
                        className={[
                          'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] backdrop-blur-md transition-colors cursor-pointer',
                          active
                            ? 'border-[#32dfff]/70 bg-[#258bff]/25 text-white'
                            : 'border-white/15 bg-[#07111c]/75 text-[#cbd5e1] hover:border-white/35',
                        ].join(' ')}
                      >
                        <Camera className="size-3 text-[#32dfff]" />
                        {p.label}
                      </button>
                    );
                  })}
                </div>

                {/* Bottom-left Quick Debug Helper Pills */}
                <div className="pointer-events-auto absolute bottom-3 left-3 z-10 flex flex-wrap gap-1.5">
                  {[
                    { key: 'showSkeleton' as const, label: 'Skeleton', icon: Cpu },
                    { key: 'showBounds' as const, label: 'Bounds', icon: Box },
                    { key: 'showGrid' as const, label: 'Grid', icon: Grid },
                    { key: 'wireframe' as const, label: 'Wireframe', icon: Layers },
                    { key: 'autoRotate' as const, label: 'Orbit', icon: RefreshCw },
                  ].map(({ key, label, icon: Icon }) => {
                    const active = debug[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setDebug((d) => ({ ...d, [key]: !d[key] }))}
                        className={[
                          'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10.5px] backdrop-blur-md transition-colors cursor-pointer',
                          active
                            ? 'border-[#32dfff]/70 bg-[#32dfff]/20 text-[#6cebff]'
                            : 'border-white/15 bg-[#07111c]/75 text-[#9fb2ce] hover:text-white',
                        ].join(' ')}
                      >
                        <Icon className="size-3" />
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Top-right Live Performance Pill */}
                {stats && (
                  <div className="pointer-events-none absolute right-3 top-3 z-10 rounded-xl border border-white/10 bg-[#07111c]/80 px-3 py-1.5 font-mono text-[10.5px] text-[#cbd5e1] backdrop-blur-md">
                    <span className="text-[#32dfff] font-semibold">{stats.fps} FPS</span>
                    <span className="mx-1.5 text-white/25">·</span>
                    <span>{stats.drawCalls} calls</span>
                    <span className="mx-1.5 text-white/25">·</span>
                    <span>{stats.triangles.toLocaleString()} tris</span>
                    <span className="mx-1.5 text-white/25">·</span>
                    <span>DPR {stats.dpr}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Technical Telemetry Bar */}
            {metrics && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl border border-white/10 bg-[#0b1626] p-3.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#6cebff]">
                    Normalized Scale
                  </span>
                  <p className="mt-1 font-display text-lg font-medium text-white">
                    {metrics.normalizedScale}×
                  </p>
                  <p className="font-mono text-[10px] text-[#8fa0bd]">
                    Raw H: {metrics.rawSize[1]} → {metrics.normalizedSize[1]}u
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0b1626] p-3.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#6cebff]">
                    Ground Pivot Y
                  </span>
                  <p className="mt-1 font-display text-lg font-medium text-white">
                    {metrics.groundOffsetY}
                  </p>
                  <p className="font-mono text-[10px] text-[#8fa0bd]">
                    Base grounded at Y = 0
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0b1626] p-3.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#6cebff]">
                    Geometry &amp; Rig
                  </span>
                  <p className="mt-1 font-display text-lg font-medium text-white">
                    {metrics.meshCount} meshes · {metrics.jointCount} joints
                  </p>
                  <p className="font-mono text-[10px] text-[#8fa0bd]">
                    {metrics.vertexCount.toLocaleString()} vertices
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0b1626] p-3.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#6cebff]">
                    GPU Memory
                  </span>
                  <p className="mt-1 font-display text-lg font-medium text-white">
                    {stats ? `${stats.geometries} geo · ${stats.textures} tex` : '—'}
                  </p>
                  <p className="font-mono text-[10px] text-[#8fa0bd]">
                    6 pose clips ({metrics.materials.length} materials)
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right: Inspector Tabs (Clips / Procedural Rig / Materials) */}
          <div className="lg:col-span-4 rounded-3xl border border-white/10 bg-[#0b1626] p-5 flex flex-col gap-5">
            {/* Tab Switcher */}
            <div className="grid grid-cols-5 gap-1 rounded-2xl bg-[#07111c] p-1 border border-white/10">
              {[
                { id: 'states' as const, label: 'States', icon: Sparkles },
                { id: 'hologram' as const, label: 'Holo', icon: Zap },
                { id: 'clips' as const, label: 'Clips', icon: Play },
                { id: 'rig' as const, label: 'Rig', icon: Eye },
                { id: 'materials' as const, label: 'Mats', icon: Sun },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={[
                    'inline-flex items-center justify-center gap-1 rounded-xl py-2 font-mono text-[10.5px] transition-colors cursor-pointer',
                    activeTab === id
                      ? 'bg-[#258bff] text-white font-medium'
                      : 'text-[#8fa0bd] hover:text-white',
                  ].join(' ')}
                >
                  <Icon className="size-3" />
                  {label}
                </button>
              ))}
            </div>

            {/* TAB 0: Phase 4 Centralized Animation States Panel */}
            {activeTab === 'states' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#6cebff]">
                    <Sparkles className="size-3.5" />
                    AnimationController
                  </span>
                  <span className="rounded-full border border-[#32dfff]/45 bg-[#32dfff]/15 px-2.5 py-0.5 font-mono text-[10px] uppercase text-[#32dfff]">
                    {animState.state} · P{animState.priority}
                  </span>
                </div>

                {/* Live State Telemetry */}
                <div className="rounded-2xl border border-white/10 bg-[#07111c] p-3 font-mono text-[10.5px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#8fa0bd]">Active Clip</span>
                    <span className="text-white truncate max-w-[190px]">
                      {animState.activeClipName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8fa0bd]">Secondary Blend</span>
                    <span className="text-[#32dfff]">{animState.secondaryBlend.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8fa0bd]">Holo Pulse Boost</span>
                    <span className="text-[#6cebff]">+{animState.holoPulseBoost.toFixed(2)}</span>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-[10px] text-[#8fa0bd]">
                      <span>Transition Progress</span>
                      <span>{Math.round(animState.transitionProgress * 100)}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full bg-gradient-to-r from-[#258bff] to-[#32dfff]"
                        style={{ width: `${Math.round(animState.transitionProgress * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* 7 Logical Character States */}
                <div>
                  <span className="font-mono text-[10.5px] text-[#8fa0bd]">
                    Logical Character States
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {(
                      [
                        'idle',
                        'greeting',
                        'listening',
                        'thinking',
                        'speaking',
                        'explaining',
                        'transitioning',
                      ] as CharacterAnimationState[]
                    ).map((st) => {
                      const active = animState.state === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => engineRef.current?.setState(st)}
                          className={[
                            'rounded-xl border px-3 py-2 font-mono text-[11px] capitalize text-left transition-colors cursor-pointer',
                            st === 'transitioning' ? 'col-span-2' : '',
                            active
                              ? 'border-[#32dfff] bg-[#258bff]/30 text-white font-semibold'
                              : 'border-white/10 bg-[#07111c]/80 text-[#cbd5e1] hover:border-white/30',
                          ].join(' ')}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* One-Shot Expressive Actions */}
                <div>
                  <span className="font-mono text-[10.5px] text-[#8fa0bd]">
                    Expressive Actions (playAction)
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(
                      ['wave', 'welcome', 'presentLeft', 'presentRight', 'surprise'] as CharacterAction[]
                    ).map((act) => (
                      <button
                        key={act}
                        type="button"
                        onClick={() => engineRef.current?.playAction(act)}
                        className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1 font-mono text-[10.5px] text-[#cbd5e1] hover:border-[#32dfff] hover:text-white cursor-pointer"
                      >
                        {act}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interrupt / Return to Idle / Stress Test */}
                <div className="grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => engineRef.current?.interrupt()}
                    className="rounded-xl border border-amber-400/40 bg-amber-500/15 py-2 font-mono text-[11px] font-medium text-amber-200 hover:bg-amber-500/25 cursor-pointer"
                  >
                    Interrupt
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.returnToIdle()}
                    className="rounded-xl bg-[#32dfff] py-2 font-mono text-[11px] font-semibold text-[#07111c] hover:opacity-90 cursor-pointer"
                  >
                    Return to Idle
                  </button>
                  <button
                    type="button"
                    onClick={runRapidStateStressTest}
                    disabled={stressRunning}
                    className="col-span-2 rounded-xl border border-[#32dfff]/35 bg-[#258bff]/15 py-2 font-mono text-[11px] text-[#6cebff] hover:bg-[#258bff]/25 disabled:opacity-50 cursor-pointer"
                  >
                    {stressRunning
                      ? 'Running rapid interruption sequence…'
                      : 'Test Rapid Interrupted State Changes'}
                  </button>
                </div>
              </div>
            )}

            {/* TAB 0: Phase 2 Hologram Controls & Transitions */}
            {activeTab === 'hologram' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#6cebff]">
                    <Zap className="size-3.5" />
                    Hybrid Hologram Projection
                  </span>
                  <span className="rounded-full border border-[#32dfff]/40 bg-[#32dfff]/15 px-2.5 py-0.5 font-mono text-[10px] uppercase text-[#32dfff]">
                    {holoTelemetry.state}
                  </span>
                </div>

                {/* Phase 3 Hybrid Presence Mode Switcher */}
                <div className="rounded-2xl border border-[#32dfff]/25 bg-[#07111c] p-3">
                  <div className="mb-2 flex items-center justify-between font-mono text-[10.5px]">
                    <span className="text-[#6cebff]">HYBRID PRESENCE MODE</span>
                    <span className="text-[#8fa0bd] uppercase">{presence.phase}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['full-body', 'floating', 'hidden'] as PresenceMode[]).map((m) => {
                      const active = presence.targetMode === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => presenceCtrlRef.current?.transitionTo(m)}
                          className={[
                            'rounded-xl py-2 font-mono text-[11px] capitalize transition-colors cursor-pointer',
                            active
                              ? 'bg-[#258bff] text-white font-semibold'
                              : 'bg-white/[0.05] text-[#cbd5e1] hover:bg-white/[0.1]',
                          ].join(' ')}
                        >
                          {m}
                        </button>
                      );
                    })}
                  </div>

                  {/* Acceptance Test Toggle + Live World-Position Telemetry */}
                  <div className="mt-3 border-t border-white/10 pt-2.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-[#cbd5e1]">
                        Secondary Head/Eye/Antenna
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = !secondaryMotion;
                          setSecondaryMotion(next);
                          engineRef.current?.setSecondaryMotionEnabled(next);
                        }}
                        className={[
                          'rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold cursor-pointer',
                          secondaryMotion
                            ? 'bg-[#32dfff]/20 text-[#32dfff] border border-[#32dfff]/40'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-400/50',
                        ].join(' ')}
                      >
                        {secondaryMotion ? 'ON' : 'OFF (Whole-Body Test)'}
                      </button>
                    </div>

                    {presenceDebug && (
                      <div className="rounded-xl bg-black/35 p-2 font-mono text-[10px] text-[#9fb2ce] space-y-0.5">
                        <div>
                          floatGroup Y:{' '}
                          <span className="text-[#32dfff] font-semibold">
                            {presenceDebug.floatGroupWorldPos[1].toFixed(3)}
                          </span>{' '}
                          (amp: {presenceDebug.hoverAmplitudeY.toFixed(3)})
                        </div>
                        <div>
                          modelRoot pos:{' '}
                          <span className="text-white">
                            [{presenceDebug.modelRootWorldPos.join(', ')}]
                          </span>
                        </div>
                        <div>
                          meshes under floatGroup:{' '}
                          <span className="text-emerald-400">
                            {presenceDebug.floatGroupMeshDescendants}
                          </span>{' '}
                          · blend:{' '}
                          <span className="text-[#32dfff]">
                            {presenceDebug.secondaryBlend.toFixed(2)}
                          </span>
                        </div>
                        <div>
                          active clip:{' '}
                          <span className="text-white">{presenceDebug.activeClipName}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Emergence / Dematerialization Actions */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => engineRef.current?.materialize(true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#32dfff] px-3 py-2.5 font-mono text-xs font-semibold text-[#07111c] transition-transform hover:scale-[1.02] cursor-pointer"
                  >
                    <Sparkles className="size-3.5" />
                    Materialize
                  </button>

                  <button
                    type="button"
                    onClick={() => engineRef.current?.dematerialize()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] px-3 py-2.5 font-mono text-xs font-medium text-white transition-colors hover:border-[#32dfff] cursor-pointer"
                  >
                    <Power className="size-3.5 text-[#6cebff]" />
                    Dematerialize
                  </button>
                </div>

                {/* Shader Mode Toggle (Hologram vs Original PBR for Visor Check) */}
                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#07111c] px-3.5 py-2.5">
                  <div>
                    <p className="font-mono text-xs font-medium text-white">
                      Hologram Shader
                    </p>
                    <p className="font-mono text-[10px] text-[#8fa0bd]">
                      Toggle off to compare original PBR &amp; visor
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setHoloParams((p) => ({ ...p, enabled: !p.enabled }))
                    }
                    className={[
                      'rounded-full px-3.5 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer',
                      holoParams.enabled
                        ? 'bg-[#258bff] text-white'
                        : 'bg-white/10 text-[#9fb2ce]',
                    ].join(' ')}
                  >
                    {holoParams.enabled ? 'ON' : 'OFF (PBR)'}
                  </button>
                </div>

                {/* Manual Reveal Scrub */}
                <div className="grid gap-3 rounded-2xl border border-white/10 bg-[#07111c] p-3.5">
                  <label className="flex flex-col gap-1 font-mono text-[11px] text-[#cbd5e1]">
                    <div className="flex justify-between">
                      <span>Bottom-Up Reveal</span>
                      <span className="text-[#32dfff]">
                        {Math.round(holoTelemetry.reveal * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={holoTelemetry.reveal}
                      onChange={(e) =>
                        engineRef.current?.setRevealManual(Number(e.target.value))
                      }
                      className="accent-[#32dfff]"
                    />
                  </label>

                  <label className="flex flex-col gap-1 font-mono text-[11px] text-[#cbd5e1]">
                    <div className="flex justify-between">
                      <span>Fresnel Rim Glow</span>
                      <span className="text-[#32dfff]">
                        {holoParams.fresnelStrength.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1.6}
                      step={0.05}
                      value={holoParams.fresnelStrength}
                      onChange={(e) =>
                        setHoloParams((p) => ({
                          ...p,
                          fresnelStrength: Number(e.target.value),
                        }))
                      }
                      className="accent-[#32dfff]"
                    />
                  </label>

                  <label className="flex flex-col gap-1 font-mono text-[11px] text-[#cbd5e1]">
                    <div className="flex justify-between">
                      <span>Scanline Intensity</span>
                      <span className="text-[#32dfff]">
                        {holoParams.scanlineStrength.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={holoParams.scanlineStrength}
                      onChange={(e) =>
                        setHoloParams((p) => ({
                          ...p,
                          scanlineStrength: Number(e.target.value),
                        }))
                      }
                      className="accent-[#32dfff]"
                    />
                  </label>

                  <label className="flex flex-col gap-1 font-mono text-[11px] text-[#cbd5e1]">
                    <div className="flex justify-between">
                      <span>Hologram Opacity</span>
                      <span className="text-[#32dfff]">
                        {holoParams.holoOpacity.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.45}
                      max={1}
                      step={0.02}
                      value={holoParams.holoOpacity}
                      onChange={(e) =>
                        setHoloParams((p) => ({
                          ...p,
                          holoOpacity: Number(e.target.value),
                        }))
                      }
                      className="accent-[#32dfff]"
                    />
                  </label>

                  <label className="flex flex-col gap-1 font-mono text-[11px] text-[#cbd5e1]">
                    <div className="flex justify-between">
                      <span>Shimmer Distortion</span>
                      <span className="text-[#32dfff]">
                        {holoParams.distortion.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={holoParams.distortion}
                      onChange={(e) =>
                        setHoloParams((p) => ({
                          ...p,
                          distortion: Number(e.target.value),
                        }))
                      }
                      className="accent-[#32dfff]"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#07111c]/60 px-3 py-2 font-mono text-[10.5px] text-[#8fa0bd]">
                  <span>Projection Particles (GPU)</span>
                  <span className="text-[#6cebff]">{holoTelemetry.particleCount} active</span>
                </div>
              </div>
            )}

            {/* TAB 1: Animation Clips & Cross-Fade Controls */}
            {activeTab === 'clips' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#6cebff]">
                    6 Embedded Pose Clips
                  </span>
                  <span className="font-mono text-[11px] text-[#8fa0bd]">
                    {playback.time.toFixed(2)}s / {playback.duration.toFixed(2)}s
                  </span>
                </div>

                {/* Progress bar */}
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-[#258bff] to-[#32dfff] transition-all duration-75"
                    style={{
                      width: `${
                        playback.duration > 0
                          ? Math.min(100, (playback.time / playback.duration) * 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>

                {/* 6 Clip Buttons */}
                <div className="grid gap-2">
                  {(metrics?.clips ?? []).map((clip) => {
                    const active = activeClip === clip.index;
                    return (
                      <button
                        key={clip.index}
                        type="button"
                        onClick={() => handleSelectClip(clip.index)}
                        className={[
                          'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer',
                          active
                            ? 'border-[#32dfff]/70 bg-[#258bff]/20 text-white'
                            : 'border-white/10 bg-[#07111c]/70 text-[#cbd5e1] hover:border-white/25',
                        ].join(' ')}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-mono text-xs font-medium">
                            {clip.index + 1}. {clip.name}
                          </p>
                          <p className="font-mono text-[10px] text-[#8fa0bd]">
                            {clip.tracks} tracks · short pose transition
                          </p>
                        </div>
                        <span className="ml-2 shrink-0 rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-[#6cebff]">
                          {clip.duration}s
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Playback Controls */}
                <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#32dfff] px-4 py-1.5 font-mono text-xs font-semibold text-[#07111c] cursor-pointer"
                  >
                    {isPlaying ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectClip(activeClip)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-xs text-white hover:border-[#32dfff] cursor-pointer"
                  >
                    <RotateCcw className="size-3.5" />
                    Replay
                  </button>

                  <button
                    type="button"
                    onClick={toggleLoop}
                    className={[
                      'ml-auto rounded-full border px-3 py-1.5 font-mono text-[11px] cursor-pointer',
                      loopClip
                        ? 'border-[#32dfff] bg-[#32dfff]/20 text-[#32dfff]'
                        : 'border-white/15 text-[#8fa0bd]',
                    ].join(' ')}
                  >
                    {loopClip ? 'Loop: ON' : 'Mode: Pose Once'}
                  </button>
                </div>

                {/* Sliders: Speed & CrossFade */}
                <div className="grid gap-3 border-t border-white/10 pt-3">
                  <label className="flex flex-col gap-1 font-mono text-[11px] text-[#cbd5e1]">
                    <div className="flex justify-between">
                      <span>Cross-Fade Duration</span>
                      <span className="text-[#32dfff]">{crossFade.toFixed(2)}s</span>
                    </div>
                    <input
                      type="range"
                      min={0.05}
                      max={1.0}
                      step={0.05}
                      value={crossFade}
                      onChange={(e) => setCrossFade(Number(e.target.value))}
                      className="accent-[#32dfff]"
                    />
                  </label>

                  <label className="flex flex-col gap-1 font-mono text-[11px] text-[#cbd5e1]">
                    <div className="flex justify-between">
                      <span>Playback Speed</span>
                      <span className="text-[#32dfff]">{speed.toFixed(2)}×</span>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={2.0}
                      step={0.1}
                      value={speed}
                      onChange={(e) => handleSpeed(Number(e.target.value))}
                      className="accent-[#32dfff]"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* TAB 2: Procedural Rig & Joint Inspector */}
            {activeTab === 'rig' && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#6cebff]">
                    <Sparkles className="size-3.5" />
                    Procedural Joint Test (Phase 4 Preview)
                  </span>
                  <button
                    type="button"
                    onClick={() => setProcedural(DEFAULT_PROCEDURAL)}
                    className="font-mono text-[10.5px] text-[#8fa0bd] hover:text-white cursor-pointer"
                  >
                    Reset
                  </button>
                </div>

                <div className="grid gap-3 rounded-2xl border border-white/10 bg-[#07111c] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[#cbd5e1]">
                      Eye Joints (`eye_l_01_03` / `eye_r_01_05`)
                    </span>
                    <button
                      type="button"
                      onClick={triggerBlink}
                      className="rounded-full bg-[#258bff]/25 border border-[#32dfff]/50 px-3 py-1 font-mono text-[10.5px] text-[#6cebff] hover:bg-[#258bff]/40 cursor-pointer"
                    >
                      Trigger Blink
                    </button>
                  </div>

                  <label className="flex flex-col gap-1 font-mono text-[11px] text-[#cbd5e1]">
                    <div className="flex justify-between">
                      <span>Head Yaw (`head01_02`)</span>
                      <span className="text-[#32dfff]">{procedural.headYawDeg}°</span>
                    </div>
                    <input
                      type="range"
                      min={-35}
                      max={35}
                      step={1}
                      value={procedural.headYawDeg}
                      onChange={(e) =>
                        setProcedural((p) => ({ ...p, headYawDeg: Number(e.target.value) }))
                      }
                      className="accent-[#32dfff]"
                    />
                  </label>

                  <label className="flex flex-col gap-1 font-mono text-[11px] text-[#cbd5e1]">
                    <div className="flex justify-between">
                      <span>Head Pitch (`head01_02`)</span>
                      <span className="text-[#32dfff]">{procedural.headPitchDeg}°</span>
                    </div>
                    <input
                      type="range"
                      min={-20}
                      max={20}
                      step={1}
                      value={procedural.headPitchDeg}
                      onChange={(e) =>
                        setProcedural((p) => ({ ...p, headPitchDeg: Number(e.target.value) }))
                      }
                      className="accent-[#32dfff]"
                    />
                  </label>

                  <label className="flex flex-col gap-1 font-mono text-[11px] text-[#cbd5e1]">
                    <div className="flex justify-between">
                      <span>Antenna Sway (`antenna_l/r`)</span>
                      <span className="text-[#32dfff]">{procedural.antennaSwayDeg}°</span>
                    </div>
                    <input
                      type="range"
                      min={-25}
                      max={25}
                      step={1}
                      value={procedural.antennaSwayDeg}
                      onChange={(e) =>
                        setProcedural((p) => ({ ...p, antennaSwayDeg: Number(e.target.value) }))
                      }
                      className="accent-[#32dfff]"
                    />
                  </label>
                </div>

                {/* Live Joint Hierarchy List */}
                <div>
                  <span className="font-mono text-[11px] text-[#8fa0bd]">
                    Exposed Skeleton Joints ({joints.length})
                  </span>
                  <div className="mt-2 max-h-[240px] overflow-y-auto space-y-1.5 pr-1">
                    {joints.map((j) => (
                      <div
                        key={j.name}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-[#07111c]/80 px-3 py-2 font-mono text-[10.5px]"
                      >
                        <div className="min-w-0">
                          <span className="text-white font-medium">{j.name}</span>
                          <span className="ml-2 rounded bg-[#258bff]/20 px-1.5 py-0.5 text-[9px] uppercase text-[#6cebff]">
                            {j.role}
                          </span>
                        </div>
                        <span className="text-[#8fa0bd] shrink-0">
                          y:{j.worldPosition[1]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Materials & Studio Lighting Controls */}
            {activeTab === 'materials' && (
              <div className="flex flex-col gap-4">
                <div className="grid gap-3 rounded-2xl border border-white/10 bg-[#07111c] p-3.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#6cebff]">
                    <Activity className="size-3.5" />
                    Studio Lighting Calibration
                  </span>

                  <label className="flex flex-col gap-1 font-mono text-[11px] text-[#cbd5e1]">
                    <div className="flex justify-between">
                      <span>Key Light Intensity</span>
                      <span className="text-[#32dfff]">{debug.keyLightIntensity.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={4}
                      step={0.1}
                      value={debug.keyLightIntensity}
                      onChange={(e) =>
                        setDebug((d) => ({ ...d, keyLightIntensity: Number(e.target.value) }))
                      }
                      className="accent-[#32dfff]"
                    />
                  </label>

                  <label className="flex flex-col gap-1 font-mono text-[11px] text-[#cbd5e1]">
                    <div className="flex justify-between">
                      <span>Rim Light (`#258BFF`)</span>
                      <span className="text-[#32dfff]">{debug.rimLightIntensity.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={4}
                      step={0.1}
                      value={debug.rimLightIntensity}
                      onChange={(e) =>
                        setDebug((d) => ({ ...d, rimLightIntensity: Number(e.target.value) }))
                      }
                      className="accent-[#32dfff]"
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <span className="font-mono text-[11px] text-[#8fa0bd]">
                    GLB Materials (Original Preserved)
                  </span>
                  {(metrics?.materials ?? []).map((mat) => (
                    <div
                      key={mat.name}
                      className="rounded-xl border border-white/10 bg-[#07111c]/80 p-3 font-mono text-[11px]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-white">{mat.name}</span>
                        <span className="text-[#32dfff]">
                          {mat.transparent ? `BLEND (${mat.opacity})` : 'OPAQUE'}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] text-[#8fa0bd]">
                        Roughness: {mat.roughness ?? '—'} · EmissiveMap:{' '}
                        {mat.hasEmissiveMap ? 'Yes' : 'No'} · NormalMap:{' '}
                        {mat.hasNormalMap ? 'Yes' : 'No'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
