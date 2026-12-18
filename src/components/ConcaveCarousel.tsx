'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { projects } from '../data/projects';
import { Link } from '../lib/router';
import { ProjectVisualCard } from '../pages/WorkIndexPage';

/**
 * True infinite-loop Concave Carousel matching projects_showcase.mp4:
 * - Continuous float-position circular arc (seamless 06 → 01 and 01 → 06 wrap)
 * - Mouse wheel / trackpad scroll control (vertical & horizontal) directly over the wall
 * - Pointer drag with live 1:1 tracking & velocity snap inertia
 * - Keyboard Left/Right arrows + `<  01 / 06  >` pill bar
 */
export function ConcaveCarousel() {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const count = projects.length;
  const posRef = useRef(0); // continuous rendered position
  const targetRef = useRef(0); // snapped or dragged target
  const dragRef = useRef({ active: false, startX: 0, startTarget: 0, moved: false });
  const hoverRef = useRef(false);
  const wheelIdleRef = useRef(0);
  const activeIdxRef = useRef(0);
  const isMobileRef = useRef(false);
  const tiltRef = useRef({ target: 0, current: 0 });

  useEffect(() => {
    const sync = () => {
      isMobileRef.current = window.innerWidth < 640;
    };
    sync();
    window.addEventListener('resize', sync, { passive: true });
    return () => window.removeEventListener('resize', sync);
  }, []);

  const applyTransforms = (pos: number, vel = 0) => {
    const cards = cardRefs.current;
    const isMob = isMobileRef.current;
    const stepX = isMob ? 236 : 316;
    const velBoost = Math.min(0.65, Math.abs(vel) * 0.14);

    for (let i = 0; i < count; i++) {
      const el = cards[i];
      if (!el) continue;

      // Shortest signed modular distance in [-count/2, count/2]
      let offset = (i - pos) % count;
      if (offset > count / 2) offset -= count;
      if (offset < -count / 2) offset += count;

      const absOffset = Math.abs(offset);
      const sign = Math.sign(offset);

      // Base Concave Arc (UNCHANGED on desktop; tighter pitch on mobile so prev/next peek cleanly!)
      const angleDeg = offset * (isMob ? 18 : 20);
      let xPx = offset * stepX;
      const zPx = Math.min(240, absOffset * absOffset * (isMob ? 42 : 58)) - (isMob ? 24 : 42);

      // SmearCarousel outer-edge effect ONLY on the leftmost/rightmost entering & exiting cards
      const edgeStart = isMob ? 1.1 : 1.45;
      const t = Math.max(0, absOffset - edgeStart) / 1.2;
      const t2 = t * t;
      const t3 = t2 * t;

      xPx += sign * (t3 * (isMob ? 72 : 135 + velBoost * 160));
      const scaleX = 1 + t2 * (isMob ? 0.24 : 0.48 + velBoost * 0.65);
      const scaleY = 1 + t2 * (isMob ? 0.12 : 0.24 + velBoost * 0.25);
      const blurPx = t2 * (isMob ? 3 : 5.5 + velBoost * 8);
      const saturate = 1 + Math.min(t, 1) * 0.35;
      const opacity = absOffset > 2.75 ? 0 : Math.max(0, 1 - absOffset * (isMob ? 0.22 : 0.16) - t2 * 0.45);

      el.style.transform = `translate3d(${xPx.toFixed(1)}px, 0px, ${zPx.toFixed(1)}px) rotateY(${(-angleDeg).toFixed(2)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
      el.style.filter =
        blurPx > 0.15
          ? `blur(${blurPx.toFixed(2)}px) saturate(${saturate.toFixed(2)})`
          : 'none';
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(Math.round(60 - absOffset * 10));
      el.style.pointerEvents = absOffset > 2.5 ? 'none' : 'auto';
    }

    const nearest = ((Math.round(pos) % count) + count) % count;
    if (nearest !== activeIdxRef.current) {
      activeIdxRef.current = nearest;
      setActiveIndex(nearest);
    }
  };

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      // Gentle slow continuous loop when user isn't hovering, dragging, or scrolling
      if (!reduce && !dragRef.current.active && !hoverRef.current && now - wheelIdleRef.current > 2200) {
        targetRef.current += dt * 0.16;
      }

      const ease = dragRef.current.active ? 0.35 : 1 - Math.exp(-dt / 0.11);
      const prevPos = posRef.current;
      posRef.current += (targetRef.current - posRef.current) * ease;
      tiltRef.current.current += (tiltRef.current.target - tiltRef.current.current) * Math.min(1, dt * 6);
      const vel = (posRef.current - prevPos) / Math.max(dt, 0.001);

      applyTransforms(posRef.current + tiltRef.current.current, vel);
      raf = requestAnimationFrame(tick);
    };

    applyTransforms(0);
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, []);

  // Mobile gyroscope tilt: tilting phone left/right gently steers the 3D concave arc
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduce) return undefined;

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null) return;
      const nx = Math.max(-1, Math.min(1, e.gamma / 30));
      tiltRef.current.target = nx * 0.42;
    };

    let requested = false;
    const ensurePerm = () => {
      if (requested) return;
      requested = true;
      const req = (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> })
        ?.requestPermission;
      if (typeof req === 'function') {
        req()
          .then((res) => {
            if (res === 'granted') {
              window.addEventListener('deviceorientation', onOrientation, { passive: true });
            }
          })
          .catch(() => {});
      }
    };

    const hasDirectGyro =
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> })
        .requestPermission !== 'function';

    if (hasDirectGyro) {
      window.addEventListener('deviceorientation', onOrientation, { passive: true });
    } else {
      stage.addEventListener('touchstart', ensurePerm, { passive: true, once: true });
    }

    return () => {
      window.removeEventListener('deviceorientation', onOrientation);
      stage.removeEventListener('touchstart', ensurePerm);
    };
  }, []);

  // Mouse wheel / trackpad scroll handler attached directly with { passive: false }
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    let snapTimer = 0;

    const onWheel = (e: WheelEvent) => {
      // Allow horizontal OR vertical wheel inside the gallery wall to rotate the loop
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 1) return;

      e.preventDefault();
      wheelIdleRef.current = performance.now();
      targetRef.current += delta * 0.0028;

      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => {
        targetRef.current = Math.round(targetRef.current);
      }, 180);
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      stage.removeEventListener('wheel', onWheel);
      window.clearTimeout(snapTimer);
    };
  }, []);

  // Keyboard arrow control
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        wheelIdleRef.current = performance.now();
        targetRef.current = Math.round(targetRef.current) - 1;
      }
      if (e.key === 'ArrowRight') {
        wheelIdleRef.current = performance.now();
        targetRef.current = Math.round(targetRef.current) + 1;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const stepPrev = () => {
    wheelIdleRef.current = performance.now();
    targetRef.current = Math.round(targetRef.current) - 1;
  };

  const stepNext = () => {
    wheelIdleRef.current = performance.now();
    targetRef.current = Math.round(targetRef.current) + 1;
  };

  const focusIndex = (idx: number) => {
    let diff = (idx - targetRef.current) % count;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    wheelIdleRef.current = performance.now();
    targetRef.current = Math.round(targetRef.current + diff);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startTarget: targetRef.current,
      moved: false,
    };
    wheelIdleRef.current = performance.now();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    targetRef.current = dragRef.current.startTarget - dx / 300;
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    wheelIdleRef.current = performance.now();
    targetRef.current = Math.round(targetRef.current);
  };

  const activeProject = projects[activeIndex] ?? projects[0]!;

  return (
    <section
      id="work-gallery"
      className="relative z-20 w-full bg-[#000000] py-20 sm:py-28 text-white overflow-hidden"
    >
      {/* True Concave Curved Gallery Wall Stage (Infinite Loop + Scroll + Drag) */}
      <div
        ref={stageRef}
        onMouseEnter={() => {
          hoverRef.current = true;
        }}
        onMouseLeave={() => {
          hoverRef.current = false;
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative mx-auto flex h-[320px] sm:h-[380px] md:h-[420px] w-full items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y select-none"
        style={{ perspective: '920px', perspectiveOrigin: '50% 50%' }}
        aria-label="Infinite concave project gallery — scroll, drag, or use arrows to browse"
      >
        <div
          className="relative flex h-full w-full items-center justify-center"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {projects.map((project, idx) => {
            const isCenter = idx === activeIndex;
            return (
              <div
                key={project.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                style={{ transformStyle: 'preserve-3d' }}
                className="absolute w-[212px] sm:w-[300px] will-change-transform"
              >
                {isCenter ? (
                  <Link
                    to={`/work/${project.id}`}
                    data-cursor="view"
                    onClick={(e) => {
                      if (dragRef.current.moved) e.preventDefault();
                    }}
                    className="group block overflow-hidden rounded-[18px] bg-[#0a0c10] shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
                  >
                    <ProjectVisualCard project={project} aspectClass="aspect-[4/3.6]" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (!dragRef.current.moved) focusIndex(idx);
                    }}
                    className="block w-full overflow-hidden rounded-[18px] bg-[#0a0c10] cursor-pointer shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
                    aria-label={`Focus ${project.name}`}
                  >
                    <ProjectVisualCard project={project} aspectClass="aspect-[4/3.6]" />
                  </button>
                )}

                {/* Subtle Floor Reflection Fade */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none mt-2 h-12 w-full rounded-t-[18px] bg-gradient-to-b from-white/[0.06] to-transparent opacity-55"
                />
              </div>
            );
          })}
        </div>

        {/* Left & Right Edge Vignettes melting curved edges into pure black */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-[70] w-8 sm:w-36 bg-gradient-to-r from-[#000000] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-[70] w-8 sm:w-36 bg-gradient-to-l from-[#000000] to-transparent"
        />
      </div>

      {/* Minimal Centered Title, Subtitle & `<  01 / 06  >` Counter Capsule */}
      <div className="relative z-10 -mt-3 flex flex-col items-center text-center px-4">
        <div className="min-h-[58px] flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeProject.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col items-center gap-1"
            >
              <Link
                to={`/work/${activeProject.id}`}
                className="font-display text-lg sm:text-xl font-semibold tracking-tight text-white transition-colors hover:text-[#38bdf8]"
              >
                {activeProject.name}
              </Link>
              <p className="text-xs sm:text-sm text-[#8a909b]">{activeProject.subtitle}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-5 inline-flex items-center gap-4 rounded-full border border-white/[0.09] bg-white/[0.04] px-2.5 py-1.5 backdrop-blur-md">
          <button
            type="button"
            onClick={stepPrev}
            aria-label="Previous project"
            className="flex size-7 items-center justify-center rounded-full bg-white/[0.06] text-white/80 transition-colors hover:bg-white/[0.16] hover:text-white cursor-pointer"
          >
            <ChevronLeft className="size-3.5" />
          </button>

          <span className="font-mono text-[11px] tabular-nums tracking-[0.14em] text-white/85 min-w-[52px]">
            {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={stepNext}
            aria-label="Next project"
            className="flex size-7 items-center justify-center rounded-full bg-white/[0.06] text-white/80 transition-colors hover:bg-white/[0.16] hover:text-white cursor-pointer"
          >
            <ChevronRight className="size-3.5" />
          </button>
        </div>

        <p className="mt-3 font-mono text-[10px] tracking-wider text-white/35">
          Scroll · Drag · Arrows
        </p>
      </div>
    </section>
  );
}
