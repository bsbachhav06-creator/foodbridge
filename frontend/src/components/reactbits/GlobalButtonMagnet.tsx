import React, { useEffect } from 'react';

const SPRING = { stiffness: 170, damping: 16, mass: 1 };
const PADDING = 48;
const STRENGTH = 4.2;
const MAX_OFFSET = 9;
const TILT = 4;
const SCALE = 1.02;

const smoothstep = (edge0: number, edge1: number, value: number): number => {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

interface ButtonState {
  el: HTMLElement;
  current: { x: number; y: number; tiltX: number; tiltY: number; scale: number };
  velocity: { x: number; y: number; tiltX: number; tiltY: number; scale: number };
  raf: number;
  last: number;
}

export const GlobalButtonMagnet: React.FC = () => {
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduce) return;

    const states = new Map<HTMLElement, ButtonState>();
    let pointer: { x: number; y: number } | null = null;
    let activeEl: HTMLElement | null = null;

    const getState = (el: HTMLElement): ButtonState => {
      let s = states.get(el);
      if (!s) {
        s = {
          el,
          current: { x: 0, y: 0, tiltX: 0, tiltY: 0, scale: 1 },
          velocity: { x: 0, y: 0, tiltX: 0, tiltY: 0, scale: 0 },
          raf: 0,
          last: 0,
        };
        states.set(el, s);
      }
      return s;
    };

    const wake = (el: HTMLElement) => {
      const state = getState(el);
      if (state.raf) return;

      const frame = (now: number) => {
        state.raf = 0;
        if (!document.body.contains(el)) {
          states.delete(el);
          return;
        }

        const dt = state.last ? Math.min((now - state.last) / 1000, 1 / 30) : 1 / 60;
        state.last = now;

        const target = { x: 0, y: 0, tiltX: 0, tiltY: 0, scale: 1 };
        const isDisabled = (el as HTMLButtonElement).disabled;

        if (pointer && activeEl === el && !isDisabled) {
          const rect = el.getBoundingClientRect();
          const dx = pointer.x - (rect.left + rect.width / 2);
          const dy = pointer.y - (rect.top + rect.height / 2);
          const outside = Math.hypot(
            Math.max(0, Math.abs(dx) - rect.width / 2),
            Math.max(0, Math.abs(dy) - rect.height / 2)
          );
          if (outside <= PADDING) {
            const pull = 1 - smoothstep(PADDING * 0.4, PADDING, outside);
            let x = (dx / STRENGTH) * pull;
            let y = (dy / STRENGTH) * pull;
            const len = Math.hypot(x, y);
            if (len > MAX_OFFSET) {
              x *= MAX_OFFSET / len;
              y *= MAX_OFFSET / len;
            }
            const nx = Math.max(-1, Math.min(1, dx / Math.max(rect.width / 2, 1)));
            const ny = Math.max(-1, Math.min(1, dy / Math.max(rect.height / 2, 1)));
            target.x = x;
            target.y = y;
            target.tiltX = -ny * TILT * pull;
            target.tiltY = nx * TILT * pull;
            target.scale = 1 + (SCALE - 1) * pull;
          }
        }

        const steps = Math.ceil(dt / (1 / 120));
        const subDt = dt / steps;
        let resting = true;
        for (let i = 0; i < steps; i++) {
          resting = true;
          (Object.keys(state.current) as (keyof typeof state.current)[]).forEach((key) => {
            const force =
              SPRING.stiffness * (target[key] - state.current[key]) - SPRING.damping * state.velocity[key];
            state.velocity[key] += (force / SPRING.mass) * subDt;
            state.current[key] += state.velocity[key] * subDt;
            const eps = key === 'scale' ? 0.001 : 0.05;
            if (Math.abs(target[key] - state.current[key]) > eps || Math.abs(state.velocity[key]) > eps) {
              resting = false;
            }
          });
        }

        if (resting) {
          (Object.keys(state.current) as (keyof typeof state.current)[]).forEach((key) => {
            state.current[key] = target[key];
            state.velocity[key] = 0;
          });
          if (target.x === 0 && target.y === 0 && target.scale === 1) {
            el.style.transform = '';
            state.last = 0;
            return;
          }
        }

        const { x, y, tiltX, tiltY, scale } = state.current;
        const turned = Math.abs(tiltX) > 0.01 || Math.abs(tiltY) > 0.01;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)${
          turned ? ` perspective(800px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)` : ''
        }${Math.abs(scale - 1) > 0.0005 ? ` scale(${scale.toFixed(4)})` : ''}`;

        if (!resting) {
          state.raf = requestAnimationFrame(frame);
        } else {
          state.last = 0;
        }
      };

      state.raf = requestAnimationFrame(frame);
    };

    const findNearestButton = (pt: { x: number; y: number }): HTMLElement | null => {
      const candidates = document.querySelectorAll<HTMLElement>('button, a[class*="rounded-xl"][class*="bg-"]');
      let winner: HTMLElement | null = null;
      let nearest = Infinity;
      let closest = Infinity;

      candidates.forEach((el) => {
        if (el.closest('[data-magnet-wrapper]') || el.closest('.leaflet-container')) return;
        if ((el as HTMLButtonElement).disabled) return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const dx = pt.x - (rect.left + rect.width / 2);
        const dy = pt.y - (rect.top + rect.height / 2);
        const outside = Math.hypot(
          Math.max(0, Math.abs(dx) - rect.width / 2),
          Math.max(0, Math.abs(dy) - rect.height / 2)
        );
        if (outside > PADDING) return;

        const center = Math.hypot(dx, dy);
        if (outside < nearest || (outside === nearest && center < closest)) {
          winner = el;
          nearest = outside;
          closest = center;
        }
      });

      return winner;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointer = { x: e.clientX, y: e.clientY };
      const prev = activeEl;
      activeEl = findNearestButton(pointer);
      if (prev && prev !== activeEl) wake(prev);
      if (activeEl) wake(activeEl);
    };

    const onLeave = () => {
      pointer = null;
      const prev = activeEl;
      activeEl = null;
      if (prev) wake(prev);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
      states.forEach((s) => {
        cancelAnimationFrame(s.raf);
        s.el.style.transform = '';
      });
      states.clear();
    };
  }, []);

  return null;
};
