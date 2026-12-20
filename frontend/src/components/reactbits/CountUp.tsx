import React, { useEffect, useRef, useState } from 'react';

interface CountUpProps {
  to: number;
  durationMs?: number;
  formatter?: (val: number) => string;
  className?: string;
}

export const CountUp: React.FC<CountUpProps> = ({
  to,
  durationMs = 550,
  formatter = (v) => Math.round(v).toLocaleString(),
  className = '',
}) => {
  const [display, setDisplay] = useState(to);
  const prevRef = useRef(to);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const from = prevRef.current;
    if (prefersReduced || from === to) {
      setDisplay(to);
      prevRef.current = to;
      return;
    }

    let raf = 0;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = from + (to - from) * eased;
      setDisplay(current);
      if (progress < 1) {
        raf = requestAnimationFrame(step);
      } else {
        prevRef.current = to;
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, durationMs]);

  return <span className={className}>{formatter(display)}</span>;
};
