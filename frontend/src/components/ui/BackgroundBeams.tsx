import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Aceternity UI-inspired ambient Spotlight & BackgroundBeams tailored to FoodBridge's sustainability palette.
 */
export const Spotlight: React.FC<{ className?: string; fill?: string }> = ({
  className = '',
  fill = 'rgba(36, 91, 56, 0.14)',
}) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[90vw] max-w-5xl h-[460px] rounded-full blur-3xl ${className}`}
    style={{
      background: `radial-gradient(ellipse at center, ${fill} 0%, rgba(240, 90, 10, 0.06) 48%, transparent 72%)`,
    }}
  />
);

export const BackgroundBeams: React.FC<{ className?: string }> = ({ className = '' }) => {
  const prefersReduced = useReducedMotion();

  const paths = [
    'M-50 40 C 200 120, 420 20, 740 160 T 1350 90',
    'M-80 180 C 240 80, 520 240, 860 110 T 1400 220',
    'M-20 310 C 310 210, 620 320, 950 190 T 1420 310',
  ];

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <svg
        className="w-full h-full opacity-45 dark:opacity-35"
        viewBox="0 0 1280 420"
        fill="none"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="fb-beam-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#245B38" stopOpacity="0" />
            <stop offset="45%" stopColor="#245B38" stopOpacity="0.4" />
            <stop offset="75%" stopColor="#F05A0A" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#F05A0A" stopOpacity="0" />
          </linearGradient>
        </defs>
        {paths.map((d, i) =>
          prefersReduced ? (
            <path key={i} d={d} stroke="url(#fb-beam-grad)" strokeWidth="1.25" />
          ) : (
            <motion.path
              key={i}
              d={d}
              stroke="url(#fb-beam-grad)"
              strokeWidth="1.35"
              initial={{ pathLength: 0.25, pathOffset: 0 }}
              animate={{ pathOffset: [0, 1] }}
              transition={{
                duration: 12 + i * 3,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          )
        )}
      </svg>
    </div>
  );
};
