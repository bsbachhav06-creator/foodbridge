import React, { useEffect, useRef } from 'react';

export type BackgroundVariant = 'aurora' | 'particles' | 'beams' | 'waves';
export type ThemeMood = 'emerald' | 'midnight' | 'ocean';

interface AnimatedBackgroundProps {
  variant: BackgroundVariant;
  mood?: ThemeMood;
  className?: string;
}

const MOOD_COLORS: Record<ThemeMood, { primary: string; secondary: string; particle: string }> = {
  emerald: {
    primary: 'rgba(20, 107, 58, 0.28)',
    secondary: 'rgba(14, 77, 45, 0.22)',
    particle: '20, 107, 58',
  },
  midnight: {
    primary: 'rgba(99, 102, 241, 0.28)',
    secondary: 'rgba(16, 185, 129, 0.22)',
    particle: '129, 140, 248',
  },
  ocean: {
    primary: 'rgba(14, 165, 233, 0.28)',
    secondary: 'rgba(45, 212, 191, 0.22)',
    particle: '56, 189, 248',
  },
};

export const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({
  variant,
  mood = 'emerald',
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const colors = MOOD_COLORS[mood];

  useEffect(() => {
    if (variant !== 'particles') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const mouse = { x: -9999, y: -9999 };
    const count = Math.min(55, Math.max(24, Math.floor((width * height) / 18000)));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.65,
      vy: (Math.random() - 0.5) * 0.65,
      r: Math.random() * 2.2 + 1.2,
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    window.addEventListener('resize', handleResize);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;

          // Subtle mouse repulsion/attraction
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130 && dist > 1) {
            p.x += (dx / dist) * 0.4;
            p.y += (dy / dist) * 0.4;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${colors.particle}, 0.55)`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const d = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${colors.particle}, ${(1 - d / 120) * 0.24})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      if (!prefersReduced) {
        animationId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [variant, colors.particle]);

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`} aria-hidden="true">
      {variant === 'aurora' && (
        <>
          <div
            className="rb-aurora-blob rb-aurora-1"
            style={{ background: `radial-gradient(circle, ${colors.primary} 0%, transparent 70%)` }}
          />
          <div
            className="rb-aurora-blob rb-aurora-2"
            style={{ background: `radial-gradient(circle, ${colors.secondary} 0%, transparent 70%)` }}
          />
          <div
            className="rb-aurora-blob rb-aurora-3"
            style={{ background: `radial-gradient(circle, ${colors.primary} 0%, transparent 70%)` }}
          />
        </>
      )}

      {variant === 'particles' && (
        <canvas ref={canvasRef} className="w-full h-full pointer-events-auto opacity-90" />
      )}

      {variant === 'beams' && (
        <div className="absolute inset-0 bg-dot-grid opacity-80">
          <div
            className="rb-beam rb-beam-1"
            style={{ background: `linear-gradient(90deg, transparent, ${colors.primary}, transparent)` }}
          />
          <div
            className="rb-beam rb-beam-2"
            style={{ background: `linear-gradient(90deg, transparent, ${colors.secondary}, transparent)` }}
          />
        </div>
      )}

      {variant === 'waves' && (
        <svg
          className="absolute bottom-0 left-0 w-full h-64 opacity-40"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
        >
          <path
            className="rb-wave-1"
            fill={colors.primary}
            d="M0,192L48,186.7C96,181,192,171,288,181.3C384,192,480,224,576,229.3C672,235,768,213,864,186.7C960,160,1056,128,1152,133.3C1248,139,1344,181,1392,202.7L1440,224L1440,320L0,320Z"
          />
          <path
            className="rb-wave-2"
            fill={colors.secondary}
            d="M0,256L60,245.3C120,235,240,213,360,208C480,203,600,213,720,229.3C840,245,960,267,1080,256C1200,245,1320,203,1380,181.3L1440,160L1440,320L0,320Z"
          />
        </svg>
      )}
    </div>
  );
};
