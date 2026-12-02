import React, { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** Maximum rotation in degrees on each axis. */
  maxTilt?: number;
  /** Disable for reduced motion / battery saver. */
  disabled?: boolean;
  /** Opt into the staggered load entrance (adds data-gm-enter). */
  enter?: boolean;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Cursor-tracked 3D plane (`perspective` comes from the `.gm-perspective`
 * stage on the parent grid) with a specular sheen that follows the pointer and
 * an optional `[data-gm-parallax]` layer that floats above the surface.
 *
 * GSAP quickTo writes `transform` only — no layout, no paint, 60fps locked.
 */
export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  style,
  maxTilt = 7,
  disabled = false,
  enter = false
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLSpanElement>(null);

  const quick = useRef<{
    rotationX: (value: number) => void;
    rotationY: (value: number) => void;
    sheenX: (value: number) => void;
    sheenY: (value: number) => void;
    sheenOpacity: (value: number) => void;
    parallaxX?: (value: number) => void;
    parallaxY?: (value: number) => void;
  } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) {
      quick.current = null;
      return;
    }

    const sheenEl = sheenRef.current;
    const parallaxEl = el.querySelector<HTMLElement>('[data-gm-parallax]');

    const rotationX = gsap.quickTo(el, 'rotationX', { duration: 0.55, ease: 'power3.out' });
    const rotationY = gsap.quickTo(el, 'rotationY', { duration: 0.55, ease: 'power3.out' });
    const sheenX = sheenEl ? gsap.quickTo(sheenEl, 'x', { duration: 0.4, ease: 'power2.out' }) : () => {};
    const sheenY = sheenEl ? gsap.quickTo(sheenEl, 'y', { duration: 0.4, ease: 'power2.out' }) : () => {};
    const sheenOpacity = sheenEl ? gsap.quickTo(sheenEl, 'opacity', { duration: 0.35, ease: 'power2.out' }) : () => {};

    let parallaxX: ((value: number) => void) | undefined;
    let parallaxY: ((value: number) => void) | undefined;
    if (parallaxEl) {
      // Float the glass overlay above the board surface.
      gsap.set(parallaxEl, { z: 35, transformPerspective: 1100 });
      parallaxX = gsap.quickTo(parallaxEl, 'x', { duration: 0.6, ease: 'power3.out' });
      parallaxY = gsap.quickTo(parallaxEl, 'y', { duration: 0.6, ease: 'power3.out' });
    }

    quick.current = { rotationX, rotationY, sheenX, sheenY, sheenOpacity, parallaxX, parallaxY };

    return () => {
      gsap.killTweensOf(el);
      if (sheenEl) gsap.killTweensOf(sheenEl);
      if (parallaxEl) gsap.killTweensOf(parallaxEl);
      quick.current = null;
    };
  }, [disabled]);

  const handlePointerEnter = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    // Never let the intro tween hold the plane hostage on first hover.
    if (gsap.isTweening(el)) {
      gsap.killTweensOf(el);
      el.style.opacity = '1';
      el.style.removeProperty('transform');
    }
  }, []);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const el = ref.current;
      const q = quick.current;
      if (!el || !q) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const px = clamp01((event.clientX - rect.left) / rect.width);
      const py = clamp01((event.clientY - rect.top) / rect.height);

      q.rotationX((0.5 - py) * 2 * maxTilt);
      q.rotationY((px - 0.5) * 2 * maxTilt);
      q.sheenX((px - 0.5) * rect.width * 0.8);
      q.sheenY((py - 0.5) * rect.height * 0.8);
      q.sheenOpacity(0.9);
      if (q.parallaxX && q.parallaxY) {
        q.parallaxX((px - 0.5) * 24);
        q.parallaxY((py - 0.5) * 18);
      }
    },
    [maxTilt]
  );

  const reset = useCallback(() => {
    const q = quick.current;
    if (!q) return;
    q.rotationX(0);
    q.rotationY(0);
    q.sheenOpacity(0);
    if (q.parallaxX && q.parallaxY) {
      q.parallaxX(0);
      q.parallaxY(0);
    }
  }, []);

  return (
    <div
      ref={ref}
      className={`gm-tilt ${className}`.trim()}
      style={style}
      data-gm-enter={enter ? '' : undefined}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      {children}
      <span ref={sheenRef} aria-hidden="true" className="gm-tilt-sheen" />
    </div>
  );
};
