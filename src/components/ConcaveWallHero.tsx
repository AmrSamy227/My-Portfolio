'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ArrowUpRight, CheckCircle2, Clock } from 'lucide-react';
import { projects, type Project } from '../data/projects';
import { Link } from '../lib/router';

/**
 * 9 curved columns arranged on a true concave cylindrical 3D museum arc.
 * Camera sits at the center of the arc looking outward — turning left/right
 * smoothly with the mouse feels like standing inside a dark 3D digital museum.
 */
const COLUMN_COUNT = 9;
const ARC_RADIUS = 1120;
const ARC_STEP_DEG = 10.6;

const COLUMNS = Array.from({ length: COLUMN_COUNT }, (_, i) => {
  const indexFromCenter = i - Math.floor(COLUMN_COUNT / 2); // -4..+4
  const angleDeg = indexFromCenter * ARC_STEP_DEG;
  return {
    id: i,
    offset: i % projects.length,
    dir: i % 2 === 0 ? 'up' : 'down',
    duration: 46 + (Math.abs(indexFromCenter) % 3) * 8,
    angleDeg,
    isCenterZone: Math.abs(indexFromCenter) <= 1,
  };
});

/** Clean, compact thumbnail card built specifically for the 9-column 3D museum wall (zero oversized pills!) */
function MuseumCardThumb({ project }: { project: Project }) {
  if (project.imageSrc) {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[9px] bg-[#070d1d]">
        <img
          src={project.imageSrc}
          alt={project.name}
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#04070f]/70 via-transparent to-transparent" />
        <span className="absolute bottom-1.5 left-2 font-mono text-[8px] font-medium tracking-wider text-white/90 uppercase">
          {project.name}
        </span>
      </div>
    );
  }

  if (project.visualTheme === 'handoff') {
    return (
      <div className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-[9px] bg-gradient-to-br from-[#0e225c] via-[#081330] to-[#050811] p-2.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[7px] uppercase tracking-wider text-[#38bdf8]">
            HANDOFF
          </span>
          <span className="size-1.5 rounded-full bg-emerald-400" />
        </div>
        <div className="flex flex-col gap-1 my-auto">
          <div className="flex items-center justify-between rounded bg-[#102048]/90 px-1.5 py-1 border border-white/10">
            <span className="inline-flex items-center gap-1 text-[7px] text-white">
              <CheckCircle2 className="size-2 text-emerald-400" />
              UI v3
            </span>
            <span className="text-[6px] text-emerald-300">OK</span>
          </div>
          <div className="flex items-center justify-between rounded bg-[#13285c]/90 px-1.5 py-1 border border-[#38bdf8]/35">
            <span className="inline-flex items-center gap-1 text-[7px] text-white">
              <Clock className="size-2 text-[#38bdf8]" />
              RBAC
            </span>
            <span className="text-[6px] text-[#7dd3fc]">Rev</span>
          </div>
        </div>
        <span className="font-mono text-[6.5px] text-[#9fb2ce]">DRF · Next.js</span>
      </div>
    );
  }

  if (project.visualTheme === 'cinemaverse') {
    return (
      <div className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-[9px] bg-gradient-to-b from-[#13296e] via-[#091433] to-[#050811] p-2.5">
        <span className="font-mono text-[7px] uppercase tracking-wider text-[#7dd3fc]">
          CinemaVerse
        </span>
        <div className="my-auto flex flex-col items-center gap-1.5">
          <div className="h-1.5 w-3/4 rounded-t-[100%] border-t border-[#bae6fd] bg-gradient-to-b from-[#38bdf8]/50 to-transparent shadow-[0_-4px_12px_rgba(56,189,248,0.65)]" />
          <div className="grid grid-cols-6 gap-0.5">
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                className={[
                  'h-1.5 w-2 rounded-t-[2px]',
                  i === 4 || i === 5 || i === 8 ? 'bg-[#38bdf8]' : 'bg-[#1e3fd8]/75',
                ].join(' ')}
              />
            ))}
          </div>
        </div>
        <span className="font-mono text-[6.5px] text-[#9fb2ce]">VOX MAX · 3D</span>
      </div>
    );
  }

  return (
    <div className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-[9px] bg-gradient-to-br from-[#102563] via-[#07112b] to-[#04060d] p-2.5">
      <span className="font-mono text-[7px] uppercase tracking-wider text-[#bae6fd]">
        Galactic Museum
      </span>
      <div className="relative my-auto flex items-center justify-center">
        <div className="size-10 rounded-full border border-dashed border-[#38bdf8]/55" />
        <div className="absolute size-6 rounded-full border border-[#a5d8ff]/40" />
        <div className="absolute size-3 rounded-full bg-gradient-to-br from-[#38bdf8] to-[#1e3fd8] shadow-[0_0_12px_#38bdf8]" />
      </div>
      <span className="font-mono text-[6.5px] text-[#9fb2ce]">NASA 2026 · 3D</span>
    </div>
  );
}

/**
 * 9-Column 3D Concave Museum Wall Hero:
 * - Isolated 3D stage stacking context so the dark dome overlay ALWAYS sits cleanly IN FRONT of every 3D column
 * - Clean compact thumbnails + 3× vertical loop so zero cards ever appear missing or broken
 * - GSAP-powered smooth camera pan/yaw looking left/right like standing inside a 3D museum
 * - Real-time Three.js GLSL liquid water overlay reacting to mouse & clicks right above the wall
 */
export function ConcaveWallHero({ onBrowseClick }: { onBrowseClick: () => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const cameraRigRef = useRef<HTMLDivElement>(null);
  const mobileRigRef = useRef<HTMLDivElement>(null);
  const [hoveredProject, setHoveredProject] = useState<Project | null>(null);
  const [lockedCol, setLockedCol] = useState<number | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const rig = cameraRigRef.current;
    if (!section || !rig) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduce) return undefined;

    const onMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!inside) return;

      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;

      gsap.to(rig, {
        rotateY: nx * -15,
        rotateX: ny * 4.5,
        x: nx * -48,
        y: ny * -18,
        duration: 0.9,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    const onLeave = () => {
      gsap.to(rig, {
        rotateY: 0,
        rotateX: 0,
        x: 0,
        y: 0,
        duration: 1.2,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf(rig);
    };
  }, []);

  // Mobile (< md): Combined 3D Gyroscope tilt + finger drag pan (both work together!)
  useEffect(() => {
    const section = sectionRef.current;
    const mobRig = mobileRigRef.current;
    if (!section || !mobRig) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduce) return undefined;

    const gyro = { x: 0, y: 0 };
    const touch = { x: 0, y: 0, active: false, startX: 0, startY: 0, baseX: 0, baseY: 0 };

    const applyCombined = (duration = 0.42) => {
      const cx = Math.max(-1.35, Math.min(1.35, gyro.x + touch.x));
      const cy = Math.max(-1.1, Math.min(1.1, gyro.y + touch.y));
      gsap.to(mobRig, {
        rotateY: cx * 28,
        rotateX: cy * -10,
        x: cx * -54,
        y: cy * -14,
        duration,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null && e.beta === null) return;
      gyro.x = Math.max(-1, Math.min(1, (e.gamma ?? 0) / 28));
      gyro.y = Math.max(-1, Math.min(1, ((e.beta ?? 45) - 45) / 28));
      applyCombined(0.45);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (!e.touches[0]) return;
      touch.active = true;
      touch.startX = e.touches[0].clientX;
      touch.startY = e.touches[0].clientY;
      touch.baseX = touch.x;
      touch.baseY = touch.y;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!touch.active || !e.touches[0]) return;
      const rect = section.getBoundingClientRect();
      const dx = (e.touches[0].clientX - touch.startX) / Math.max(1, rect.width * 0.45);
      const dy = (e.touches[0].clientY - touch.startY) / Math.max(1, rect.height * 0.6);
      touch.x = Math.max(-1.15, Math.min(1.15, touch.baseX - dx));
      touch.y = Math.max(-0.8, Math.min(0.8, touch.baseY - dy * 0.4));
      applyCombined(0.25);
    };

    const onTouchEnd = () => {
      touch.active = false;
      // Gently ease finger offset halfway back or keep subtle look-around, then settle
      touch.x *= 0.65;
      touch.y = 0;
      applyCombined(0.75);
    };

    // iOS 13+ requires user-gesture permission for DeviceOrientationEvent
    let requestedIosPerm = false;
    const ensureGyroPermission = () => {
      if (requestedIosPerm) return;
      requestedIosPerm = true;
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
      section.addEventListener('touchstart', ensureGyroPermission, { passive: true, once: true });
    }

    section.addEventListener('touchstart', onTouchStart, { passive: true });
    section.addEventListener('touchmove', onTouchMove, { passive: true });
    section.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('deviceorientation', onOrientation);
      section.removeEventListener('touchstart', ensureGyroPermission);
      section.removeEventListener('touchstart', onTouchStart);
      section.removeEventListener('touchmove', onTouchMove);
      section.removeEventListener('touchend', onTouchEnd);
      gsap.killTweensOf(mobRig);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[92svh] md:min-h-[96svh] w-full flex-col items-center justify-end md:justify-center overflow-hidden bg-[#020408] pt-24 pb-12 md:pt-28 md:pb-20 text-white"
    >
      {/* DESKTOP ONLY (md+): ISOLATED 3D STAGE */}
      <div
        className="pointer-events-none hidden md:flex absolute inset-0 z-0 items-center justify-center"
        style={{
          isolation: 'isolate',
          perspective: '980px',
          perspectiveOrigin: '50% 50%',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
        }}
      >
        <div
          ref={cameraRigRef}
          style={{
            transformStyle: 'preserve-3d',
            transform: 'translate3d(0px, 0px, 0px)',
          }}
          className="relative flex h-[126svh] w-full items-center justify-center will-change-transform"
        >
          {COLUMNS.filter((col) => !col.isCenterZone).map((col) => {
            const ordered = [
              ...projects.slice(col.offset),
              ...projects.slice(0, col.offset),
            ];
            // Triple sequence guarantees continuous zero-gap vertical looping on tall screens
            const looped = [...ordered, ...ordered, ...ordered];
            const rad = (col.angleDeg * Math.PI) / 180;
            const posX = Math.sin(rad) * ARC_RADIUS;
            const posZ = ARC_RADIUS - Math.cos(rad) * ARC_RADIUS;
            const isColLocked = lockedCol === col.id;

            return (
              <div
                key={col.id}
                style={{
                  position: 'absolute',
                  width: '192px',
                  transform: `translate3d(${posX.toFixed(1)}px, 0px, ${posZ.toFixed(1)}px) rotateY(${(-col.angleDeg).toFixed(2)}deg)`,
                  transformStyle: 'preserve-3d',
                  overflow: 'visible',
                  zIndex: isColLocked ? 80 : 10,
                }}
                className="pointer-events-auto"
              >
                <div
                  style={{
                    animationName: col.dir === 'up' ? 'wall-scroll-up' : 'wall-scroll-down',
                    animationDuration: `${col.duration}s`,
                    animationTimingFunction: 'linear',
                    animationIterationCount: 'infinite',
                    animationPlayState: isColLocked ? 'paused' : 'running',
                  }}
                  className="flex flex-col gap-3.5 pb-3.5"
                >
                  {looped.map((project, itemIdx) => {
                    const isFocused = isColLocked && hoveredProject?.id === project.id;
                    return (
                      <Link
                        key={`${col.id}-${itemIdx}-${project.id}`}
                        to={`/work/${project.id}`}
                        data-cursor="view"
                        onMouseEnter={() => {
                          setHoveredProject(project);
                          setLockedCol(col.id);
                        }}
                        onMouseLeave={() => {
                          setHoveredProject(null);
                          setLockedCol(null);
                        }}
                        onFocus={() => {
                          setHoveredProject(project);
                          setLockedCol(col.id);
                        }}
                        onBlur={() => {
                          setHoveredProject(null);
                          setLockedCol(null);
                        }}
                        style={
                          isFocused
                            ? {
                                filter: 'grayscale(0) saturate(0.9) brightness(0.95)',
                              }
                            : {
                                filter: 'grayscale(0.55) saturate(0.45) brightness(0.42) contrast(0.95)',
                              }
                        }
                        className={[
                          'relative block shrink-0 rounded-xl border bg-[#070d1d] p-[2px] transition-all duration-300 ease-out will-change-transform',
                          isFocused
                            ? 'z-50 scale-[1.14] border-[#38bdf8]/75 shadow-[0_24px_60px_-8px_rgba(56,189,248,0.35)]'
                            : 'border-white/10 opacity-85 hover:opacity-100',
                        ].join(' ')}
                      >
                        <div className="pointer-events-none">
                          <MuseumCardThumb project={project} />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* DESKTOP ONLY: Strong Pure-Black Dome Covering Behind Headline & Buttons */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-0 z-[12] bg-[radial-gradient(ellipse_54%_74%_at_50%_20%,rgba(2,4,8,1)_0%,rgba(2,4,8,1)_36%,rgba(2,4,8,0.88)_58%,rgba(2,4,8,0.28)_80%,rgba(2,4,8,0)_100%)]"
      />

      {/* Matching Top & Bottom Seamless Black Fades (z-[17]) melting the wall into neighboring bands */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[17] h-40 bg-gradient-to-b from-[#020408] via-[#020408]/95 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[17] h-44 bg-gradient-to-t from-[#000000] via-[#000000]/95 to-transparent"
      />

      {/* MOBILE ONLY (< md): 4-Column 3D Concave Arc — 2 center columns recessed deep, 2 outer columns closer & peeking on edges until you tilt */}
      <div
        className="pointer-events-auto md:hidden absolute inset-0 z-0 overflow-hidden"
        style={{
          isolation: 'isolate',
          perspective: '680px',
          perspectiveOrigin: '50% 42%',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 8%, black 90%, transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 8%, black 90%, transparent 100%)',
        }}
      >
        <div
          ref={mobileRigRef}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative flex h-[126svh] w-full items-center justify-center -mt-[13svh] will-change-transform"
        >
          {[
            // Outer-left: closer to screen, peeking on left edge, swings into view when tilting left
            { angleDeg: -50, x: -178, z: 72, offset: 0, duration: 30, dir: 'down' as const },
            // Center-left: recessed deep at the back of the concave curve
            { angleDeg: -17, x: -72, z: -64, offset: 2, duration: 34, dir: 'up' as const },
            // Center-right: recessed deep at the back of the concave curve
            { angleDeg: 17, x: 72, z: -64, offset: 4, duration: 32, dir: 'down' as const },
            // Outer-right: closer to screen, peeking on right edge, swings into view when tilting right
            { angleDeg: 50, x: 178, z: 72, offset: 1, duration: 29, dir: 'up' as const },
          ].map((col, colIdx) => {
            const ordered = [
              ...projects.slice(col.offset),
              ...projects.slice(0, col.offset),
            ];
            const looped = [...ordered, ...ordered, ...ordered];
            return (
              <div
                key={`mob-arc-${colIdx}`}
                style={{
                  position: 'absolute',
                  width: '136px',
                  transform: `translate3d(${col.x}px, 0px, ${col.z}px) rotateY(${-col.angleDeg}deg)`,
                  transformStyle: 'preserve-3d',
                }}
                className="pointer-events-auto"
              >
                <div
                  style={{
                    animationName: col.dir === 'up' ? 'wall-scroll-up' : 'wall-scroll-down',
                    animationDuration: `${col.duration}s`,
                    animationTimingFunction: 'linear',
                    animationIterationCount: 'infinite',
                  }}
                  className="flex flex-col gap-6 pb-6"
                >
                  {looped.map((project, itemIdx) => (
                    <Link
                      key={`mob-v-${colIdx}-${itemIdx}-${project.id}`}
                      to={`/work/${project.id}`}
                      style={{
                        filter: 'grayscale(0.5) saturate(0.45) brightness(0.48)',
                      }}
                      className="block shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#070d1d] p-[1.5px] shadow-[0_14px_30px_rgba(2,4,8,0.65)]"
                    >
                      <div className="pointer-events-none">
                        <MuseumCardThumb project={project} />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Darker atmospheric overlay matching desktop mood so projects stay subtle behind UI */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(to_bottom,rgba(2,4,8,0.85)_0%,rgba(2,4,8,0.36)_20%,rgba(2,4,8,0.52)_42%,rgba(2,4,8,0.95)_60%,rgba(0,0,0,1)_75%,rgba(0,0,0,1)_100%)]"
        />
      </div>

      {/* Hero Copy (z-20): Compact bottom-anchored layout on mobile so gallery stays prominent; centered on desktop */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none relative z-20 mx-auto mt-auto md:mt-0 flex w-[min(760px,91%)] flex-col items-start text-left md:items-center md:text-center"
      >
        <div className="mb-2.5 md:mb-6 flex h-6 md:h-8 items-center justify-start md:justify-center">
          {hoveredProject ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#38bdf8]/45 bg-[#070d1f]/90 px-3.5 py-1 text-xs text-white backdrop-blur-md shadow-lg">
              <span className="font-mono text-[#38bdf8]">{hoveredProject.number}</span>
              <span className="font-medium">{hoveredProject.name}</span>
              <span className="text-[#8fa0bd]">·</span>
              <span className="text-[#a5d8ff]">Locked</span>
              <ArrowUpRight className="size-3.5 text-[#38bdf8]" />
            </div>
          ) : (
            <div className="flex items-center gap-2 font-mono text-[11px] md:text-xs text-[#9fb2ce]">
              <Link to="/" className="pointer-events-auto transition-colors hover:text-[#38bdf8]">
                Home
              </Link>
              <span>/</span>
              <span className="text-[#38bdf8]">Work</span>
            </div>
          )}
        </div>

        <h1 className="font-display text-[1.8rem] sm:text-[2.3rem] md:text-[clamp(2.85rem,5.4vw,4.45rem)] font-semibold leading-[1.08] tracking-[-0.036em] text-white">
          Selected Work for
          <br />
          Humans &amp; Scale<span className="text-[#38bdf8]">.</span>
        </h1>

        <p className="mt-2.5 md:mt-5 max-w-[330px] md:max-w-[500px] text-[13px] md:text-[0.95rem] leading-snug md:leading-relaxed text-[#a8b3c4] md:text-[#cfdcef]">
          <span className="font-medium text-white">SaaS platforms</span>, real-map{' '}
          <span className="font-medium text-white">3D WebGL</span> halls and{' '}
          <span className="font-medium text-white">AI space apps</span> engineered from database
          to animation.
        </p>

        <div className="pointer-events-auto mt-5 md:mt-7 grid w-full grid-cols-2 gap-2.5 md:flex md:w-auto md:flex-row md:items-center md:justify-center md:gap-3">
          <Link
            to="/#contact"
            className="inline-flex items-center justify-center rounded-xl md:rounded-lg bg-[#f6f8ff] px-4 py-2.5 text-xs md:text-sm md:px-5 font-semibold text-[#050811] transition-transform duration-200 hover:scale-[1.03] shadow-[0_10px_28px_-8px_rgba(56,189,248,0.45)]"
          >
            Start a project
          </Link>

          <button
            type="button"
            onClick={onBrowseClick}
            className="inline-flex items-center justify-center rounded-xl md:rounded-lg border border-white/14 bg-[#11141a]/90 md:bg-[#0b1122]/85 px-4 py-2.5 text-xs md:text-sm md:px-5 font-medium text-[#f6f8ff] backdrop-blur-md transition-colors hover:border-[#38bdf8] hover:bg-[#131d36] cursor-pointer"
          >
            Browse gallery
          </button>
        </div>

        <p className="mt-4 md:mt-5 font-mono text-[11px] md:text-xs text-[#9fb2ce]/85">
          Engineered with <span className="font-semibold text-white">06+</span> flagship systems
          <span className="md:hidden text-[#38bdf8]/80"> · Drag or tilt to explore</span>
        </p>
      </motion.div>
    </section>
  );
}
