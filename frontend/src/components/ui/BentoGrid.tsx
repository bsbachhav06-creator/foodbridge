import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export const BentoGrid: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  return (
    <div className={`grid w-full auto-rows-[minmax(195px,auto)] grid-cols-1 md:grid-cols-3 gap-4 ${className}`}>
      {children}
    </div>
  );
};

interface BentoCardProps {
  name: string;
  description: string;
  icon: React.ReactNode;
  badge?: string;
  href?: string;
  cta?: string;
  className?: string;
  background?: React.ReactNode;
}

export const BentoCard: React.FC<BentoCardProps> = ({
  name,
  description,
  icon,
  badge,
  href,
  cta = 'Explore',
  className = '',
  background,
}) => {
  return (
    <div
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-black/[0.08] dark:border-emerald-900/50 bg-white dark:bg-[#0D261A] p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${className}`}
    >
      {background && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-90 transition-opacity duration-300 group-hover:opacity-100">
          {background}
        </div>
      )}

      <div className="relative z-10 flex items-start justify-between gap-2">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200/70 dark:border-emerald-800/60 flex items-center justify-center text-[#245B38] dark:text-emerald-300 transition-transform duration-300 group-hover:scale-105">
          {icon}
        </div>
        {badge && (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-orange-50 dark:bg-orange-950/60 text-[#F05A0A] border border-orange-200/70 dark:border-orange-800/50">
            {badge}
          </span>
        )}
      </div>

      <div className="relative z-10 mt-6 space-y-1.5 transition-transform duration-300 group-hover:-translate-y-1">
        <h3 className="text-base font-extrabold text-[#183D29] dark:text-white tracking-tight">
          {name}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-md">
          {description}
        </p>
      </div>

      {href && (
        <div className="relative z-10 pt-4">
          <Link
            to={href}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#245B38] dark:text-emerald-300 hover:text-[#F05A0A] transition-colors"
          >
            {cta}
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      )}
    </div>
  );
};
