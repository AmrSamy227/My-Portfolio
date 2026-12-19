export type CameraPresetId = 'threeQuarter' | 'front' | 'side' | 'visor';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface ConnorClipInfo {
  index: number;
  name: string;
  duration: number;
  tracks: number;
}

export interface ConnorJointInfo {
  name: string;
  role: 'root' | 'head' | 'eye' | 'antenna' | 'arm' | 'other';
  worldPosition: [number, number, number];
  rotationDeg: [number, number, number];
  scale: [number, number, number];
}

export interface ConnorMaterialInfo {
  name: string;
  type: string;
  transparent: boolean;
  opacity: number;
  roughness: number | null;
  metalness: number | null;
  hasEmissiveMap: boolean;
  hasNormalMap: boolean;
}

export interface ConnorModelMetrics {
  normalizedScale: number;
  rawSize: [number, number, number];
  normalizedSize: [number, number, number];
  groundOffsetY: number;
  meshCount: number;
  vertexCount: number;
  jointCount: number;
  materials: ConnorMaterialInfo[];
  clips: ConnorClipInfo[];
  joints: ConnorJointInfo[];
}

export interface ConnorPerfStats {
  fps: number;
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
  dpr: number;
}

export interface ConnorDebugOptions {
  showSkeleton: boolean;
  showBounds: boolean;
  showGrid: boolean;
  wireframe: boolean;
  autoRotate: boolean;
  keyLightIntensity: number;
  rimLightIntensity: number;
}

export interface ConnorProceduralOverrides {
  blinkAmount: number; // 0 (open) .. 1 (closed)
  headYawDeg: number; // -35 .. 35
  headPitchDeg: number; // -20 .. 20
  antennaSwayDeg: number; // -25 .. 25
}

export type HologramPresenceState =
  | 'dematerialized'
  | 'materializing'
  | 'materialized'
  | 'dematerializing';

export interface ConnorHologramTelemetry {
  state: HologramPresenceState;
  reveal: number;
  baseIntensity: number;
  particleCount: number;
}

export type PresenceMode = 'full-body' | 'floating' | 'hidden';

export type PresenceTransitionPhase = 'idle' | 'exiting' | 'repositioning' | 'entering';

export interface PresenceSnapshot {
  mode: PresenceMode;
  targetMode: PresenceMode;
  phase: PresenceTransitionPhase;
  isTransitioning: boolean;
}

export interface ConnorPresenceDebug {
  mode: PresenceMode;
  floatGroupWorldPos: [number, number, number];
  modelRootWorldPos: [number, number, number];
  hoverAmplitudeY: number;
  floatGroupMeshDescendants: number;
  secondaryMotionEnabled: boolean;
  secondaryBlend: number;
  activeClipName: string;
}

export type CharacterAnimationState =
  | 'idle'
  | 'greeting'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'explaining'
  | 'transitioning';

export type CharacterAction =
  | 'wave'
  | 'presentLeft'
  | 'presentRight'
  | 'welcome'
  | 'surprise';

export interface CharacterStateOptions {
  durationMs?: number;
  autoReturnToIdle?: boolean;
  crossFadeSec?: number;
  force?: boolean;
}

export interface AnimationStateSnapshot {
  state: CharacterAnimationState;
  priority: number;
  interruptible: boolean;
  activeClipIndex: number;
  activeClipName: string;
  transitionProgress: number;
  secondaryBlend: number;
  holoPulseBoost: number;
  isPresenceLocked: boolean;
}

export type PortfolioPageType =
  | 'home'
  | 'about'
  | 'work-index'
  | 'project-detail'
  | 'services-index'
  | 'service-detail'
  | 'lab';

export interface PortfolioDestination {
  label: string;
  href: string;
}

export interface PortfolioMediaItem {
  src: string;
  title: string;
  subtitle?: string;
  href?: string;
  isGenerated?: boolean;
  html?: string;
}

export type AttachmentKind = 'image' | 'video' | 'pdf' | 'markdown' | 'audio';

export interface ChatAttachment {
  id: string;
  name: string;
  mimeType: string;
  kind: AttachmentKind;
  sizeBytes: number;
  /** Base64 string (without data: prefix) for image/video/pdf, or UTF-8 text for markdown/txt */
  data: string;
  /** Client-only object/data URL for thumbnail/audio playback */
  previewUrl?: string;
  /** Duration in seconds for recorded voice messages */
  durationSec?: number;
}

export interface PortfolioContextSnapshot {
  route: string;
  pageType: PortfolioPageType;
  pageTitle: string;
  contextBadge: string;
  summary: string;
  activeProjectId: string | null;
  activeServiceSlug: string | null;
  suggestedPrompts: string[];
  destinations: PortfolioDestination[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  contextBadge?: string;
  destinations?: PortfolioDestination[];
  media?: PortfolioMediaItem[];
  attachments?: ChatAttachment[];
  isPreviewMode?: boolean;
}

export type ConversationStatus = 'idle' | 'thinking' | 'streaming' | 'error';

export type SpatialAnchorId =
  | 'bottom-right'
  | 'bottom-left'
  | 'mid-right'
  | 'mid-left'
  | 'top-right'
  | 'top-left';

export interface SpatialCoords {
  anchorId: SpatialAnchorId;
  left: number;
  top: number;
  width: number;
  height: number;
  side: 'left' | 'right';
}

export interface SpatialEvaluation {
  anchor: SpatialCoords;
  overlapScore: number;
  shouldRelocate: boolean;
}
