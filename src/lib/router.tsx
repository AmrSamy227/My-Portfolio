'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AnimatedLetterA } from '../components/ui/AnimatedLetterA';

const CURVE_EASE = [0.76, 0, 0.24, 1] as const;

interface RouterContextValue {
  path: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextValue>({
  path: '/',
  navigate: () => {},
});

function normalizePath(raw: string): string {
  const withoutHash = raw.split('#')[0] || '/';
  const cleaned = withoutHash.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return normalizePath(window.location.pathname);
  });
  const [transitioning, setTransitioning] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    const onPopState = () => {
      const next = normalizePath(window.location.pathname);
      setPath(next);
      if (window.location.hash) {
        const id = window.location.hash.slice(1);
        window.setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      clearTimers();
    };
  }, []);

  const navigate = useCallback((to: string) => {
    if (typeof window === 'undefined') return;

    if (/^(https?:|mailto:|tel:)/.test(to)) {
      window.open(to, '_blank', 'noopener,noreferrer');
      return;
    }

    const [rawPath, hash] = to.split('#');
    const targetPath = normalizePath(rawPath || '/');
    const currentPath = normalizePath(window.location.pathname);

    if (targetPath === currentPath && hash) {
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        window.history.replaceState(null, '', `${targetPath === '/' ? '' : targetPath}#${hash}`);
      }
      return;
    }

    if (targetPath === currentPath && !hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduce) {
      window.history.pushState(null, '', to);
      setPath(targetPath);
      if (hash) {
        window.setTimeout(() => document.getElementById(hash)?.scrollIntoView(), 40);
      } else {
        window.scrollTo(0, 0);
      }
      return;
    }

    // Two-layer curved Mint curtain wipe (mint2.mp4 00:24–00:25 & 00:41–00:43)
    clearTimers();
    setTransitioning(true);

    const swapTimer = window.setTimeout(() => {
      window.history.pushState(null, '', to);
      setPath(targetPath);
      if (hash) {
        window.scrollTo(0, 0);
        const scrollTimer = window.setTimeout(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
        }, 140);
        timersRef.current.push(scrollTimer);
      } else {
        window.scrollTo(0, 0);
      }
    }, 440);

    const doneTimer = window.setTimeout(() => {
      setTransitioning(false);
    }, 760);

    timersRef.current.push(swapTimer, doneTimer);
  }, []);

  return (
    <RouterContext.Provider value={{ path, navigate }}>
      {children}

      {/* Mint Two-Layer Curved Curtain Transition in Amr's Blue Palette */}
      <AnimatePresence>
        {transitioning && (
          <div
            key="route-curtain-wrap"
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[260] overflow-hidden"
          >
            {/* Leading / Trailing Electric Sky-to-Royal-Blue Curved Sheet */}
            <motion.div
              initial={{ y: '115%' }}
              animate={{
                y: '0%',
                transition: { duration: 0.42, ease: CURVE_EASE },
              }}
              exit={{
                y: '-115%',
                transition: { duration: 0.56, delay: 0.08, ease: CURVE_EASE },
              }}
              className="absolute inset-0 bg-gradient-to-b from-[#38bdf8] via-[#2563eb] to-[#1e3fd8]"
            >
              {/* Top curved leading edge */}
              <svg
                viewBox="0 0 1440 120"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute left-0 right-0 -top-[118px] h-[120px] w-full text-[#38bdf8]"
              >
                <path d="M0,120 Q720,0 1440,120 L1440,120 L0,120 Z" fill="currentColor" />
              </svg>
              {/* Bottom curved trailing edge */}
              <svg
                viewBox="0 0 1440 120"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute left-0 right-0 -bottom-[118px] h-[120px] w-full text-[#1e3fd8]"
              >
                <path d="M0,0 Q720,120 1440,0 L1440,0 L0,0 Z" fill="currentColor" />
              </svg>
            </motion.div>

            {/* Primary Deep Obsidian Curtain Sheet + Centered AMR✦ Wordmark */}
            <motion.div
              initial={{ y: '115%' }}
              animate={{
                y: '0%',
                transition: { duration: 0.42, delay: 0.07, ease: CURVE_EASE },
              }}
              exit={{
                y: '-115%',
                transition: { duration: 0.5, ease: CURVE_EASE },
              }}
              className="absolute inset-0 flex items-center justify-center bg-[#04070f]"
            >
              {/* Top curved edge */}
              <svg
                viewBox="0 0 1440 110"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute left-0 right-0 -top-[108px] h-[110px] w-full text-[#04070f]"
              >
                <path d="M0,110 Q720,0 1440,110 L1440,110 L0,110 Z" fill="currentColor" />
              </svg>

              <motion.div
                initial={{ opacity: 0, scale: 0.86 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  transition: { delay: 0.2, duration: 0.26, ease: [0.22, 1, 0.36, 1] },
                }}
                exit={{ opacity: 0, scale: 1.06, y: -14, transition: { duration: 0.2 } }}
                className="relative flex items-center justify-center"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute size-48 rounded-full bg-[#38bdf8]/16 blur-[60px]"
                />
                <AnimatedLetterA variant="transition" className="relative size-24 sm:size-28" />
              </motion.div>

              {/* Bottom curved edge */}
              <svg
                viewBox="0 0 1440 110"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute left-0 right-0 -bottom-[108px] h-[110px] w-full text-[#04070f]"
              >
                <path d="M0,0 Q720,110 1440,0 L1440,0 L0,0 Z" fill="currentColor" />
              </svg>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </RouterContext.Provider>
  );
}

export function useRouter() {
  return useContext(RouterContext);
}

interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
}

export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === '_blank'
    ) {
      return;
    }
    e.preventDefault();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
