import React from 'react';

interface StarBorderProps {
  children: React.ReactNode;
  className?: string;
  color?: string;
}

export const StarBorder: React.FC<StarBorderProps> = ({
  children,
  className = '',
  color = '#3ba36f',
}) => {
  return (
    <div className={`relative rounded-2xl p-[1px] overflow-hidden ${className}`}>
      <div
        className="rb-star-border-beam pointer-events-none absolute inset-[-100%]"
        style={{
          background: `conic-gradient(from 0deg, transparent 0deg, ${color} 45deg, transparent 90deg, transparent 180deg, #F4A340 225deg, transparent 270deg)`,
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 h-full rounded-[15px]">{children}</div>
    </div>
  );
};
