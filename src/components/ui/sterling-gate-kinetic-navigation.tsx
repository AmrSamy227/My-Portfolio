'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ArrowRight } from 'lucide-react';
import { Link } from '../../lib/router';
import { person } from '../../data/site';
import ColorBends from '../ColorBends';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(CustomEase);
}

export interface KineticNavLink {
  id: string;
  label: string;
  href: string;
}

interface SterlingGateKineticMenuProps {
  isOpen: boolean;
  onClose: () => void;
  links: KineticNavLink[];
  activePath: string;
}

/**
 * Sterling Gate Kinetic Navigation adapted for Amr Sami's mobile/tablet menu.
 * Powered by GSAP + CustomEase with staggered 3-layer sliding backdrops,
 * skewed link reveals, and ambient blue/sky SVG shapes on hover/touch.
 */
export function SterlingGateKineticMenu({
  isOpen,
  onClose,
  links,
  activePath,
}: SterlingGateKineticMenuProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const firstRenderRef = useRef(true);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [shaderActive, setShaderActive] = useState(isOpen);

  // Register CustomEase + ambient shape hover interactions
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return undefined;

    try {
      if (!gsap.parseEase('main')) {
        CustomEase.create('main', '0.65, 0.01, 0.05, 0.99');
      }
      gsap.defaults({ ease: 'main', duration: 0.7 });
    } catch {
      gsap.defaults({ ease: 'power2.out', duration: 0.7 });
    }

    const menuItems = root.querySelectorAll<HTMLLIElement>('.sg-menu-item[data-shape]');
    const shapesContainer = root.querySelector('.sg-ambient-shapes');
    const cleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      menuItems.forEach((item) => {
        const shapeIndex = item.getAttribute('data-shape');
        const shape = shapesContainer?.querySelector(`.sg-shape-${shapeIndex}`);
        if (!shape) return;
        const shapeEls = shape.querySelectorAll('.sg-shape-el');

        const onEnter = () => {
          shapesContainer?.querySelectorAll('.sg-bg-shape').forEach((s) => s.classList.remove('active'));
          shape.classList.add('active');
          gsap.fromTo(
            shapeEls,
            { scale: 0.55, opacity: 0, rotation: -10 },
            {
              scale: 1,
              opacity: 1,
              rotation: 0,
              duration: 0.6,
              stagger: 0.08,
              ease: 'back.out(1.7)',
              overwrite: 'auto',
            },
          );
        };

        const onLeave = () => {
          gsap.to(shapeEls, {
            scale: 0.8,
            opacity: 0,
            duration: 0.3,
            ease: 'power2.in',
            onComplete: () => shape.classList.remove('active'),
            overwrite: 'auto',
          });
        };

        item.addEventListener('mouseenter', onEnter);
        item.addEventListener('mouseleave', onLeave);
        item.addEventListener('focusin', onEnter);
        item.addEventListener('focusout', onLeave);
        cleanups.push(() => {
          item.removeEventListener('mouseenter', onEnter);
          item.removeEventListener('mouseleave', onLeave);
          item.removeEventListener('focusin', onEnter);
          item.removeEventListener('focusout', onLeave);
        });
      });
    }, root);

    return () => {
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, []);

  // GSAP Open / Close Timeline
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return undefined;

    const navWrap = root.querySelector<HTMLDivElement>('.sg-nav-wrapper');
    const menu = root.querySelector<HTMLElement>('.sg-menu-content');
    const overlay = root.querySelector<HTMLDivElement>('.sg-overlay');
    const bgPanels = Array.from(root.querySelectorAll<HTMLDivElement>('.sg-backdrop-layer'));
    const menuLinks = root.querySelectorAll<HTMLElement>('.sg-nav-link');
    const fadeTargets = root.querySelectorAll<HTMLElement>('[data-sg-fade]');
    const defaultShape = root.querySelector('.sg-shape-1');

    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      if (!isOpen && navWrap) {
        gsap.set(navWrap, { display: 'none' });
        return undefined;
      }
    }

    const prevOverflow = document.body.style.overflow;
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setShaderActive(true);
    }

    tlRef.current?.kill();
    const tl = gsap.timeline();
    tlRef.current = tl;

    if (isOpen) {
      navWrap?.setAttribute('data-nav', 'open');
      tl.set(navWrap, { display: 'block' })
        .set(menu, { xPercent: 0 }, '<')
        .fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45 }, '<')
        .fromTo(
          bgPanels,
          { xPercent: 101 },
          { xPercent: 0, stagger: 0.1, duration: 0.56 },
          '<',
        )
        .fromTo(
          menuLinks,
          { yPercent: 140, rotate: 8, opacity: 0 },
          { yPercent: 0, rotate: 0, opacity: 1, stagger: 0.055, duration: 0.62 },
          '<+=0.26',
        );

      if (fadeTargets.length) {
        tl.fromTo(
          fadeTargets,
          { autoAlpha: 0, yPercent: 40 },
          { autoAlpha: 1, yPercent: 0, stagger: 0.05, duration: 0.48 },
          '<+=0.15',
        );
      }

      // Gently bring in first ambient shape on mobile so it feels alive without needing mouse hover
      if (defaultShape) {
        defaultShape.classList.add('active');
        tl.fromTo(
          defaultShape.querySelectorAll('.sg-shape-el'),
          { scale: 0.6, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'back.out(1.4)' },
          '<',
        );
      }
    } else {
      navWrap?.setAttribute('data-nav', 'closed');

      if (defaultShape) {
        tl.to(
          defaultShape.querySelectorAll('.sg-shape-el'),
          {
            scale: 0.7,
            opacity: 0,
            duration: 0.28,
            stagger: 0.04,
            ease: 'power2.in',
            onComplete: () => defaultShape.classList.remove('active'),
          },
          0,
        );
      }

      if (fadeTargets.length) {
        tl.to(
          fadeTargets,
          { autoAlpha: 0, yPercent: 40, stagger: -0.04, duration: 0.28, ease: 'power2.in' },
          0,
        );
      }

      tl.to(
        menuLinks,
        {
          yPercent: 140,
          rotate: 8,
          opacity: 0,
          stagger: -0.045,
          duration: 0.38,
          ease: 'power2.in',
        },
        0.04,
      )
        .to(
          [...bgPanels].reverse(),
          {
            xPercent: 101,
            stagger: 0.09,
            duration: 0.48,
            ease: 'main',
          },
          0.14,
        )
        .to(overlay, { autoAlpha: 0, duration: 0.42, ease: 'power2.out' }, 0.22)
        .set(navWrap, { display: 'none' })
        .call(() => setShaderActive(false));
    }

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="lg:hidden">
      <div
        data-nav={isOpen ? 'open' : 'closed'}
        className="sg-nav-wrapper fixed inset-0 z-[105] hidden"
        aria-hidden={!isOpen}
      >
        {/* Dim Backdrop Overlay */}
        <div
          className="sg-overlay fixed inset-0 bg-[#02040a]/72 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Sliding Kinetic Drawer */}
        <nav
          aria-label="Mobile navigation"
          className="sg-menu-content fixed inset-y-0 right-0 flex w-full max-w-[430px] flex-col justify-between overflow-hidden"
        >
          {/* 3 Staggered Sliding Backdrop Layers in Amr's Blue Palette */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="sg-backdrop-layer absolute inset-0 bg-[#1e3fd8]" />
            <div className="sg-backdrop-layer absolute inset-0 bg-gradient-to-b from-[#38bdf8] via-[#2563eb] to-[#0b1f66]" />
            <div className="sg-backdrop-layer absolute inset-0 bg-[#050811]">
              {/* Same ColorBends shader background from "Six disciplines. One engineer." section */}
              {shaderActive && (
                <div className="pointer-events-none absolute inset-0 opacity-65">
                  <ColorBends
                    colors={['#1e3fd8', '#f6f8ff', '#a5d8ff', '#38bdf8']}
                    rotation={90}
                    speed={0.18}
                    scale={1.1}
                    frequency={1}
                    warpStrength={1}
                    mouseInfluence={0.8}
                    noise={0.12}
                    parallax={0.4}
                    iterations={1}
                    intensity={1.35}
                    bandWidth={6}
                    transparent
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-[#050811]/35 via-[#050811]/55 to-[#050811]/90" />
                </div>
              )}
            </div>

            {/* Ambient Blue/Sky Geometric SVG Shapes */}
            <div className="sg-ambient-shapes pointer-events-none absolute inset-0">
              {/* Shape 1: Floating blue circles */}
              <svg className="sg-bg-shape sg-shape-1" viewBox="0 0 400 400" fill="none">
                <circle className="sg-shape-el" cx="90" cy="120" r="46" fill="rgba(56,189,248,0.16)" />
                <circle className="sg-shape-el" cx="310" cy="90" r="68" fill="rgba(30,63,216,0.2)" />
                <circle className="sg-shape-el" cx="220" cy="300" r="88" fill="rgba(165,216,255,0.1)" />
                <circle className="sg-shape-el" cx="340" cy="290" r="32" fill="rgba(56,189,248,0.18)" />
              </svg>

              {/* Shape 2: Ocean waves */}
              <svg className="sg-bg-shape sg-shape-2" viewBox="0 0 400 400" fill="none">
                <path
                  className="sg-shape-el"
                  d="M0 190 Q100 90, 200 190 T 400 190"
                  stroke="rgba(56,189,248,0.2)"
                  strokeWidth="52"
                  fill="none"
                />
                <path
                  className="sg-shape-el"
                  d="M0 285 Q100 185, 200 285 T 400 285"
                  stroke="rgba(30,63,216,0.22)"
                  strokeWidth="36"
                  fill="none"
                />
              </svg>

              {/* Shape 3: Dot matrix grid */}
              <svg className="sg-bg-shape sg-shape-3" viewBox="0 0 400 400" fill="none">
                {[60, 150, 240, 330].map((cx) =>
                  [70, 160, 250, 340].map((cy) => (
                    <circle
                      key={`${cx}-${cy}`}
                      className="sg-shape-el"
                      cx={cx}
                      cy={cy}
                      r={(cx + cy) % 20 === 0 ? 11 : 7}
                      fill={cx > 200 ? 'rgba(56,189,248,0.26)' : 'rgba(165,216,255,0.2)'}
                    />
                  )),
                )}
              </svg>

              {/* Shape 4: Organic blobs */}
              <svg className="sg-bg-shape sg-shape-4" viewBox="0 0 400 400" fill="none">
                <path
                  className="sg-shape-el"
                  d="M90 110 Q150 40, 220 110 Q270 160, 210 220 Q150 270, 90 210 Q40 160, 90 110"
                  fill="rgba(56,189,248,0.14)"
                />
                <path
                  className="sg-shape-el"
                  d="M230 210 Q290 150, 355 210 Q400 260, 340 320 Q285 370, 230 310 Q190 260, 230 210"
                  fill="rgba(30,63,216,0.18)"
                />
              </svg>

              {/* Shape 5: Diagonal rays */}
              <svg className="sg-bg-shape sg-shape-5" viewBox="0 0 400 400" fill="none">
                <line className="sg-shape-el" x1="0" y1="110" x2="310" y2="400" stroke="rgba(56,189,248,0.16)" strokeWidth="28" />
                <line className="sg-shape-el" x1="100" y1="0" x2="400" y2="300" stroke="rgba(30,63,216,0.2)" strokeWidth="24" />
                <line className="sg-shape-el" x1="210" y1="0" x2="400" y2="190" stroke="rgba(165,216,255,0.14)" strokeWidth="18" />
              </svg>
            </div>
          </div>

          {/* Menu Content Wrapper */}
          <div className="relative z-10 flex h-full flex-col justify-between px-7 pt-28 pb-9">
            <ul className="flex flex-col gap-1">
              {links.map((link, idx) => {
                const isActive =
                  (link.href === '/about' && activePath === '/about') ||
                  (link.href === '/services' && activePath.startsWith('/services')) ||
                  (link.href === '/work' && activePath.startsWith('/work'));
                const shapeNum = (idx % 5) + 1;

                return (
                  <li
                    key={link.id}
                    data-shape={shapeNum}
                    className="sg-menu-item overflow-hidden"
                  >
                    <Link
                      to={link.href}
                      onClick={onClose}
                      className="sg-nav-link group relative flex items-center justify-between rounded-2xl px-3 py-3.5 transition-colors hover:bg-white/[0.04]"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="font-mono text-xs text-[#38bdf8]">
                          0{idx + 1}
                        </span>
                        <span
                          className={[
                            'font-display text-[2.15rem] sm:text-4xl font-medium tracking-[-0.03em] leading-none transition-colors',
                            isActive
                              ? 'text-[#38bdf8]'
                              : 'text-[#f6f8ff] group-hover:text-[#7dd3fc]',
                          ].join(' ')}
                        >
                          {link.label}
                        </span>
                      </span>
                      <ArrowRight className="size-5 text-[#38bdf8]/70 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#38bdf8]" />
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Footer CTA & Meta */}
            <div data-sg-fade className="flex flex-col gap-4 border-t border-white/10 pt-6">
              <div className="flex items-center justify-between font-mono text-xs text-[#8fa0bd]">
                <span>{person.email}</span>
                <span className="text-[#38bdf8]">Cairo, EG</span>
              </div>

              <Link
                to="/#contact"
                onClick={onClose}
                className="group flex items-center justify-between rounded-full bg-[#f6f8ff] py-1.5 pl-6 pr-1.5 text-sm font-semibold text-[#050811] shadow-[0_14px_34px_-10px_rgba(56,189,248,0.5)]"
              >
                <span>Let&apos;s collaborate</span>
                <span className="flex size-9 items-center justify-center rounded-full bg-[#38bdf8] text-[#050811] transition-transform duration-200 group-hover:translate-x-0.5">
                  <ArrowRight className="size-4" />
                </span>
              </Link>
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
}
