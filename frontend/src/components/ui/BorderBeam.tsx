import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface BorderBeamProps {
  className?: string;
  duration?: number;
  colorFrom?: string;
  colorTo?: string;
}

/**
 * Magic UI-style BorderBeam: subtle animated light perimeter that respects reduced motion.
 */
export const BorderBeam: React.FC<BorderBeamProps> = ({
  className = '',
  duration = 8,
  colorFrom = '#245B38',
  colorTo = '#F05A0A',
}) => {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 rounded-[inherit] p-[1.5px] overflow-hidden ${className}`}
      style={{
        WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
      }}
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, ease: 'linear', duration }}
        className="absolute -inset-[100%]"
        style={{
          background: `conic-gradient(from 0deg, transparent 0deg, transparent 275deg, ${colorFrom} 315deg, ${colorTo} 355deg, transparent 360deg)`,
        }}
      />
    </div>
  );
};
