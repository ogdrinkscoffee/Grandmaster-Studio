import React, { useCallback, useRef } from 'react';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** Maximum rotation in degrees on each axis. */
  maxTilt?: number;
  /** Disable for reduced motion / battery saver. */
  disabled?: boolean;
}

/**
 * Wraps content in a cursor/touch-tracked 3D parallax plane with a soft
 * specular sheen. The inner element keeps its own layout and interactions;
 * this wrapper only paints depth.
 */
export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  style,
  maxTilt = 7,
  disabled = false
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);

  const handleMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (disabled) return;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        el.style.setProperty('--tilt-x', `${((0.5 - py) * 2 * maxTilt).toFixed(2)}deg`);
        el.style.setProperty('--tilt-y', `${((px - 0.5) * 2 * maxTilt).toFixed(2)}deg`);
        el.style.setProperty('--sheen-x', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--sheen-y', `${(py * 100).toFixed(1)}%`);
        el.style.setProperty('--tilt-sheen', '0.85');
      });
    },
    [disabled, maxTilt]
  );

  const reset = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
    el.style.setProperty('--tilt-sheen', '0');
  }, []);

  return (
    <div
      ref={ref}
      className={`gm-tilt ${className}`}
      style={style}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onPointerUp={reset}
    >
      {children}
      <span aria-hidden="true" className="gm-tilt-sheen" />
    </div>
  );
};
