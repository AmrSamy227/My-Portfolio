import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type {
  AnimationStateSnapshot,
  CameraPreset,
  CameraPresetId,
  CharacterAction,
  CharacterAnimationState,
  CharacterStateOptions,
  ConnorClipInfo,
  ConnorDebugOptions,
  ConnorHologramTelemetry,
  ConnorJointInfo,
  ConnorMaterialInfo,
  ConnorModelMetrics,
  ConnorPerfStats,
  ConnorPresenceDebug,
  ConnorProceduralOverrides,
  HologramPresenceState,
  PresenceMode,
} from '../types/assistant.types';
import { AnimationController } from './AnimationController';
import {
  createHologramUniforms,
  DEFAULT_HOLOGRAM_PARAMS,
  patchConnorHologramMaterial,
  type HologramParams,
  type HologramUniforms,
} from './HologramMaterial';
import { HologramProjectionRig } from './ParticleSystem';

export const CONNOR_MODEL_URL = '/poddy_m1_-_stylized_floating_robot_-_posed.glb';

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  threeQuarter: {
    id: 'threeQuarter',
    label: '3/4 Hero',
    position: [1.65, 1.38, 2.55],
    target: [0, 0.96, 0],
  },
  front: {
    id: 'front',
    label: 'Front',
    position: [0, 1.15, 2.85],
    target: [0, 0.98, 0],
  },
  side: {
    id: 'side',
    label: 'Side',
    position: [2.85, 1.15, 0.15],
    target: [0, 0.98, 0],
  },
  visor: {
    id: 'visor',
    label: 'Visor Close-up',
    position: [0.35, 1.48, 1.25],
    target: [0, 1.38, 0.08],
  },
};

const TARGET_HEIGHT = 2.0;

function classifyJoint(name: string): ConnorJointInfo['role'] {
  if (name.includes('eye_')) return 'eye';
  if (name.includes('antenna_')) return 'antenna';
  if (name.includes('head')) return 'head';
  if (name.includes('arm_')) return 'arm';
  if (name.includes('root')) return 'root';
  return 'other';
}

export interface ConnorViewerCallbacks {
  onLoaded: (metrics: ConnorModelMetrics) => void;
  onError: (message: string) => void;
  onStats: (
    stats: ConnorPerfStats,
    joints: ConnorJointInfo[],
    presenceDebug?: ConnorPresenceDebug,
  ) => void;
  onPlaybackTick: (clipTime: number, clipDuration: number, isPlaying: boolean) => void;
  onHologramChange?: (telemetry: ConnorHologramTelemetry) => void;
  onAnimationStateChange?: (snapshot: AnimationStateSnapshot) => void;
}

export interface ConnorViewerOptions {
  transparentBackground?: boolean;
  showGrid?: boolean;
  enableOrbit?: boolean;
  initialMode?: PresenceMode;
}

/**
 * Isolated Three.js engine for Connor.
 * Supports both /connor-lab debug inspection and persistent Hybrid Presence.
 */
export class ConnorViewerEngine {
  private container: HTMLElement;
  private callbacks: ConnorViewerCallbacks;
  private options: Required<ConnorViewerOptions>;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;

  private keyLight: THREE.DirectionalLight;
  private fillLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private gridHelper: THREE.GridHelper;

  private modelRoot: THREE.Group | null = null;
  private floatGroup: THREE.Group | null = null;
  private skeletonHelper: THREE.SkeletonHelper | null = null;
  private boundsHelper: THREE.Box3Helper | null = null;
  private mixer: THREE.AnimationMixer | null = null;
  private actions: THREE.AnimationAction[] = [];
  private activeActionIndex: number | null = null;
  private isPlaying = false;
  private playbackSpeed = 1;
  private loopClip = false;

  private jointsMap = new Map<string, THREE.Object3D>();
  private baseJointTransforms = new Map<
    string,
    { quaternion: THREE.Quaternion; scale: THREE.Vector3 }
  >();
  // Layering cache: stores the exact AnimationMixer-evaluated transforms for secondary-animated joints
  // so restoring before mixer.update() prevents any cross-frame accumulation on unkeyed tracks.
  private mixerPoseCache = new Map<
    string,
    { quaternion: THREE.Quaternion; scale: THREE.Vector3 }
  >();
  private readonly secondaryJointNames = [
    'head01_02',
    'eye_l_01_03',
    'eye_r_01_05',
    'antenna_l_01_04',
    'antenna_r_01_06',
  ] as const;
  private clipTransitionTimer = 0;
  private secondaryBlend = 1;
  private animController: AnimationController;
  private procedural: ConnorProceduralOverrides = {
    blinkAmount: 0,
    headYawDeg: 0,
    headPitchDeg: 0,
    antennaSwayDeg: 0,
  };

  private rafId = 0;
  private lastNow = 0;
  private disposed = false;
  private ro: ResizeObserver;
  private fpsFrames = 0;
  private fpsAccum = 0;
  private lastStatsEmit = 0;

  // Phase 2: Holographic shader, projection base, and emergence state machine
  private holoUniforms: HologramUniforms;
  private holoParams: HologramParams = { ...DEFAULT_HOLOGRAM_PARAMS };
  private projectionRig: HologramProjectionRig;
  private holoState: HologramPresenceState = 'dematerialized';
  private holoReveal = 0;
  private holoTarget = 1;
  private holoBaseIntensity = 0;
  private holoTime = 0;
  private particleCount = 85;
  private lastHoloEmit = 0;
  private presenceMode: PresenceMode = 'full-body';
  private paused = false;
  private reducedMotion = false;
  private isHovered = false;
  private hoverLift = 0;
  private clipBottomCurrent = 0;
  private clipBottomTarget = 0;
  private secondaryMotionEnabled = true;
  private floatGroupMeshDescendants = 0;
  private currentHoverAmpY = 0;
  private readonly _tmpVecA = new THREE.Vector3();
  private readonly _tmpVecB = new THREE.Vector3();

  // Phase 3 Floating Idle state (zero per-frame allocations)
  private nextBlinkAt = 2.6;
  private blinkTimer = 0;
  private doubleBlinkPending = false;
  private gazeTimer = 0;
  private nextGazeShiftAt = 3.5;
  private gazeCurrent = { yaw: 0, pitch: 0, roll: 0 };
  private gazeTarget = { yaw: 0, pitch: 0, roll: 0 };
  private idleVariationTimer = 0;
  private nextIdleVariationAt = 9.5;
  private idlePoseCycleIdx = 0;
  private readonly idlePosePool = [3, 0, 2]; // warm welcome, presentation, hello
  private readonly _tmpEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  private readonly _tmpQuat = new THREE.Quaternion();

  private camTween: {
    active: boolean;
    elapsed: number;
    duration: number;
    fromPos: THREE.Vector3;
    toPos: THREE.Vector3;
    fromTarget: THREE.Vector3;
    toTarget: THREE.Vector3;
  } | null = null;

  constructor(
    container: HTMLElement,
    callbacks: ConnorViewerCallbacks,
    options: ConnorViewerOptions = {},
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.options = {
      transparentBackground: options.transparentBackground ?? false,
      showGrid: options.showGrid ?? true,
      enableOrbit: options.enableOrbit ?? true,
      initialMode: options.initialMode ?? 'full-body',
    };
    this.presenceMode = this.options.initialMode;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

    this.scene = new THREE.Scene();
    this.scene.background = this.options.transparentBackground
      ? null
      : new THREE.Color('#07111c');

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.05, 50);
    this.camera.position.set(...CAMERA_PRESETS.threeQuarter.position);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: this.options.transparentBackground,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
    });
    if (this.options.transparentBackground) {
      this.renderer.setClearColor(0x000000, 0);
    }
    const isMobileGpu = w < 640 || window.matchMedia?.('(pointer: coarse)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobileGpu ? 1.5 : 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.setAttribute('data-connor-canvas', 'true');
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enabled = this.options.enableOrbit && this.presenceMode === 'full-body';
    this.controls.target.set(...CAMERA_PRESETS.threeQuarter.target);
    this.controls.minDistance = 0.7;
    this.controls.maxDistance = 6.5;
    this.controls.maxPolarAngle = Math.PI * 0.62;
    this.controls.update();

    // Studio 3-point lighting tuned to verify original materials, visor & eyes cleanly
    const hemi = new THREE.HemisphereLight('#bfe9ff', '#091524', 1.15);
    this.scene.add(hemi);

    this.keyLight = new THREE.DirectionalLight('#ffffff', 2.2);
    this.keyLight.position.set(2.8, 4.2, 3.4);
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight('#6cebff', 0.95);
    this.fillLight.position.set(-3.2, 2.0, 2.2);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight('#258bff', 1.85);
    this.rimLight.position.set(0.2, 3.2, -3.5);
    this.scene.add(this.rimLight);

    this.gridHelper = new THREE.GridHelper(5, 20, '#258bff', '#132840');
    this.gridHelper.position.y = 0;
    this.gridHelper.visible = this.options.showGrid;
    this.scene.add(this.gridHelper);

    // Phase 2: Initialize holographic uniforms & GPU projection base
    this.holoUniforms = createHologramUniforms();
    this.particleCount = isMobileGpu ? 45 : 85;
    this.projectionRig = new HologramProjectionRig(this.particleCount, dpr);
    this.scene.add(this.projectionRig.group);

    // Phase 4: Centralized AnimationController
    this.animController = new AnimationController(this.callbacks.onAnimationStateChange);

    this.ro = new ResizeObserver(() => this.handleResize());
    this.ro.observe(container);

    this.applyModeFraming(this.presenceMode);
    this.loadModel();
    this.startLoop();
  }

  public applyModeFraming(mode: PresenceMode) {
    this.presenceMode = mode;
    this.controls.enabled = this.options.enableOrbit && mode === 'full-body';

    if (mode === 'floating') {
      // Head-only floating framing: zoomed out enough (~2.65u) so entire head + both antennas
      // + hover/tilt travel fit cleanly with zero edge clipping
      this.clipBottomTarget = 1.15;
      this.camera.position.set(0.28, 1.64, 2.65);
      this.controls.target.set(0, 1.54, 0.02);
      this.controls.update();
    } else if (mode === 'full-body') {
      // Full-body emergence framing from projection base at Y = 0
      this.clipBottomTarget = 0;
      if (this.options.transparentBackground) {
        // Floating assistant shell: pull camera back so full arms & projection disc fit unclipped
        this.camera.position.set(1.15, 1.46, 3.85);
        this.controls.target.set(0, 0.96, 0);
      } else {
        this.camera.position.set(...CAMERA_PRESETS.threeQuarter.position);
        this.controls.target.set(...CAMERA_PRESETS.threeQuarter.target);
      }
      this.controls.update();
    }
  }

  public setHovered(hovered: boolean) {
    this.isHovered = hovered;
  }

  public setSecondaryMotionEnabled(enabled: boolean) {
    this.secondaryMotionEnabled = enabled;
  }

  public setPaused(paused: boolean) {
    this.paused = paused;
    if (!paused && !this.disposed && !this.rafId) {
      this.lastNow = performance.now();
      this.startLoop();
    }
  }

  private handleResize() {
    if (this.disposed) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const isMobileGpu = w < 640 || window.matchMedia?.('(pointer: coarse)').matches;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileGpu ? 1.5 : 2));
    this.renderer.setSize(w, h, false);
  }

  private loadModel() {
    const loader = new GLTFLoader();
    loader.load(
      CONNOR_MODEL_URL,
      (gltf) => {
        if (this.disposed) return;
        this.onModelLoaded(gltf);
      },
      undefined,
      (err) => {
        if (this.disposed) return;
        const msg = err instanceof Error ? err.message : 'Failed to load Connor GLB model.';
        this.callbacks.onError(msg);
      },
    );
  }

  private onModelLoaded(gltf: GLTF) {
    const rawRoot = gltf.scene;
    rawRoot.updateMatrixWorld(true);

    // Measure raw bounds before normalization
    const rawBox = new THREE.Box3().setFromObject(rawRoot);
    const rawSize = new THREE.Vector3();
    const rawCenter = new THREE.Vector3();
    rawBox.getSize(rawSize);
    rawBox.getCenter(rawCenter);

    const safeHeight = Math.max(0.001, rawSize.y);
    const normalizedScale = TARGET_HEIGHT / safeHeight;

    const wrapper = new THREE.Group();
    wrapper.name = 'ConnorNormalizedRoot';

    // Dedicated child group for weightless whole-body floating & banking
    // so PresenceController emergence (modelRoot.position.y) never conflicts
    const floatGroup = new THREE.Group();
    floatGroup.name = 'ConnorFloatGroup';

    // Center X/Z at origin and ground bottom Y cleanly at 0
    rawRoot.scale.setScalar(normalizedScale);
    rawRoot.position.set(
      -rawCenter.x * normalizedScale,
      -rawBox.min.y * normalizedScale,
      -rawCenter.z * normalizedScale,
    );
    floatGroup.add(rawRoot);
    wrapper.add(floatGroup);
    wrapper.updateMatrixWorld(true);

    // Verify every visible character mesh is a descendant of ConnorFloatGroup
    let fgMeshes = 0;
    floatGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) fgMeshes += 1;
    });
    this.floatGroupMeshDescendants = fgMeshes;

    this.scene.add(wrapper);
    this.modelRoot = wrapper;
    this.floatGroup = floatGroup;

    const normBox = new THREE.Box3().setFromObject(wrapper);
    const normSize = new THREE.Vector3();
    normBox.getSize(normSize);

    // Inspect meshes, vertex counts, materials, and skeleton joints
    let meshCount = 0;
    let vertexCount = 0;
    const matMap = new Map<string, ConnorMaterialInfo>();

    const patchedMats = new Set<THREE.Material>();

    rawRoot.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        meshCount += 1;
        const pos = mesh.geometry?.getAttribute('position');
        if (pos) vertexCount += pos.count;

        const isVisorMesh = mesh.name.toLowerCase().includes('screen');
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (!m) return;
          const std = m as THREE.MeshStandardMaterial;
          const isScreenVisor = isVisorMesh || (m.name || '').toLowerCase().includes('screen');

          if (!patchedMats.has(m) && (std as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
            patchedMats.add(m);
            patchConnorHologramMaterial(std, this.holoUniforms, isScreenVisor);
          }

          if (!matMap.has(m.name || m.uuid)) {
            matMap.set(m.name || m.uuid, {
              name: m.name || 'UnnamedMaterial',
              type: m.type,
              transparent: Boolean(m.transparent),
              opacity: Number(m.opacity.toFixed(2)),
              roughness: typeof std.roughness === 'number' ? Number(std.roughness.toFixed(2)) : null,
              metalness: typeof std.metalness === 'number' ? Number(std.metalness.toFixed(2)) : null,
              hasEmissiveMap: Boolean(std.emissiveMap),
              hasNormalMap: Boolean(std.normalMap),
            });
          }
        });
      }

      if ((obj as THREE.Bone).isBone || obj.name.includes('_0')) {
        if (!this.jointsMap.has(obj.name)) {
          this.jointsMap.set(obj.name, obj);
          this.baseJointTransforms.set(obj.name, {
            quaternion: obj.quaternion.clone(),
            scale: obj.scale.clone(),
          });
          if ((this.secondaryJointNames as readonly string[]).includes(obj.name)) {
            this.mixerPoseCache.set(obj.name, {
              quaternion: obj.quaternion.clone(),
              scale: obj.scale.clone(),
            });
          }
        }
      }
    });

    // Debug helpers (hidden by default until toggled)
    this.skeletonHelper = new THREE.SkeletonHelper(rawRoot);
    this.skeletonHelper.visible = false;
    this.scene.add(this.skeletonHelper);

    this.boundsHelper = new THREE.Box3Helper(normBox, new THREE.Color('#32dfff'));
    this.boundsHelper.visible = false;
    this.scene.add(this.boundsHelper);

    // AnimationMixer setup — treat clips as short pose transitions (LoopOnce + clamp)
    this.mixer = new THREE.AnimationMixer(rawRoot);
    const clips: ConnorClipInfo[] = gltf.animations.map((clip, index) => {
      const action = this.mixer!.clipAction(clip);
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      this.actions.push(action);

      return {
        index,
        name: clip.name || `Clip ${index + 1}`,
        duration: Number(clip.duration.toFixed(3)),
        tracks: clip.tracks.length,
      };
    });

    const metrics: ConnorModelMetrics = {
      normalizedScale: Number(normalizedScale.toFixed(4)),
      rawSize: [
        Number(rawSize.x.toFixed(2)),
        Number(rawSize.y.toFixed(2)),
        Number(rawSize.z.toFixed(2)),
      ],
      normalizedSize: [
        Number(normSize.x.toFixed(3)),
        Number(normSize.y.toFixed(3)),
        Number(normSize.z.toFixed(3)),
      ],
      groundOffsetY: Number((-rawBox.min.y * normalizedScale).toFixed(4)),
      meshCount,
      vertexCount,
      jointCount: this.jointsMap.size,
      materials: Array.from(matMap.values()),
      clips,
      joints: this.readJointSnapshots(),
    };

    this.callbacks.onLoaded(metrics);

    // Attach centralized AnimationController sink so it owns pose & state coordination
    this.animController.attachSink({
      playClip: (idx, fade) => this.playClip(idx, fade),
      getClipName: (idx) => this.actions[idx]?.getClip().name ?? `Clip ${idx + 1}`,
    });

    // Phase 2: Start bottom-up holographic emergence from the projection base
    this.materialize(true);
  }

  // ---- Phase 4 Public Character Animation API ----
  public setState(state: CharacterAnimationState, options?: CharacterStateOptions) {
    return this.animController.setState(state, options);
  }

  public getState(): CharacterAnimationState {
    return this.animController.getState();
  }

  public playAction(action: CharacterAction, options?: CharacterStateOptions) {
    return this.animController.playAction(action, options);
  }

  public returnToIdle() {
    this.animController.returnToIdle();
  }

  public interrupt() {
    this.animController.interrupt();
  }

  public setPresenceTransitioning(active: boolean) {
    this.animController.setPresenceTransitioning(active);
  }

  public getAnimationSnapshot(): AnimationStateSnapshot {
    return this.animController.getSnapshot();
  }

  public materialize(replayFromBottom = false) {
    if (replayFromBottom) {
      this.holoReveal = 0;
      this.holoBaseIntensity = 0.25;
      this.holoUniforms.uReveal.value = 0;
    }
    this.holoTarget = 1;
    this.holoState = 'materializing';

    if (this.actions.length > 0 && this.animController.getState() === 'idle') {
      const welcomeIdx = this.actions.length > 3 ? 3 : 0;
      this.playClip(welcomeIdx, 0.3);
    }
    this.emitHoloTelemetry();
  }

  public dematerialize() {
    this.holoTarget = 0;
    this.holoState = 'dematerializing';
    this.emitHoloTelemetry();
  }

  public setRevealManual(value: number) {
    const v = Math.max(0, Math.min(1, value));
    this.holoReveal = v;
    this.holoTarget = v;
    this.holoState = v <= 0.01 ? 'dematerialized' : v >= 0.99 ? 'materialized' : 'materializing';
    this.holoBaseIntensity = v > 0 ? Math.max(0.35, v) : 0;
    this.holoUniforms.uReveal.value = v;
    this.emitHoloTelemetry();
  }

  public setHologramParams(params: HologramParams) {
    this.holoParams = params;
    this.holoUniforms.uHoloMix.value = params.enabled ? 1 : 0;
    this.holoUniforms.uScanlineStrength.value = params.scanlineStrength;
    this.holoUniforms.uFresnelStrength.value = params.fresnelStrength;
    this.holoUniforms.uDistortion.value = params.distortion;
    this.holoUniforms.uHoloOpacity.value = params.holoOpacity;
  }

  private emitHoloTelemetry() {
    this.callbacks.onHologramChange?.({
      state: this.holoState,
      reveal: Number(this.holoReveal.toFixed(3)),
      baseIntensity: Number(this.holoBaseIntensity.toFixed(2)),
      particleCount: this.particleCount,
    });
  }

  private readJointSnapshots(): ConnorJointInfo[] {
    const pos = new THREE.Vector3();
    const euler = new THREE.Euler();
    const r2d = 180 / Math.PI;
    const out: ConnorJointInfo[] = [];

    this.jointsMap.forEach((joint, name) => {
      joint.getWorldPosition(pos);
      euler.setFromQuaternion(joint.quaternion);
      out.push({
        name,
        role: classifyJoint(name),
        worldPosition: [
          Number(pos.x.toFixed(3)),
          Number(pos.y.toFixed(3)),
          Number(pos.z.toFixed(3)),
        ],
        rotationDeg: [
          Number((euler.x * r2d).toFixed(1)),
          Number((euler.y * r2d).toFixed(1)),
          Number((euler.z * r2d).toFixed(1)),
        ],
        scale: [
          Number(joint.scale.x.toFixed(2)),
          Number(joint.scale.y.toFixed(2)),
          Number(joint.scale.z.toFixed(2)),
        ],
      });
    });

    return out;
  }

  public playClip(index: number, crossFadeSec = 0.35) {
    if (!this.mixer || !this.actions[index]) return;
    const nextAction = this.actions[index];
    const prevAction =
      this.activeActionIndex !== null ? this.actions[this.activeActionIndex] : null;

    nextAction.enabled = true;
    nextAction.setLoop(this.loopClip ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    nextAction.clampWhenFinished = !this.loopClip;
    nextAction.reset();
    nextAction.setEffectiveTimeScale(this.playbackSpeed);
    nextAction.setEffectiveWeight(1);
    nextAction.play();

    if (prevAction && prevAction !== nextAction) {
      nextAction.crossFadeFrom(prevAction, Math.max(0.05, crossFadeSec), true);
    }

    this.activeActionIndex = index;
    this.isPlaying = true;

    // Layering: smoothly suppress secondary procedural motion during pose cross-fade
    // so the GLB clip owns 100% of its head/antenna/eye pose without fighting old gaze offsets.
    const clipDur = nextAction.getClip().duration;
    this.clipTransitionTimer = Math.max(0.25, crossFadeSec) + clipDur * 0.5 + 0.15;
    this.gazeTarget.yaw = 0;
    this.gazeTarget.pitch = 0;
    this.gazeTarget.roll = 0;
  }

  public setPlaying(playing: boolean) {
    this.isPlaying = playing;
    if (this.activeActionIndex !== null && this.actions[this.activeActionIndex]) {
      this.actions[this.activeActionIndex].paused = !playing;
    }
  }

  public setPlaybackSpeed(speed: number) {
    this.playbackSpeed = speed;
    if (this.activeActionIndex !== null && this.actions[this.activeActionIndex]) {
      this.actions[this.activeActionIndex].setEffectiveTimeScale(speed);
    }
  }

  public setLoopClip(loop: boolean) {
    this.loopClip = loop;
    if (this.activeActionIndex !== null && this.actions[this.activeActionIndex]) {
      const a = this.actions[this.activeActionIndex];
      a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
      a.clampWhenFinished = !loop;
    }
  }

  public setCameraPreset(presetId: CameraPresetId) {
    const preset = CAMERA_PRESETS[presetId];
    this.camTween = {
      active: true,
      elapsed: 0,
      duration: 0.65,
      fromPos: this.camera.position.clone(),
      toPos: new THREE.Vector3(...preset.position),
      fromTarget: this.controls.target.clone(),
      toTarget: new THREE.Vector3(...preset.target),
    };
  }

  public setDebugOptions(opts: ConnorDebugOptions) {
    if (this.skeletonHelper) this.skeletonHelper.visible = opts.showSkeleton;
    if (this.boundsHelper) this.boundsHelper.visible = opts.showBounds;
    this.gridHelper.visible = opts.showGrid;
    this.controls.autoRotate = opts.autoRotate;
    this.controls.autoRotateSpeed = 1.4;
    this.keyLight.intensity = opts.keyLightIntensity;
    this.rimLight.intensity = opts.rimLightIntensity;

    if (this.modelRoot) {
      this.modelRoot.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mats = Array.isArray((obj as THREE.Mesh).material)
            ? ((obj as THREE.Mesh).material as THREE.Material[])
            : [(obj as THREE.Mesh).material as THREE.Material];
          mats.forEach((m) => {
            if (m && 'wireframe' in m) {
              (m as THREE.MeshStandardMaterial).wireframe = opts.wireframe;
            }
          });
        }
      });
    }
  }

  public setProceduralOverrides(next: ConnorProceduralOverrides) {
    this.procedural = next;
  }

  private restoreMixerCache() {
    this.mixerPoseCache.forEach((cached, name) => {
      const joint = this.jointsMap.get(name);
      if (joint) {
        joint.quaternion.copy(cached.quaternion);
        joint.scale.copy(cached.scale);
      }
    });
  }

  private captureMixerCache() {
    this.mixerPoseCache.forEach((cached, name) => {
      const joint = this.jointsMap.get(name);
      if (joint) {
        cached.quaternion.copy(joint.quaternion);
        cached.scale.copy(joint.scale);
      }
    });
  }

  private applySecondaryProceduralLayer(dt: number) {
    const d2r = Math.PI / 180;
    const cfg = this.animController.getConfig();

    // Smoothly suppress secondary motion while a pose clip transition is settling
    if (this.clipTransitionTimer > 0) {
      this.clipTransitionTimer = Math.max(0, this.clipTransitionTimer - dt);
      this.secondaryBlend = Math.max(0, this.secondaryBlend - dt * 6.5);
    } else {
      this.secondaryBlend = Math.min(1, this.secondaryBlend + dt * 1.6);
    }

    const sb = this.secondaryMotionEnabled ? this.secondaryBlend * cfg.secondaryScale : 0;

    // 1. Irregular natural eye blinking (with occasional double-blink)
    let autoBlink = 0;
    if (sb > 0.05 && !this.reducedMotion && (this.presenceMode === 'floating' || this.holoState === 'materialized')) {
      this.blinkTimer += dt;
      if (this.blinkTimer >= this.nextBlinkAt) {
        const over = this.blinkTimer - this.nextBlinkAt;
        const blinkDur = 0.135;
        if (over < blinkDur) {
          autoBlink = Math.sin((over / blinkDur) * Math.PI);
        } else {
          this.blinkTimer = 0;
          if (this.doubleBlinkPending) {
            this.doubleBlinkPending = false;
            this.nextBlinkAt = 0.14;
          } else {
            this.doubleBlinkPending = Math.random() < 0.22;
            this.nextBlinkAt = 2.4 + Math.random() * 3.8;
          }
        }
      }
    }

    // 2. State-aware head gaze behavior:
    // - idle: calm look-around shifts + idle posture variations
    // - speaking/explaining: gentle expressive cadence
    // - listening/thinking/greeting: hold state target posture cleanly
    const charState = this.animController.getState();
    if (sb > 0.05 && !this.reducedMotion && this.holoState === 'materialized') {
      if (charState === 'idle' && this.presenceMode === 'floating') {
        this.gazeTimer += dt;
        if (this.gazeTimer >= this.nextGazeShiftAt) {
          this.gazeTimer = 0;
          this.nextGazeShiftAt = 3.2 + Math.random() * 3.4;
          if (Math.random() < 0.45) {
            this.gazeTarget.yaw = 0;
            this.gazeTarget.pitch = 0;
            this.gazeTarget.roll = 0;
          } else {
            this.gazeTarget.yaw = (Math.random() - 0.5) * 14;
            this.gazeTarget.pitch = (Math.random() - 0.5) * 8;
            this.gazeTarget.roll = (Math.random() - 0.5) * 5;
          }
        }

        // Idle variation strictly gated to idle state (never interrupts interaction states!)
        this.idleVariationTimer += dt;
        if (this.idleVariationTimer >= this.nextIdleVariationAt && this.actions.length > 3) {
          this.idleVariationTimer = 0;
          this.nextIdleVariationAt = 10 + Math.random() * 5.0;
          this.idlePoseCycleIdx = (this.idlePoseCycleIdx + 1) % this.idlePosePool.length;
          const nextIdx = this.idlePosePool[this.idlePoseCycleIdx];
          if (nextIdx !== this.activeActionIndex && this.actions[nextIdx]) {
            this.animController.triggerIdleVariationClip(nextIdx, 0.95);
          }
        }
      } else if (charState === 'speaking') {
        this.gazeTarget.yaw = Math.sin(this.holoTime * 2.1) * 4.5;
        this.gazeTarget.pitch = Math.sin(this.holoTime * 3.4) * 3.5;
        this.gazeTarget.roll = Math.cos(this.holoTime * 1.6) * 2.5;
      } else {
        this.gazeTarget.yaw = cfg.headOffsetDeg.yaw;
        this.gazeTarget.pitch = cfg.headOffsetDeg.pitch;
        this.gazeTarget.roll = cfg.headOffsetDeg.roll;
      }

      const gazeLerp = 1 - Math.exp(-dt * (charState === 'speaking' ? 5.0 : 2.6));
      this.gazeCurrent.yaw += (this.gazeTarget.yaw - this.gazeCurrent.yaw) * gazeLerp;
      this.gazeCurrent.pitch += (this.gazeTarget.pitch - this.gazeCurrent.pitch) * gazeLerp;
      this.gazeCurrent.roll += (this.gazeTarget.roll - this.gazeCurrent.roll) * gazeLerp;
    } else {
      const resetLerp = 1 - Math.exp(-dt * 5);
      this.gazeCurrent.yaw += (0 - this.gazeCurrent.yaw) * resetLerp;
      this.gazeCurrent.pitch += (0 - this.gazeCurrent.pitch) * resetLerp;
      this.gazeCurrent.roll += (0 - this.gazeCurrent.roll) * resetLerp;
    }

    const totalBlink = Math.max(this.procedural.blinkAmount, autoBlink * sb);

    // Eye blink via vertical joint scale (multiplied against mixer-captured scale, never accumulated)
    const eyeL = this.jointsMap.get('eye_l_01_03');
    const cachedEyeL = this.mixerPoseCache.get('eye_l_01_03');
    if (eyeL && cachedEyeL) {
      eyeL.scale.y = cachedEyeL.scale.y * Math.max(0.08, 1 - totalBlink * 0.92);
    }
    const eyeR = this.jointsMap.get('eye_r_01_05');
    const cachedEyeR = this.mixerPoseCache.get('eye_r_01_05');
    if (eyeR && cachedEyeR) {
      eyeR.scale.y = cachedEyeR.scale.y * Math.max(0.08, 1 - totalBlink * 0.92);
    }

    // Head yaw/pitch/roll additive offset applied on top of mixerPoseCache (zero accumulation)
    const yawDeg = this.procedural.headYawDeg + this.gazeCurrent.yaw * sb;
    const pitchDeg = this.procedural.headPitchDeg + this.gazeCurrent.pitch * sb;
    const rollDeg = this.gazeCurrent.roll * sb;
    const head = this.jointsMap.get('head01_02');
    const cachedHead = this.mixerPoseCache.get('head01_02');
    if (head && cachedHead && (yawDeg !== 0 || pitchDeg !== 0 || rollDeg !== 0)) {
      this._tmpEuler.set(pitchDeg * d2r, yawDeg * d2r, rollDeg * d2r, 'YXZ');
      this._tmpQuat.setFromEuler(this._tmpEuler);
      head.quaternion.copy(cachedHead.quaternion).multiply(this._tmpQuat);
    }

    // Independent antenna secondary motion scaled by state config (zero accumulation)
    const antL = this.jointsMap.get('antenna_l_01_04');
    const cachedAntL = this.mixerPoseCache.get('antenna_l_01_04');
    const antR = this.jointsMap.get('antenna_r_01_06');
    const cachedAntR = this.mixerPoseCache.get('antenna_r_01_06');
    const antBase = this.procedural.antennaSwayDeg;
    const antAmp = cfg.antennaAmplitude;
    const antFloatL =
      sb > 0.01 && !this.reducedMotion && antAmp > 0
        ? (Math.sin(this.holoTime * 1.45) * antAmp + Math.cos(this.holoTime * 0.82) * (antAmp * 0.45)) * sb
        : 0;
    const antFloatR =
      sb > 0.01 && !this.reducedMotion && antAmp > 0
        ? (Math.sin(this.holoTime * 1.72 + 1.1) * (antAmp * 0.95) - Math.cos(this.holoTime * 0.91) * (antAmp * 0.4)) * sb
        : 0;

    if (antL && cachedAntL && (antBase !== 0 || antFloatL !== 0)) {
      this._tmpEuler.set((antBase + antFloatL) * d2r, 0, (rollDeg * 0.5) * d2r, 'YXZ');
      this._tmpQuat.setFromEuler(this._tmpEuler);
      antL.quaternion.copy(cachedAntL.quaternion).multiply(this._tmpQuat);
    }
    if (antR && cachedAntR && (antBase !== 0 || antFloatR !== 0)) {
      this._tmpEuler.set((-antBase + antFloatR) * d2r, 0, (-rollDeg * 0.5) * d2r, 'YXZ');
      this._tmpQuat.setFromEuler(this._tmpEuler);
      antR.quaternion.copy(cachedAntR.quaternion).multiply(this._tmpQuat);
    }

    // Subtle holographic Fresnel intensity modulation per state (speaking/thinking/greeting)
    const statePulse =
      cfg.holoBoost > 0
        ? cfg.holoBoost * (0.65 + 0.35 * Math.sin(this.holoTime * (charState === 'speaking' ? 6.5 : 2.8)))
        : 0;
    const hoverGlow = this.isHovered && this.presenceMode === 'floating' ? 0.25 : 0;
    this.holoUniforms.uFresnelStrength.value =
      this.holoParams.fresnelStrength + statePulse + hoverGlow;

    this.animController.tick(dt, sb);
  }

  private startLoop() {
    this.lastNow = performance.now();
    const tick = (now: number) => {
      if (this.disposed || this.paused) {
        this.rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastNow) / 1000));
      this.lastNow = now;

      // Phase 2: Advance hologram shader time & interruptible emergence/dematerialization
      this.holoTime += dt;
      this.holoUniforms.uTime.value = this.holoTime;

      if (this.holoState === 'materializing') {
        // Pre-warm projection base quickly, then sweep Connor upward
        this.holoBaseIntensity = Math.min(1, this.holoBaseIntensity + dt * 2.4);
        this.holoReveal = Math.min(this.holoTarget, this.holoReveal + dt * 0.62);
        if (this.holoReveal >= this.holoTarget - 0.001) {
          this.holoReveal = this.holoTarget;
          this.holoState = this.holoReveal >= 0.99 ? 'materialized' : 'dematerialized';
          this.emitHoloTelemetry();
        }
      } else if (this.holoState === 'dematerializing') {
        this.holoReveal = Math.max(this.holoTarget, this.holoReveal - dt * 0.88);
        this.holoBaseIntensity = Math.max(this.holoReveal * 1.15, 0);
        if (this.holoReveal <= this.holoTarget + 0.001) {
          this.holoReveal = this.holoTarget;
          this.holoBaseIntensity = 0;
          this.holoState = 'dematerialized';
          this.emitHoloTelemetry();
        }
      } else if (this.holoState === 'materialized') {
        this.holoBaseIntensity = 0.78 + 0.12 * Math.sin(this.holoTime * 1.8);
      }

      // Smooth neck clip interpolation (1.16 = Head-Only, 0.0 = Full Body)
      const clipLerp = 1 - Math.exp(-dt * 8.0);
      this.clipBottomCurrent += (this.clipBottomTarget - this.clipBottomCurrent) * clipLerp;
      this.holoUniforms.uClipBottom.value = this.clipBottomCurrent;

      const hoverTarget = this.isHovered && this.presenceMode === 'floating' ? 1 : 0;
      this.hoverLift += (hoverTarget - this.hoverLift) * (1 - Math.exp(-dt * 8.0));

      this.holoUniforms.uReveal.value = this.holoReveal;
      if (this.modelRoot) {
        // PresenceController emergence rise lives on modelRoot so it never conflicts with floatGroup
        const emergeRise = (1 - Math.pow(this.holoReveal, 0.75)) * -0.22;
        this.modelRoot.position.y = emergeRise;
        this.modelRoot.visible = this.holoReveal > 0.005;
      }

      if (this.floatGroup) {
        if (!this.reducedMotion && this.holoReveal > 0.5) {
          const t = this.holoTime;
          const weight = Math.min(1, (this.holoReveal - 0.5) * 2);
          if (this.presenceMode === 'floating') {
            // Calm weightless floating head hover + subtle attentive hover lift
            const hoverY =
              (Math.sin(t * 1.65) * 0.045 + Math.sin(t * 0.82 + 1.2) * 0.015 + this.hoverLift * 0.035) *
              weight;
            const hoverX = Math.sin(t * 0.58) * 0.015 * weight;
            const rollZ = Math.sin(t * 0.72 + 0.5) * 0.045 * weight;
            const yawY = Math.sin(t * 0.44) * 0.08 * weight;
            const pitchX = Math.cos(t * 0.9) * 0.025 * weight;

            this.currentHoverAmpY = Number(hoverY.toFixed(3));
            this.floatGroup.position.set(hoverX, hoverY, 0);
            this.floatGroup.rotation.set(pitchX, yawY, rollZ);
          } else {
            // Full-body subtle breathing float
            const fullHoverY = Math.sin(t * 1.45) * 0.045 * weight;
            this.currentHoverAmpY = Number(fullHoverY.toFixed(3));
            this.floatGroup.position.set(0, fullHoverY, 0);
            this.floatGroup.rotation.set(0, 0, 0);
          }
        } else {
          this.currentHoverAmpY = 0;
          this.floatGroup.position.set(0, 0, 0);
          this.floatGroup.rotation.set(0, 0, 0);
        }
      }

      // Keep neck clip & reveal locked to Connor's vertical float offset
      this.holoUniforms.uFloatOffsetY.value =
        (this.modelRoot?.position.y ?? 0) + (this.floatGroup?.position.y ?? 0);

      const dprNow = this.renderer.getPixelRatio();
      // Projection base & rising particles illuminate in Full-Body mode or during transitions
      const showBase = this.presenceMode === 'full-body' || this.holoState === 'materializing' || this.holoState === 'dematerializing';
      const activeBase =
        this.holoParams.enabled && showBase
          ? this.presenceMode === 'floating'
            ? this.holoBaseIntensity * 0.25
            : this.holoBaseIntensity
          : 0;
      this.projectionRig.update(this.holoTime, activeBase, dprNow);

      if (
        (this.holoState === 'materializing' || this.holoState === 'dematerializing') &&
        now - this.lastHoloEmit > 70
      ) {
        this.lastHoloEmit = now;
        this.emitHoloTelemetry();
      }

      if (this.camTween?.active) {
        this.camTween.elapsed += dt;
        const t = Math.min(1, this.camTween.elapsed / this.camTween.duration);
        const ease = 1 - Math.pow(1 - t, 3);
        this.camera.position.lerpVectors(this.camTween.fromPos, this.camTween.toPos, ease);
        this.controls.target.lerpVectors(
          this.camTween.fromTarget,
          this.camTween.toTarget,
          ease,
        );
        if (t >= 1) this.camTween.active = false;
      }

      // Deterministic 4-Layer Update Order:
      // 1. Restore pre-procedural mixer cache (prevents unkeyed-track accumulation)
      this.restoreMixerCache();

      // 2. Base Animation Layer (GLB clips)
      if (this.mixer) {
        this.mixer.update(this.isPlaying ? dt : 0);
      }

      // 3. Snapshot fresh mixer output for secondary-animated joints
      this.captureMixerCache();

      // 4. Secondary Procedural Layer (suppressed smoothly during clip transitions)
      this.applySecondaryProceduralLayer(dt);

      this.controls.update();
      this.renderer.render(this.scene, this.camera);

      // Update animation readout & throttled diagnostics (~4Hz)
      if (this.activeActionIndex !== null && this.actions[this.activeActionIndex]) {
        const act = this.actions[this.activeActionIndex];
        const dur = act.getClip().duration;
        this.callbacks.onPlaybackTick(
          Number(act.time.toFixed(3)),
          Number(dur.toFixed(3)),
          act.isRunning(),
        );
      }

      this.fpsFrames += 1;
      this.fpsAccum += dt;
      if (now - this.lastStatsEmit > 250) {
        const fps = Math.round(this.fpsFrames / Math.max(0.001, this.fpsAccum));
        this.fpsFrames = 0;
        this.fpsAccum = 0;
        this.lastStatsEmit = now;

        const info = this.renderer.info;
        this.floatGroup?.getWorldPosition(this._tmpVecA);
        this.modelRoot?.getWorldPosition(this._tmpVecB);
        const activeClipName =
          this.activeActionIndex !== null && this.actions[this.activeActionIndex]
            ? this.actions[this.activeActionIndex].getClip().name
            : 'none';
        const presenceDebug: ConnorPresenceDebug = {
          mode: this.presenceMode,
          floatGroupWorldPos: [
            Number(this._tmpVecA.x.toFixed(3)),
            Number(this._tmpVecA.y.toFixed(3)),
            Number(this._tmpVecA.z.toFixed(3)),
          ],
          modelRootWorldPos: [
            Number(this._tmpVecB.x.toFixed(3)),
            Number(this._tmpVecB.y.toFixed(3)),
            Number(this._tmpVecB.z.toFixed(3)),
          ],
          hoverAmplitudeY: this.currentHoverAmpY,
          floatGroupMeshDescendants: this.floatGroupMeshDescendants,
          secondaryMotionEnabled: this.secondaryMotionEnabled,
          secondaryBlend: Number(this.secondaryBlend.toFixed(2)),
          activeClipName,
        };
        this.callbacks.onStats(
          {
            fps,
            drawCalls: info.render.calls,
            triangles: info.render.triangles,
            geometries: info.memory.geometries,
            textures: info.memory.textures,
            dpr: Number(this.renderer.getPixelRatio().toFixed(2)),
          },
          this.readJointSnapshots(),
          presenceDebug,
        );
        this.callbacks.onAnimationStateChange?.(this.animController.getSnapshot());
      }

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.ro.disconnect();
    this.controls.dispose();
    this.animController.dispose();
    this.projectionRig.dispose();

    if (this.mixer) {
      this.mixer.stopAllAction();
      if (this.modelRoot) this.mixer.uncacheRoot(this.modelRoot);
    }

    if (this.modelRoot) {
      this.modelRoot.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            if (!m) return;
            Object.values(m).forEach((val) => {
              if (val && typeof val === 'object' && 'isTexture' in val) {
                (val as THREE.Texture).dispose();
              }
            });
            m.dispose();
          });
        }
      });
    }

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
