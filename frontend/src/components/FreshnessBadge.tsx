import React from 'react';
import { FreshnessStatus, StorageCondition } from '../types';
import { Clock, AlertTriangle, CheckCircle2, ThermometerSnowflake } from 'lucide-react';

interface FreshnessBadgeProps {
  status?: FreshnessStatus;
  remainingMinutes?: number;
  storageCondition?: StorageCondition;
}

export const FreshnessBadge: React.FC<FreshnessBadgeProps> = ({
  status = 'OPTIMAL',
  remainingMinutes,
  storageCondition,
}) => {
  const styles: Record<FreshnessStatus, { bg: string; label: string; Icon: React.ElementType }> = {
    OPTIMAL: {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      label: 'Optimal Window',
      Icon: CheckCircle2,
    },
    CONSUME_SOON: {
      bg: 'bg-amber-50 text-amber-800 border-amber-200',
      label: 'Consume Soon',
      Icon: Clock,
    },
    URGENT: {
      bg: 'bg-rose-50 text-rose-800 border-rose-200',
      label: 'Urgent Priority',
      Icon: AlertTriangle,
    },
    EXPIRED: {
      bg: 'bg-slate-100 text-slate-600 border-slate-300',
      label: 'Expired',
      Icon: AlertTriangle,
    },
  };

  const cfg = styles[status] || styles.OPTIMAL;
  const Icon = cfg.Icon;

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${cfg.bg}`}>
        <Icon className="w-3 h-3" />
        {cfg.label}
        {remainingMinutes !== undefined && remainingMinutes > 0 && (
          <span className="opacity-80">
            • {remainingMinutes >= 60 ? `${Math.floor(remainingMinutes / 60)}h ${remainingMinutes % 60}m` : `${remainingMinutes}m`}
          </span>
        )}
      </span>
      {storageCondition && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
          <ThermometerSnowflake className="w-3 h-3 text-sky-600" />
          {storageCondition.replace('_', ' ')}
        </span>
      )}
    </div>
  );
};
