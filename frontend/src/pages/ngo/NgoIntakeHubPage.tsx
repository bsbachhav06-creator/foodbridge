import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { claimApi } from '../../api/client';
import { ClaimResponse } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';
import { CategoryBadge } from '../../components/CategoryBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { DeliveryQrModal } from './DeliveryQrModal';
import {
  QrCode,
  ShieldCheck,
  Truck,
  Thermometer,
  CheckCircle2,
  Eye,
  Users,
} from 'lucide-react';

export const NgoIntakeHubPage: React.FC = () => {
  const [claims, setClaims] = useState<ClaimResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeDeliveryQrId, setActiveDeliveryQrId] = useState<number | null>(null);
  const [hygieneConfirmed, setHygieneConfirmed] = useState<Record<number, boolean>>({});
  const [distributedCounts, setDistributedCounts] = useState<Record<number, number>>({});

  useEffect(() => {
    const fetchClaims = async () => {
      try {
        const res = await claimApi.getMy();
        if (res.data.success) setClaims(res.data.data);
      } catch (e) {
        console.error('Failed to load intake claims', e);
      } finally {
        setLoading(false);
      }
    };
    fetchClaims();
  }, []);

  if (loading) return <LoadingSpinner message="Loading shelter intake & QR console..." />;

  const inbound = claims.filter((c) => c.status === 'ACTIVE');
  const completed = claims.filter((c) => c.status === 'COMPLETED');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black/[0.08] pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#F05A0A]">
            Shelter Receipt &amp; Distribution Verification
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#183D29] tracking-tight mt-1">
            Shelter QR Intake &amp; Distribution Log
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Verify inbound volunteer temperature checks, show Delivery QR codes, and log shelter meal distribution.
          </p>
        </div>

        <div className="flex gap-3 text-xs font-bold tabular-nums">
          <span className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
            {inbound.length} Inbound Deliveries
          </span>
          <span className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-[#245B38]">
            {completed.length} Completed Receipts
          </span>
        </div>
      </div>

      {claims.length === 0 ? (
        <EmptyState
          title="No inbound donations to verify yet"
          description="Claim surplus batches from Find Surplus to manage Delivery QR intake and shelter distribution logs."
          actionText="Find Nearby Food"
          onAction={() => window.location.assign('/ngo/nearby')}
        />
      ) : (
        <div className="space-y-4">
          {claims.map((c) => {
            const distributed = distributedCounts[c.id] ?? c.numberOfServings;
            const checked = Boolean(hygieneConfirmed[c.id]);

            return (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-black/[0.08] p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CategoryBadge category={c.foodCategory} />
                    <StatusBadge status={c.assignmentStatus || c.status} />
                  </div>
                  <h2 className="text-base font-extrabold text-[#18251D]">{c.donationTitle}</h2>
                  <p className="text-xs text-slate-600">
                    <strong>{c.numberOfServings} servings</strong> ({c.estimatedWeightKg} kg) • Pickup from{' '}
                    {c.pickupAddress}
                  </p>

                  {c.volunteerName ? (
                    <p className="text-xs text-[#245B38] font-semibold flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5" />
                      Courier: {c.volunteerName} {c.volunteerPhone ? `(${c.volunteerPhone})` : ''}
                    </p>
                  ) : (
                    <p className="text-xs text-amber-700 font-medium">
                      Awaiting volunteer assignment for transport.
                    </p>
                  )}

                  {/* Intake Hygiene Check + Distribution Counter */}
                  <div className="pt-2 flex flex-wrap items-center gap-4 text-xs">
                    <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setHygieneConfirmed((prev) => ({ ...prev, [c.id]: e.target.checked }))
                        }
                        className="rounded border-slate-300 text-[#245B38]"
                      />
                      <Thermometer className="w-3.5 h-3.5 text-[#F05A0A]" />
                      Seal &amp; Holding Temp Verified at Shelter
                    </label>

                    <div className="inline-flex items-center gap-1.5 text-slate-600">
                      <Users className="w-3.5 h-3.5 text-[#245B38]" />
                      <span>Served:</span>
                      <input
                        type="number"
                        min={0}
                        max={c.numberOfServings * 2}
                        value={distributed}
                        onChange={(e) =>
                          setDistributedCounts((prev) => ({ ...prev, [c.id]: Number(e.target.value) }))
                        }
                        className="w-16 px-2 py-1 rounded-lg border border-slate-200 text-xs font-bold text-[#183D29] bg-[#F8FAF7] tabular-nums"
                      />
                      <span>beneficiaries</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {c.assignmentId && c.assignmentStatus === 'PICKED_UP' && (
                    <button
                      type="button"
                      onClick={() => setActiveDeliveryQrId(c.assignmentId!)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#245B38] hover:bg-[#183D29] text-white text-xs font-bold shadow-sm transition"
                    >
                      <QrCode className="w-4 h-4" />
                      Show Delivery QR
                    </button>
                  )}

                  {c.status === 'COMPLETED' && (
                    <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-50 text-[#245B38] border border-emerald-200 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      QR Receipt Verified
                    </span>
                  )}

                  <Link
                    to={`/donor/donations/${c.donationId}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F8FAF7] hover:bg-slate-100 border border-slate-200 text-xs font-bold text-[#183D29] transition"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#F05A0A]" />
                    Custody Ledger &amp; Chat
                    <Eye className="w-3.5 h-3.5 ml-0.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeDeliveryQrId && (
        <DeliveryQrModal
          assignmentId={activeDeliveryQrId}
          isOpen={true}
          onClose={() => setActiveDeliveryQrId(null)}
        />
      )}
    </div>
  );
};
