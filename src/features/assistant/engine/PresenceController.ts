import type {
  PresenceMode,
  PresenceSnapshot,
  PresenceTransitionPhase,
} from '../types/assistant.types';

export interface PresenceEngineAdapter {
  materialize: (replayFromBottom?: boolean) => void;
  dematerialize: () => void;
  applyModeFraming: (mode: PresenceMode) => void;
  setPaused: (paused: boolean) => void;
  setPresenceTransitioning?: (active: boolean) => void;
}

/**
 * Separated state machine for Connor's Hybrid Presence (Full-Body ↔ Floating ↔ Hidden).
 * Drives interruptible transitions:
 *   currentMode -> dematerialize (exiting) -> resize/reframe (repositioning) -> materialize (entering)
 * Keeps transition logic decoupled from Three.js rendering and React UI.
 */
export class PresenceController {
  private mode: PresenceMode;
  private targetMode: PresenceMode;
  private phase: PresenceTransitionPhase = 'idle';
  private timerId: number | null = null;
  private adapter: PresenceEngineAdapter | null = null;
  private onChange: (snapshot: PresenceSnapshot) => void;

  constructor(
    initialMode: PresenceMode,
    onChange: (snapshot: PresenceSnapshot) => void,
  ) {
    this.mode = initialMode;
    this.targetMode = initialMode;
    this.onChange = onChange;
  }

  public attachEngine(adapter: PresenceEngineAdapter | null) {
    this.adapter = adapter;
    if (adapter) {
      adapter.applyModeFraming(this.mode);
      if (this.mode === 'hidden') {
        adapter.setPaused(true);
      } else {
        adapter.setPaused(false);
        adapter.materialize(true);
      }
    }
  }

  public getSnapshot(): PresenceSnapshot {
    return {
      mode: this.mode,
      targetMode: this.targetMode,
      phase: this.phase,
      isTransitioning: this.phase !== 'idle',
    };
  }

  private emit() {
    this.onChange(this.getSnapshot());
  }

  private clearTimer() {
    if (this.timerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  /**
   * Interruptible transition to any target mode.
   */
  public transitionTo(nextMode: PresenceMode) {
    if (nextMode === this.targetMode && this.phase !== 'idle') return;
    if (nextMode === this.mode && this.phase === 'idle') return;

    this.clearTimer();
    this.targetMode = nextMode;

    const reduce =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

    // Coming back from hidden: wake engine, apply layout immediately, then materialize
    if (this.mode === 'hidden' && nextMode !== 'hidden') {
      this.mode = nextMode;
      this.phase = 'entering';
      this.adapter?.setPaused(false);
      this.adapter?.setPresenceTransitioning?.(true);
      this.adapter?.applyModeFraming(nextMode);
      this.adapter?.materialize(true);
      this.emit();

      this.timerId = window.setTimeout(() => {
        this.phase = 'idle';
        this.adapter?.setPresenceTransitioning?.(false);
        this.emit();
      }, reduce ? 120 : 950);
      return;
    }

    // Step 1: Dematerialize current presence smoothly
    this.phase = 'exiting';
    this.adapter?.setPresenceTransitioning?.(true);
    this.adapter?.dematerialize();
    this.emit();

    const exitMs = reduce ? 120 : 540;
    this.timerId = window.setTimeout(() => {
      // Step 2: Reposition/resize container & camera framing while invisible
      this.phase = 'repositioning';
      this.mode = nextMode;
      this.adapter?.applyModeFraming(nextMode);
      this.emit();

      if (nextMode === 'hidden') {
        this.timerId = window.setTimeout(() => {
          this.adapter?.setPaused(true);
          this.adapter?.setPresenceTransitioning?.(false);
          this.phase = 'idle';
          this.emit();
        }, reduce ? 40 : 180);
        return;
      }

      // Step 3: Materialize in the new mode after container layout settles
      const reframeMs = reduce ? 60 : 220;
      this.timerId = window.setTimeout(() => {
        this.phase = 'entering';
        this.adapter?.setPaused(false);
        this.adapter?.materialize(true);
        this.emit();

        this.timerId = window.setTimeout(() => {
          this.phase = 'idle';
          this.adapter?.setPresenceTransitioning?.(false);
          this.emit();
        }, reduce ? 120 : 950);
      }, reframeMs);
    }, exitMs);
  }

  /**
   * Holographic spatial relocation (dematerialize -> move anchor -> materialize)
   * using the exact same character & WebGL instance with zero instant teleportation.
   */
  public relocate(onReposition: () => void) {
    if (this.mode === 'hidden' || this.phase !== 'idle') return;

    this.clearTimer();
    const reduce =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

    this.phase = 'exiting';
    this.adapter?.setPresenceTransitioning?.(true);
    this.adapter?.dematerialize();
    this.emit();

    const exitMs = reduce ? 90 : 420;
    this.timerId = window.setTimeout(() => {
      this.phase = 'repositioning';
      onReposition();
      this.emit();

      const moveMs = reduce ? 40 : 120;
      this.timerId = window.setTimeout(() => {
        this.phase = 'entering';
        this.adapter?.materialize(true);
        this.emit();

        this.timerId = window.setTimeout(() => {
          this.phase = 'idle';
          this.adapter?.setPresenceTransitioning?.(false);
          this.emit();
        }, reduce ? 100 : 750);
      }, moveMs);
    }, exitMs);
  }

  public dispose() {
    this.clearTimer();
    this.adapter = null;
  }
}
