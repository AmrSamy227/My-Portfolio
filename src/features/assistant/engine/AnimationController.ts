import type {
  AnimationStateSnapshot,
  CharacterAction,
  CharacterAnimationState,
  CharacterStateOptions,
} from '../types/assistant.types';

export interface StateBehaviorConfig {
  state: CharacterAnimationState;
  priority: number;
  interruptible: boolean;
  baseClipIndex: number;
  crossFadeSec: number;
  defaultAutoReturnMs: number | null;
  secondaryScale: number;
  holoBoost: number;
  headOffsetDeg: { yaw: number; pitch: number; roll: number };
  antennaAmplitude: number;
}

const STATE_CONFIGS: Record<CharacterAnimationState, StateBehaviorConfig> = {
  idle: {
    state: 'idle',
    priority: 10,
    interruptible: true,
    baseClipIndex: 3, // pose 4 - warm welcome
    crossFadeSec: 0.75,
    defaultAutoReturnMs: null,
    secondaryScale: 1,
    holoBoost: 0,
    headOffsetDeg: { yaw: 0, pitch: 0, roll: 0 },
    antennaAmplitude: 3.6,
  },
  greeting: {
    state: 'greeting',
    priority: 50,
    interruptible: true,
    baseClipIndex: 2, // pose 3 - hello
    crossFadeSec: 0.35,
    defaultAutoReturnMs: 2600,
    secondaryScale: 0.85,
    holoBoost: 0.14,
    headOffsetDeg: { yaw: 0, pitch: -4, roll: 2 },
    antennaAmplitude: 4.5,
  },
  listening: {
    state: 'listening',
    priority: 50,
    interruptible: true,
    baseClipIndex: 3, // pose 4 - warm welcome
    crossFadeSec: 0.4,
    defaultAutoReturnMs: null,
    secondaryScale: 0.7,
    holoBoost: 0.08,
    headOffsetDeg: { yaw: 0, pitch: 5, roll: 3 },
    antennaAmplitude: 2.2,
  },
  thinking: {
    state: 'thinking',
    priority: 50,
    interruptible: true,
    baseClipIndex: 0, // pose 1 - presentation
    crossFadeSec: 0.45,
    defaultAutoReturnMs: null,
    secondaryScale: 0.55,
    holoBoost: 0.18,
    headOffsetDeg: { yaw: 8, pitch: -5, roll: 6 },
    antennaAmplitude: 5.0,
  },
  speaking: {
    state: 'speaking',
    priority: 50,
    interruptible: true,
    baseClipIndex: 3, // alternates smoothly with presentation poses
    crossFadeSec: 0.45,
    defaultAutoReturnMs: null,
    secondaryScale: 0.9,
    holoBoost: 0.22,
    headOffsetDeg: { yaw: 0, pitch: 0, roll: 0 },
    antennaAmplitude: 4.2,
  },
  explaining: {
    state: 'explaining',
    priority: 50,
    interruptible: true,
    baseClipIndex: 5, // pose 6 - presentation flipped
    crossFadeSec: 0.4,
    defaultAutoReturnMs: null,
    secondaryScale: 0.75,
    holoBoost: 0.14,
    headOffsetDeg: { yaw: -5, pitch: -2, roll: 2 },
    antennaAmplitude: 3.2,
  },
  transitioning: {
    state: 'transitioning',
    priority: 100,
    interruptible: false,
    baseClipIndex: 3,
    crossFadeSec: 0.3,
    defaultAutoReturnMs: null,
    secondaryScale: 0,
    holoBoost: 0.25,
    headOffsetDeg: { yaw: 0, pitch: 0, roll: 0 },
    antennaAmplitude: 0,
  },
};

const ACTION_CLIP_MAP: Record<
  CharacterAction,
  { clipIndex: number; targetState: CharacterAnimationState; durationMs: number }
> = {
  wave: { clipIndex: 2, targetState: 'greeting', durationMs: 2400 },
  welcome: { clipIndex: 3, targetState: 'greeting', durationMs: 2400 },
  presentLeft: { clipIndex: 0, targetState: 'explaining', durationMs: 3200 },
  presentRight: { clipIndex: 5, targetState: 'explaining', durationMs: 3200 },
  surprise: { clipIndex: 1, targetState: 'thinking', durationMs: 1800 },
};

export interface AnimationEngineSink {
  playClip: (index: number, crossFadeSec?: number) => void;
  getClipName: (index: number) => string;
}

/**
 * Centralized Phase 4 Animation & Interaction Controller.
 * Coordinates logical character states, priority resolution, one-shot actions,
 * and clean return-to-idle without allowing idle variations to interrupt interactions.
 */
export class AnimationController {
  private currentState: CharacterAnimationState = 'idle';
  private preTransitionState: CharacterAnimationState = 'idle';
  private activeClipIndex = 3;
  private isPresenceLocked = false;
  private autoReturnTimer: number | null = null;
  private speakingGestureTimer = 0;
  private speakingGestureStep = 0;
  private transitionElapsed = 0;
  private transitionDuration = 0.4;
  private secondaryBlend = 1;

  private sink: AnimationEngineSink | null = null;
  private onChange?: (snapshot: AnimationStateSnapshot) => void;

  constructor(onChange?: (snapshot: AnimationStateSnapshot) => void) {
    this.onChange = onChange;
  }

  public attachSink(sink: AnimationEngineSink | null) {
    this.sink = sink;
    if (sink) {
      const cfg = STATE_CONFIGS[this.currentState];
      this.activeClipIndex = cfg.baseClipIndex;
      sink.playClip(cfg.baseClipIndex, cfg.crossFadeSec);
      this.emit();
    }
  }

  public setOnChange(cb?: (snapshot: AnimationStateSnapshot) => void) {
    this.onChange = cb;
  }

  public getState(): CharacterAnimationState {
    return this.currentState;
  }

  public getConfig(): StateBehaviorConfig {
    return STATE_CONFIGS[this.currentState];
  }

  public getSnapshot(): AnimationStateSnapshot {
    const cfg = STATE_CONFIGS[this.currentState];
    const progress =
      this.transitionDuration > 0
        ? Math.min(1, this.transitionElapsed / this.transitionDuration)
        : 1;
    return {
      state: this.currentState,
      priority: cfg.priority,
      interruptible: cfg.interruptible,
      activeClipIndex: this.activeClipIndex,
      activeClipName: this.sink?.getClipName(this.activeClipIndex) ?? `clip-${this.activeClipIndex}`,
      transitionProgress: Number(progress.toFixed(2)),
      secondaryBlend: Number(this.secondaryBlend.toFixed(2)),
      holoPulseBoost: cfg.holoBoost,
      isPresenceLocked: this.isPresenceLocked,
    };
  }

  private emit() {
    this.onChange?.(this.getSnapshot());
  }

  private clearAutoReturn() {
    if (this.autoReturnTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.autoReturnTimer);
      this.autoReturnTimer = null;
    }
  }

  public setPresenceTransitioning(active: boolean) {
    if (active) {
      if (!this.isPresenceLocked) {
        this.preTransitionState =
          this.currentState === 'transitioning' ? 'idle' : this.currentState;
      }
      this.isPresenceLocked = true;
      this.setState('transitioning', { force: true });
    } else {
      this.isPresenceLocked = false;
      // Restore cleanly to idle (or non-transient state) after presence transition finishes
      const resumeState =
        this.preTransitionState === 'transitioning' ? 'idle' : this.preTransitionState;
      this.setState(resumeState === 'greeting' ? 'idle' : resumeState, { force: true });
    }
  }

  public setState(
    nextState: CharacterAnimationState,
    options: CharacterStateOptions = {},
  ): boolean {
    if (this.isPresenceLocked && nextState !== 'transitioning' && !options.force) {
      return false;
    }

    const currentCfg = STATE_CONFIGS[this.currentState];
    const nextCfg = STATE_CONFIGS[nextState];

    if (!currentCfg.interruptible && !options.force && nextCfg.priority < currentCfg.priority) {
      return false;
    }

    this.clearAutoReturn();

    const crossFade = options.crossFadeSec ?? nextCfg.crossFadeSec;
    this.currentState = nextState;
    this.activeClipIndex = nextCfg.baseClipIndex;
    this.transitionElapsed = 0;
    this.transitionDuration = Math.max(0.15, crossFade);
    this.speakingGestureTimer = 0;
    this.speakingGestureStep = 0;

    this.sink?.playClip(nextCfg.baseClipIndex, crossFade);

    const autoMs =
      options.autoReturnToIdle === false
        ? null
        : (options.durationMs ?? nextCfg.defaultAutoReturnMs);

    if (autoMs !== null && nextState !== 'idle' && nextState !== 'transitioning') {
      this.autoReturnTimer = window.setTimeout(() => {
        this.returnToIdle();
      }, autoMs);
    }

    this.emit();
    return true;
  }

  public playAction(action: CharacterAction, options: CharacterStateOptions = {}): boolean {
    if (this.isPresenceLocked && !options.force) return false;
    const spec = ACTION_CLIP_MAP[action];
    if (!spec) return false;

    this.clearAutoReturn();
    this.currentState = spec.targetState;
    this.activeClipIndex = spec.clipIndex;
    this.transitionElapsed = 0;
    this.transitionDuration = options.crossFadeSec ?? 0.35;

    this.sink?.playClip(spec.clipIndex, this.transitionDuration);

    const autoMs =
      options.autoReturnToIdle === false ? null : (options.durationMs ?? spec.durationMs);
    if (autoMs !== null) {
      this.autoReturnTimer = window.setTimeout(() => {
        this.returnToIdle();
      }, autoMs);
    }

    this.emit();
    return true;
  }

  public returnToIdle(crossFadeSec = 0.65) {
    if (this.isPresenceLocked) return;
    if (this.currentState === 'idle') return;
    this.setState('idle', { crossFadeSec });
  }

  public interrupt() {
    if (this.isPresenceLocked) return;
    this.clearAutoReturn();
    this.setState('idle', { crossFadeSec: 0.3, force: true });
  }

  /**
   * Called once per frame by ConnorViewerEngine after mixer evaluation.
   * Handles speaking gesture variations & idle-only posture cycling without ever
   * interrupting active interaction states.
   */
  public tick(dt: number, secondaryBlend: number) {
    this.secondaryBlend = secondaryBlend;
    if (this.transitionElapsed < this.transitionDuration) {
      this.transitionElapsed = Math.min(this.transitionDuration, this.transitionElapsed + dt);
    }

    if (this.currentState === 'speaking' && !this.isPresenceLocked) {
      this.speakingGestureTimer += dt;
      if (this.speakingGestureTimer >= 3.2) {
        this.speakingGestureTimer = 0;
        this.speakingGestureStep = (this.speakingGestureStep + 1) % 3;
        const pool = [3, 0, 5];
        const nextClip = pool[this.speakingGestureStep];
        if (nextClip !== this.activeClipIndex) {
          this.activeClipIndex = nextClip;
          this.sink?.playClip(nextClip, 0.55);
          this.emit();
        }
      }
    }
  }

  /**
   * Called by engine only when idle posture variation triggers — blocked if not idle.
   */
  public triggerIdleVariationClip(clipIndex: number, crossFadeSec = 0.95) {
    if (this.currentState !== 'idle' || this.isPresenceLocked) return;
    this.activeClipIndex = clipIndex;
    this.sink?.playClip(clipIndex, crossFadeSec);
    this.emit();
  }

  public dispose() {
    this.clearAutoReturn();
    this.sink = null;
  }
}
