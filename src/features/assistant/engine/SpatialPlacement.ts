import type { SpatialAnchorId, SpatialCoords, SpatialEvaluation } from '../types/assistant.types';

const ANCHOR_ORDER: SpatialAnchorId[] = [
  'bottom-right',
  'bottom-left',
  'top-right',
  'top-left',
];

const IMPORTANT_SELECTORS =
  'h1, h2, h3, p, img, video, form, button, a, canvas:not([data-connor-canvas]), [data-spatial-protect]';

function overlapArea(
  a: { left: number; top: number; right: number; bottom: number },
  b: { left: number; top: number; right: number; bottom: number },
): number {
  const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return x * y;
}

function elementWeight(el: Element): number {
  const tag = el.tagName;
  if (tag === 'H1' || tag === 'H2') return 2.2;
  if (tag === 'IMG' || tag === 'VIDEO' || tag === 'CANVAS') return 1.8;
  if (tag === 'FORM' || tag === 'BUTTON') return 1.9;
  if (tag === 'A') return 1.4;
  return 1.0;
}

export function getPodDimensions(
  mode: 'floating' | 'full-body',
  vw: number,
  vh: number,
): { width: number; height: number } {
  const isMob = vw < 640;
  if (mode === 'full-body') {
    return isMob
      ? { width: Math.min(168, vw - 24), height: Math.min(212, vh * 0.34) }
      : { width: 215, height: 270 };
  }
  // Compact Floating Head footprint
  return isMob ? { width: 96, height: 104 } : { width: 116, height: 124 };
}

export function buildCandidateAnchors(
  podW: number,
  podH: number,
  vw: number,
  vh: number,
): SpatialCoords[] {
  const marginX = vw < 640 ? 10 : 18;
  const topSafe = vw < 640 ? 80 : 90;
  const bottomSafe = vw < 640 ? 14 : 18;

  const rightX = Math.max(marginX, vw - podW - marginX);
  const leftX = marginX;
  const bottomY = Math.max(topSafe, vh - podH - bottomSafe);
  const midY = Math.max(topSafe, Math.min(bottomY, Math.round((vh - podH) * 0.56)));
  const topY = topSafe;

  const map: Record<SpatialAnchorId, SpatialCoords> = {
    'bottom-right': { anchorId: 'bottom-right', left: rightX, top: bottomY, width: podW, height: podH, side: 'right' },
    'bottom-left': { anchorId: 'bottom-left', left: leftX, top: bottomY, width: podW, height: podH, side: 'left' },
    'mid-right': { anchorId: 'mid-right', left: rightX, top: midY, width: podW, height: podH, side: 'right' },
    'mid-left': { anchorId: 'mid-left', left: leftX, top: midY, width: podW, height: podH, side: 'left' },
    'top-right': { anchorId: 'top-right', left: rightX, top: topY, width: podW, height: podH, side: 'right' },
    'top-left': { anchorId: 'top-left', left: leftX, top: topY, width: podW, height: podH, side: 'left' },
  };

  // Always stick strictly to the 4 corner anchors when relocating
  return ANCHOR_ORDER.map((id) => map[id]);
}

/**
 * Evaluates visible DOM elements once per check (throttled) and picks the least
 * obstructive spatial anchor for Connor with hysteresis so he never oscillates.
 */
export function evaluateSpatialPlacement(params: {
  currentAnchorId: SpatialAnchorId;
  mode: 'floating' | 'full-body';
  panelOpen: boolean;
  connorRootEl: HTMLElement | null;
}): SpatialEvaluation {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const { width: podW, height: podH } = getPodDimensions(params.mode, vw, vh);
  const candidates = buildCandidateAnchors(podW, podH, vw, vh);

  // Collect visible important rects outside Connor's own UI & header
  const rects: Array<{ left: number; top: number; right: number; bottom: number; weight: number }> = [];
  const nodes = document.querySelectorAll(IMPORTANT_SELECTORS);

  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    if (params.connorRootEl && params.connorRootEl.contains(el)) continue;
    if (el.closest('header, nav, [data-connor-ui]')) continue;

    const r = el.getBoundingClientRect();
    if (r.width < 14 || r.height < 12) continue;
    if (r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
    // Skip giant full-viewport background wrappers/canvases (>82% of viewport)
    if (r.width * r.height > vw * vh * 0.82) continue;

    rects.push({
      left: r.left,
      top: r.top,
      right: r.right,
      bottom: r.bottom,
      weight: elementWeight(el),
    });
  }

  const scoreCandidate = (c: SpatialCoords): number => {
    const podRect = {
      left: c.left,
      top: c.top,
      right: c.left + c.width,
      bottom: c.top + c.height,
    };

    // If compact chat is open, include its adjacent footprint in the obstruction score
    let panelRect: { left: number; top: number; right: number; bottom: number } | null = null;
    if (params.panelOpen) {
      const pW = vw < 640 ? Math.min(300, vw - 24) : 340;
      const pH = vw < 640 ? Math.min(350, vh * 0.52) : 390;
      const pLeft =
        vw < 640
          ? Math.max(12, Math.min(vw - pW - 12, c.side === 'right' ? vw - pW - 12 : 12))
          : c.side === 'right'
            ? Math.max(16, c.left - pW - 14)
            : Math.min(vw - pW - 16, c.left + c.width + 14);
      const pTop =
        vw < 640
          ? Math.max(84, c.top - pH - 10)
          : Math.max(92, Math.min(vh - pH - 18, c.top + c.height - pH));
      panelRect = { left: pLeft, top: pTop, right: pLeft + pW, bottom: pTop + pH };
    }

    const podArea = Math.max(1, c.width * c.height);
    let score = 0;

    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      const podHit = overlapArea(podRect, r) / podArea;
      const panelHit = panelRect
        ? overlapArea(panelRect, r) / Math.max(1, (panelRect.right - panelRect.left) * (panelRect.bottom - panelRect.top))
        : 0;
      score += (podHit + panelHit * 0.75) * r.weight;
    }

    return score;
  };

  let best = candidates[0];
  let bestScore = Infinity;
  let current = candidates.find((c) => c.anchorId === params.currentAnchorId) ?? candidates[0];
  let currentScore = 0;

  for (const c of candidates) {
    const s = scoreCandidate(c);
    if (c.anchorId === current.anchorId) currentScore = s;
    if (s < bestScore) {
      bestScore = s;
      best = c;
    }
  }

  // Hysteresis: only relocate if current spot meaningfully obstructs content (> 0.16)
  // AND the alternative reduces obstruction by at least 35%
  const obstructed = currentScore > 0.16;
  const significantlyBetter = best.anchorId !== current.anchorId && bestScore < currentScore * 0.65;

  return {
    anchor: obstructed && significantlyBetter ? best : current,
    overlapScore: Number(currentScore.toFixed(3)),
    shouldRelocate: obstructed && significantlyBetter,
  };
}
