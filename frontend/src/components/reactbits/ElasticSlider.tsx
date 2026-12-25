import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface ElasticSliderProps {
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  ariaLabel?: string;
}

export const ElasticSlider: React.FC<ElasticSliderProps> = ({
  min,
  max,
  step = 1,
  value,
  onChange,
  ariaLabel = 'Slider',
}) => {
  const [dragging, setDragging] = useState(false);
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <motion.div
      animate={{ scaleY: dragging ? 1.18 : 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className="relative w-full py-2 flex items-center"
    >
      <div className="relative w-full h-2.5 rounded-full bg-slate-200 dark:bg-emerald-950/80 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#245B38] to-[#F05A0A] rounded-full transition-all duration-150"
          style={{ width: `${pct}%` }}
        />
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={ariaLabel}
        onPointerDown={() => setDragging(true)}
        onPointerUp={() => setDragging(false)}
        onBlur={() => setDragging(false)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      <motion.div
        animate={{ scale: dragging ? 1.2 : 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
        className="pointer-events-none absolute w-5 h-5 rounded-full bg-white border-2 border-[#F05A0A] shadow-md -translate-x-1/2"
        style={{ left: `${pct}%` }}
      />
    </motion.div>
  );
};
