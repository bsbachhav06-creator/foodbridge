import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface CounterProps {
  value: number;
  suffix?: string;
  className?: string;
}

const DigitColumn: React.FC<{ digit: number }> = ({ digit }) => {
  return (
    <span className="relative inline-block h-[1.15em] w-[0.64em] overflow-hidden align-bottom">
      <motion.span
        animate={{ y: `-${digit * 10}%` }}
        transition={{ type: 'spring', stiffness: 160, damping: 22 }}
        className="absolute left-0 top-0 flex flex-col leading-[1.15em]"
        style={{ height: '1000%' }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="block h-[1.15em] text-center">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
};

export const Counter: React.FC<CounterProps> = ({ value, suffix = '', className = '' }) => {
  const prefersReduced = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setDisplayValue(Math.max(0, Math.round(value))), 60);
    return () => clearTimeout(t);
  }, [value]);

  const formatted = displayValue.toLocaleString();

  if (prefersReduced) {
    return (
      <span className={`tabular-nums ${className}`}>
        {Math.round(value).toLocaleString()}
        {suffix}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-baseline tabular-nums ${className}`}>
      {formatted.split('').map((ch, i) =>
        /\d/.test(ch) ? (
          <DigitColumn key={`d-${formatted.length - i}`} digit={Number(ch)} />
        ) : (
          <span key={`sep-${i}`}>{ch}</span>
        )
      )}
      {suffix && <span className="ml-0.5">{suffix}</span>}
    </span>
  );
};
