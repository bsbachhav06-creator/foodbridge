import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color?: 'emerald' | 'amber' | 'blue' | 'indigo' | 'purple';
  isEstimate?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  color = 'emerald',
  isEstimate = false,
}) => {
  const colorStyles = {
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
  };

  return (
    <div className="bg-white dark:bg-[#0D261A] rounded-2xl p-5 border border-black/[0.08] dark:border-emerald-900/50 shadow-sm hover:shadow-md transition-all">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{title}</p>
            {isEstimate && (
              <span className="text-[10px] font-bold bg-orange-50 text-[#F05A0A] border border-orange-200/70 px-1.5 py-0.5 rounded-full">
                Est.
              </span>
            )}
          </div>
          <h3 className="text-2xl font-extrabold text-[#183D29] dark:text-white mt-1 tracking-tight tabular-nums">
            {value}
          </h3>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-xl border ${colorStyles[color]} shrink-0`}>
          {icon}
        </div>
      </div>
    </div>
  );
};
