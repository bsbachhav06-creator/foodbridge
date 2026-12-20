import React, { useEffect, useState } from 'react';

interface BlurTextProps {
  text: string;
  className?: string;
  delayMs?: number;
}

export const BlurText: React.FC<BlurTextProps> = ({ text, className = '', delayMs = 65 }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const words = text.split(' ');

  return (
    <span className={`inline-flex flex-wrap gap-x-[0.26em] ${className}`}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          style={{
            transitionDelay: `${idx * delayMs}ms`,
          }}
          className={`inline-block transition-all duration-700 ease-out will-change-transform ${
            visible
              ? 'opacity-100 blur-0 translate-y-0'
              : 'opacity-0 blur-[8px] translate-y-3 motion-reduce:opacity-100 motion-reduce:blur-0 motion-reduce:translate-y-0'
          }`}
        >
          {word}
        </span>
      ))}
    </span>
  );
};
