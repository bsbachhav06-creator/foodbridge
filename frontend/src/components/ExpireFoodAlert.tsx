import React, { useMemo, useState } from 'react';
import { DonationResponse } from '../types';
import { NearestNgoModal } from './NearestNgoModal';
import { Clock, ChevronDown, ChevronUp, BellRing, MapPin } from 'lucide-react';

interface ExpireFoodAlertProps {
  donations: DonationResponse[];
  nowMs?: number;
  onFilterUrgent?: () => void;
}

export const ExpireFoodAlert: React.FC<ExpireFoodAlertProps> = ({
  donations,
  nowMs = Date.now(),
  onFilterUrgent,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [selectedDonation, setSelectedDonation] = useState<DonationResponse | null>(null);

  const { urgentItems, expiredCount } = useMemo(() => {
    const urgent: { donation: DonationResponse; minsLeft: number }[] = [];
    let expired = 0;

    for (const d of donations) {
      if (d.status === 'DELIVERED' || d.status === 'CANCELLED') continue;
      const minsLeft = Math.floor((new Date(d.expiresAt).getTime() - nowMs) / 60000);
      if (d.status === 'EXPIRED' || minsLeft <= 0) {
        expired++;
      } else if (minsLeft <= 360) {
        // Within 6 hours
        urgent.push({ donation: d, minsLeft });
      }
    }

    urgent.sort((a, b) => a.minsLeft - b.minsLeft);
    return { urgentItems: urgent, expiredCount: expired };
  }, [donations, nowMs]);

  if (urgentItems.length === 0 && expiredCount === 0) return null;

  const formatMins = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <div
      role="region"
      aria-label="Expire Food Alert"
      className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-rose-50/70 to-amber-50 shadow-sm overflow-hidden"
    >
      <div className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 relative">
            <BellRing className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-600"></span>
            </span>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-rose-700">
                Expire Food Alert
              </span>
              {urgentItems.length > 0 && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white">
                  {urgentItems.length} Expiring Soon (&lt; 6h)
                </span>
              )}
              {expiredCount > 0 && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                  {expiredCount} Expired
                </span>
              )}
            </div>
            <p className="text-xs text-slate-700 mt-0.5">
              {urgentItems.length > 0
                ? `${urgentItems.reduce((sum, i) => sum + i.donation.numberOfServings, 0)} meals need priority rescue before their safe consumption window closes.`
                : `${expiredCount} batch(es) have passed their consumption window and should not be distributed.`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onFilterUrgent && urgentItems.length > 0 && (
            <button
              type="button"
              onClick={onFilterUrgent}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 transition"
            >
              Prioritize Urgent
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-amber-300 text-slate-700 hover:bg-amber-100/60 transition"
          >
            {expanded ? 'Hide' : 'Details'}
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {expanded && urgentItems.length > 0 && (
        <div className="px-4 sm:px-6 pb-4 pt-1 grid grid-cols-1 md:grid-cols-3 gap-3 border-t border-amber-200/70">
          {urgentItems.slice(0, 3).map(({ donation, minsLeft }) => (
            <div
              key={donation.id}
              className="bg-white/90 rounded-xl border border-amber-200 p-3 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{donation.title}</p>
                <p className="text-[11px] text-slate-500 truncate">
                  {donation.numberOfServings} servings • {donation.pickupAddress}
                </p>
                <p className="text-[11px] font-bold text-rose-600 inline-flex items-center gap-1 mt-1">
                  <Clock className="w-3 h-3" />
                  {formatMins(minsLeft)} remaining
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDonation(donation)}
                className="shrink-0 px-2.5 py-1.5 rounded-lg bg-[#0E4D2D] text-white hover:bg-[#146B3A] text-[11px] font-bold transition inline-flex items-center gap-1"
                title="Show nearest NGOs"
              >
                <MapPin className="w-3.5 h-3.5" />
                Nearest NGO
              </button>
            </div>
          ))}
        </div>
      )}

      <NearestNgoModal
        donation={selectedDonation}
        onClose={() => setSelectedDonation(null)}
      />
    </div>
  );
};
