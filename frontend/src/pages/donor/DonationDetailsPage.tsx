import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { donationApi, aiApi, pickupApi, adminApi, coordinationApi } from '../../api/client';
import {
  DonationResponse,
  NgoMatchRecommendationResponse,
  PickupResponse,
  DonationMessage,
  CustodyLedgerBlock,
} from '../../types';
import { MessageSquare, Send, ShieldCheck, Copy, Check, Award, Printer, Share2, Loader2, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/StatusBadge';
import { CategoryBadge } from '../../components/CategoryBadge';
import { FreshnessBadge } from '../../components/FreshnessBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { PickupQrModal } from './PickupQrModal';
import { Sparkles, Navigation, Flag } from 'lucide-react';
import {
  ArrowLeft,
  Clock,
  MapPin,
  Utensils,
  Scale,
  ShieldAlert,
  QrCode,
  Building2,
  Truck,
  CheckCircle2,
  Calendar,
  XCircle,
} from 'lucide-react';

export const DonationDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isDonor, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [donation, setDonation] = useState<DonationResponse | null>(null);
  const [recommendations, setRecommendations] = useState<NgoMatchRecommendationResponse[]>([]);
  const [tracking, setTracking] = useState<PickupResponse | null>(null);
  const [messages, setMessages] = useState<DonationMessage[]>([]);
  const [ledger, setLedger] = useState<CustodyLedgerBlock[]>([]);
  const [ledgerVerified, setLedgerVerified] = useState<boolean | null>(null);
  const [copiedHash, setCopiedHash] = useState<number | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [messageError, setMessageError] = useState<string | null>(null);
  const [messageSentNotice, setMessageSentNotice] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const messageInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const fetchDetails = async () => {
    if (!id) return;
    try {
      const res = await donationApi.getById(Number(id));
      if (res.data.success) {
        const d = res.data.data;
        setDonation(d);
        if (d.status === 'AVAILABLE') {
          try {
            const recRes = await aiApi.getNgoRecommendations(d.id);
            if (recRes.data.success) setRecommendations(recRes.data.data);
          } catch {
            // ignore if unauthenticated or unavailable
          }
        }
        if (d.assignmentId) {
          try {
            const trRes = await pickupApi.getById(d.assignmentId);
            if (trRes.data.success) setTracking(trRes.data.data);
          } catch {
            // ignore if role doesn't have pickup read access
          }
        }
        try {
          const msgRes = await coordinationApi.getMessages(d.id);
          if (msgRes.data.success) setMessages(msgRes.data.data);
        } catch {
          // ignore
        }
        try {
          const ledRes = await coordinationApi.getCustodyLedger(d.id);
          if (ledRes.data.success) setLedger(ledRes.data.data);
        } catch {
          // ignore
        }
      }
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to load donation details');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmMatch = async (ngoId: number) => {
    if (!donation) return;
    try {
      await aiApi.confirmMatch(donation.id, ngoId);
      await fetchDetails();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Could not confirm match');
    }
  };

  const handleFlagSafety = async () => {
    if (!donation) return;
    const reason = window.prompt('Enter food safety flag reason:');
    if (!reason) return;
    try {
      await adminApi.flagDonationSafety(donation.id, reason);
      await fetchDetails();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to flag donation');
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const refreshMessages = async (donationId: number) => {
    try {
      const msgRes = await coordinationApi.getMessages(donationId);
      if (msgRes.data.success) {
        setMessages(msgRes.data.data);
      }
    } catch {
      // ignore background refresh failures
    }
  };

  useEffect(() => {
    if (!donation?.id) return;
    const interval = window.setInterval(() => {
      refreshMessages(donation.id);
    }, 12000);
    return () => window.clearInterval(interval);
  }, [donation?.id]);

  const handleSendMessage = async (overrideText?: string) => {
    if (!donation || sendingMessage) return;
    const text = (overrideText ?? newMessage).trim();
    if (!text) {
      setMessageError('Please enter a handoff update or select a quick note below.');
      messageInputRef.current?.focus();
      return;
    }
    if (text.length > 1000) {
      setMessageError('Message must be 1,000 characters or fewer.');
      return;
    }

    setSendingMessage(true);
    setMessageError(null);
    try {
      const res = await coordinationApi.postMessage(donation.id, text);
      if (res.data?.success && res.data.data) {
        setMessages((prev) => [...prev, res.data.data]);
        if (!overrideText) setNewMessage('');
        setMessageSentNotice(true);
        window.setTimeout(() => setMessageSentNotice(false), 2000);
      } else {
        setMessageError(res.data?.message || 'Could not send dispatch message.');
      }
    } catch (err: any) {
      const errMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Unable to send dispatch message. Please verify you are signed in and try again.';
      setMessageError(errMsg);
    } finally {
      setSendingMessage(false);
    }
  };

  const handleCancel = async () => {
    if (!id || !window.confirm('Are you sure you want to cancel this donation?')) return;
    try {
      await donationApi.cancel(Number(id));
      fetchDetails();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to cancel');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading donation details..." />;
  }

  if (error || !donation) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white rounded-2xl border border-rose-200 text-center">
        <p className="text-sm text-rose-600 font-semibold">{error || 'Donation not found.'}</p>
        <Link
          to="/donor/my-donations"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Donations
        </Link>
      </div>
    );
  }

  const steps = [
    { label: 'Posted', active: true, done: true },
    {
      label: 'Claimed by NGO',
      active: donation.status !== 'AVAILABLE',
      done: ['CLAIMED', 'VOLUNTEER_ASSIGNED', 'PICKED_UP', 'DELIVERED'].includes(donation.status),
    },
    {
      label: 'Volunteer Assigned',
      active: ['VOLUNTEER_ASSIGNED', 'PICKED_UP', 'DELIVERED'].includes(donation.status),
      done: ['VOLUNTEER_ASSIGNED', 'PICKED_UP', 'DELIVERED'].includes(donation.status),
    },
    {
      label: 'Picked Up (QR)',
      active: ['PICKED_UP', 'DELIVERED'].includes(donation.status),
      done: ['PICKED_UP', 'DELIVERED'].includes(donation.status),
    },
    {
      label: 'Delivered',
      active: donation.status === 'DELIVERED',
      done: donation.status === 'DELIVERED',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-8">
      <Link
        to="/donor/my-donations"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Donations
      </Link>

      {/* Main Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        {/* Header Banner */}
        <div className="p-6 sm:p-8 bg-gradient-to-r from-emerald-50 via-teal-50/40 to-slate-50 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={donation.status} />
              <CategoryBadge category={donation.foodCategory} vegetarian={donation.vegetarian} />
              <FreshnessBadge
                status={donation.freshnessStatus}
                remainingMinutes={donation.remainingMinutes}
                storageCondition={donation.storageCondition}
              />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {donation.title}
            </h1>
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Posted on {new Date(donation.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {donation.assignmentId && (
              <button
                onClick={() => setQrModalOpen(true)}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center gap-2 transition"
              >
                <QrCode className="w-4 h-4" />
                Show Pickup QR Code
              </button>
            )}

            {(donation.status === 'AVAILABLE' || donation.status === 'CLAIMED') && (
              <button
                onClick={handleCancel}
                className="px-4 py-2.5 border border-rose-200 text-rose-700 hover:bg-rose-50 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4" />
                Cancel Listing
              </button>
            )}
          </div>
        </div>

        {/* Progress Tracker */}
        <div className="p-6 sm:p-8 border-b border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
            Custody & Transfer Timeline
          </h3>
          <div className="flex items-center justify-between relative overflow-x-auto pb-2">
            {steps.map((step, idx) => (
              <div key={idx} className="flex-1 min-w-[100px] text-center relative">
                <div
                  className={`w-7 h-7 mx-auto rounded-full flex items-center justify-center text-xs font-bold mb-1.5 z-10 relative ${
                    step.done
                      ? 'bg-emerald-600 text-white ring-4 ring-emerald-50'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {step.done ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                </div>
                <p className={`text-xs ${step.done ? 'font-bold text-slate-800' : 'text-slate-400'}`}>
                  {step.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Body Details */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column: Food Details */}
          <div className="md:col-span-2 space-y-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Food Description
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                {donation.description || 'No special description provided.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                <span className="text-slate-400 font-semibold uppercase">Total Servings</span>
                <p className="text-lg font-bold text-slate-900">{donation.numberOfServings} meals</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                <span className="text-slate-400 font-semibold uppercase">Estimated Weight</span>
                <p className="text-lg font-bold text-slate-900">{donation.estimatedWeightKg} kg</p>
              </div>
            </div>

            {donation.allergenInformation && (
              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl text-xs space-y-1">
                <span className="font-bold text-amber-900 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  Allergen Declarations
                </span>
                <p className="text-amber-800">{donation.allergenInformation}</p>
              </div>
            )}

            {donation.specialInstructions && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Pickup Instructions
                </h3>
                <p className="text-xs text-slate-600 italic">{donation.specialInstructions}</p>
              </div>
            )}
          </div>

          {/* Right Column: Key Times & Stakeholders */}
          <div className="space-y-6 border-l border-slate-100 md:pl-8">
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Critical Timestamps
              </h3>
              <div className="text-xs space-y-2 text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-400">Prepared:</span>
                  <span className="font-semibold text-slate-800">
                    {new Date(donation.preparedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Pickup Ready:</span>
                  <span className="font-semibold text-slate-800">
                    {new Date(donation.pickupStartTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Expires At:</span>
                  <span className="font-bold text-amber-700">
                    {new Date(donation.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Claiming NGO Shelter
              </h3>
              {donation.ngoName ? (
                <div className="p-3.5 bg-sky-50 rounded-xl border border-sky-100 space-y-1 text-xs">
                  <p className="font-bold text-sky-950 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-sky-600" />
                    {donation.ngoName}
                  </p>
                  {donation.ngoPhone && (
                    <p className="text-sky-800">Phone: {donation.ngoPhone}</p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No NGO has claimed this listing yet.</p>
              )}
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Assigned Volunteer
              </h3>
              {donation.volunteerName ? (
                <div className="p-3.5 bg-indigo-50 rounded-xl border border-indigo-100 space-y-1 text-xs">
                  <p className="font-bold text-indigo-950 flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-indigo-600" />
                    {donation.volunteerName}
                  </p>
                  {donation.volunteerPhone && (
                    <p className="text-indigo-800">Phone: {donation.volunteerPhone}</p>
                  )}
                  {tracking?.estimatedArrivalMinutes !== undefined && tracking?.estimatedArrivalMinutes !== null && (
                    <p className="text-indigo-900 font-bold flex items-center gap-1 pt-1">
                      <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                      Live ETA: ~{tracking.estimatedArrivalMinutes} mins
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Waiting for volunteer driver assignment.</p>
              )}
            </div>

            {isAdmin && (
              <div className="pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleFlagSafety}
                  className="w-full py-2 px-3 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 transition inline-flex items-center justify-center gap-1.5"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Flag Unsafe Donation (Admin)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Safety Disclaimer & Flag Banner */}
      {(donation.safetyFlagged || donation.safetyDisclaimer) && (
        <div className={`p-4 rounded-2xl border text-xs ${donation.safetyFlagged ? 'bg-rose-50 border-rose-300 text-rose-900' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
          {donation.safetyFlagged && (
            <p className="font-bold mb-1">⚠️ SAFETY FLAG: {donation.safetyFlagReason}</p>
          )}
          <p>{donation.safetyDisclaimer}</p>
        </div>
      )}

      {/* AI NGO Match Recommendations */}
      {donation.status === 'AVAILABLE' && recommendations.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#146B3A]" />
              <h2 className="text-lg font-bold text-[#0E4D2D]">AI NGO Match Recommendations</h2>
            </div>
            <span className="text-xs font-semibold text-slate-500">Ranked by distance, urgency &amp; capacity</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.map((rec) => (
              <div
                key={rec.ngoId}
                className={`p-4 rounded-2xl border ${rec.confirmedByDonor ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'} space-y-2.5`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{rec.ngoName}</p>
                    <p className="text-xs text-slate-500">{rec.address} • {rec.distanceKm} km</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#0E4D2D] text-white">
                    {rec.matchPercentage}% Match
                  </span>
                </div>
                <ul className="text-xs text-slate-600 space-y-1">
                  {rec.reasons.map((r, i) => (
                    <li key={i}>• {r}</li>
                  ))}
                </ul>
                {(isDonor || isAdmin) && (
                  <button
                    type="button"
                    disabled={rec.confirmedByDonor}
                    onClick={() => handleConfirmMatch(rec.ngoId)}
                    className={`w-full py-2 rounded-xl text-xs font-bold transition ${
                      rec.confirmedByDonor
                        ? 'bg-emerald-600 text-white cursor-default'
                        : 'bg-white border border-emerald-300 text-[#0E4D2D] hover:bg-emerald-50'
                    }`}
                  >
                    {rec.confirmedByDonor ? '✓ Match Confirmed & NGO Notified' : 'Confirm Recommended NGO'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {donation.assignmentId && (
        <PickupQrModal
          assignmentId={donation.assignmentId}
          isOpen={qrModalOpen}
          onClose={() => setQrModalOpen(false)}
        />
      )}

      {/* Digital Donation Certificate (PDF / Print & Tax/ESG Verification) */}
      {(donation.status === 'DELIVERED' || donation.status === 'PICKED_UP' || donation.status === 'CLAIMED') && (
        <div className="bg-gradient-to-br from-[#183D29] via-[#245B38] to-[#2F6E47] rounded-2xl p-6 sm:p-8 text-white shadow-lg border border-emerald-700/40 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Award className="w-6 h-6 text-amber-300" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300">
                  ESG &amp; CSR Tax Deduction Receipt
                </span>
                <h2 className="text-xl font-extrabold">Digital Donation Certificate</h2>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const certId = `FB-${donation.id}-${new Date(donation.createdAt).getFullYear()}`;
                  const html = `
                    <html><head><title>FoodBridge Certificate ${certId}</title>
                    <style>body{font-family:system-ui,sans-serif;padding:48px;background:#f8faf7;color:#18251d}
                    .card{border:6px double #245b38;background:#fff;padding:42px;border-radius:16px;max-width:760px;margin:auto}
                    h1{color:#245b38;margin:8px 0 4px} .tag{color:#f05a0a;font-weight:800;font-size:12px;letter-spacing:2px}
                    .grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:24px 0;padding:20px;background:#f8faf7;border-radius:12px}
                    .lbl{font-size:11px;color:#64748b;text-transform:uppercase;font-weight:700} .val{font-size:16px;font-weight:800;margin-top:4px}</style>
                    </head><body><div class="card">
                    <div class="tag">FOODBRIDGE • VERIFIED ESG &amp; 80G FOOD RESCUE CERTIFICATE</div>
                    <h1>Certificate of Surplus Food Rescue</h1>
                    <p>This officially certifies the redistribution of surplus food to verified charitable shelters.</p>
                    <div class="grid">
                      <div><div class="lbl">Donor</div><div class="val">${donation.donorOrganizationName || donation.donorName}</div></div>
                      <div><div class="lbl">Recipient NGO</div><div class="val">${donation.ngoName || 'Verified NGO Partner'}</div></div>
                      <div><div class="lbl">Food Batch &amp; Weight</div><div class="val">${donation.title} (${donation.estimatedWeightKg} kg)</div></div>
                      <div><div class="lbl">Meals Rescued</div><div class="val">${donation.numberOfServings} Meals</div></div>
                      <div><div class="lbl">Donation ID</div><div class="val">#${donation.id}</div></div>
                      <div><div class="lbl">Verification ID</div><div class="val">${certId}</div></div>
                    </div>
                    <p style="font-size:12px;color:#64748b">Issued ${new Date(donation.createdAt).toLocaleDateString()} • Est. CO₂ Avoided: ${(donation.estimatedWeightKg * 2.5).toFixed(1)} kg</p>
                    </div><script>window.print()</script></body></html>`;
                  const w = window.open('', '_blank', 'width=900,height=700');
                  if (w) {
                    w.document.write(html);
                    w.document.close();
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#183D29] hover:bg-amber-50 text-xs font-bold transition shadow-sm"
              >
                <Printer className="w-3.5 h-3.5" />
                Download / Print PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  const certId = `FB-${donation.id}-${new Date(donation.createdAt).getFullYear()}`;
                  const msg = `FoodBridge Verified Rescue Certificate (${certId}): ${donation.donorOrganizationName || donation.donorName} rescued ${donation.numberOfServings} meals (${donation.estimatedWeightKg} kg) for ${donation.ngoName || 'a verified NGO'}!`;
                  navigator.clipboard?.writeText(msg);
                  alert('Certificate summary copied to clipboard for sharing!');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 text-xs font-bold transition"
              >
                <Share2 className="w-3.5 h-3.5" />
                Share Certificate
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-white/10">
              <span className="text-emerald-100/75 block text-[10px] uppercase font-bold">Donor</span>
              <span className="font-bold truncate block mt-0.5">{donation.donorOrganizationName || donation.donorName}</span>
            </div>
            <div className="p-3 rounded-xl bg-white/10">
              <span className="text-emerald-100/75 block text-[10px] uppercase font-bold">NGO Partner</span>
              <span className="font-bold truncate block mt-0.5">{donation.ngoName || 'Assigned NGO'}</span>
            </div>
            <div className="p-3 rounded-xl bg-white/10">
              <span className="text-emerald-100/75 block text-[10px] uppercase font-bold">Meals Rescued</span>
              <span className="font-extrabold text-amber-300 block mt-0.5 tabular-nums">{donation.numberOfServings} meals ({donation.estimatedWeightKg} kg)</span>
            </div>
            <div className="p-3 rounded-xl bg-white/10">
              <span className="text-emerald-100/75 block text-[10px] uppercase font-bold">Verification ID</span>
              <span className="font-mono font-bold block mt-0.5">FB-{donation.id}-{new Date(donation.createdAt).getFullYear()}</span>
            </div>
          </div>
        </div>
      )}

      {/* Multi-Party Live Dispatch Thread */}
      <div className="bg-white rounded-2xl border border-black/[0.08] shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#F05A0A]" />
            <div>
              <h2 className="text-base font-extrabold text-[#183D29]">Live Dispatch Thread (Donor ↔ NGO ↔ Volunteer)</h2>
              <p className="text-xs text-slate-500">Share kitchen gate pass details, arrival ETAs, and cold-chain handoff notes</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {messageSentNotice && (
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full">
                ✓ Sent
              </span>
            )}
            <button
              type="button"
              onClick={() => refreshMessages(donation.id)}
              title="Refresh dispatch thread"
              className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-[#245B38] hover:bg-slate-50 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div
          ref={messagesContainerRef}
          className="max-h-72 overflow-y-auto space-y-2.5 p-3 rounded-xl bg-[#F8FAF7] border border-slate-200/80 scroll-smooth"
        >
          {messages.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">
              No dispatch notes yet. Send gate instructions or arrival updates below.
            </p>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="p-3 rounded-xl bg-white border border-slate-200/80 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">
                    {m.senderName}{' '}
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-[#245B38]">
                      {m.senderRole}
                    </span>
                  </span>
                  <span className="text-[10px] text-slate-400 tabular-nums">
                    {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-slate-700 break-words">{m.message}</p>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            'Gate open for pickup',
            'On the way — ETA 15 mins',
            'Insulated containers ready',
            'Food collected safely',
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={sendingMessage}
              onClick={() => handleSendMessage(preset)}
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold border border-slate-200 bg-[#F8FAF7] text-slate-600 hover:border-[#245B38] hover:text-[#245B38] transition disabled:opacity-50"
            >
              + {preset}
            </button>
          ))}
        </div>

        {messageError && (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center justify-between gap-2">
            <span>{messageError}</span>
            <button
              type="button"
              onClick={() => setMessageError(null)}
              className="text-[11px] font-bold underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex gap-2"
        >
          <input
            ref={messageInputRef}
            type="text"
            maxLength={1000}
            value={newMessage}
            onChange={(e) => {
              setNewMessage(e.target.value);
              if (messageError) setMessageError(null);
            }}
            placeholder="Type handoff update (e.g. Gate 2 open, insulated bags ready)..."
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-[#F8FAF7] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#245B38]/40"
          />
          <button
            type="submit"
            disabled={sendingMessage}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[#245B38] hover:bg-[#183D29] transition disabled:opacity-60 shrink-0"
          >
            {sendingMessage ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            {sendingMessage ? 'Sending...' : 'Send'}
          </button>
        </form>
      </div>

      {/* Tamper-Evident SHA-256 Chain-of-Custody Rescue Ledger */}
      {ledger.length > 0 && (
        <div className="bg-white rounded-2xl border border-black/[0.08] shadow-sm p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#245B38] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-[#183D29]">SHA-256 Chain-of-Custody Rescue Ledger</h2>
                <p className="text-xs text-slate-500">
                  Cryptographic audit trail linking kitchen handoff, NGO claim, and QR verification
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={async () => {
                let valid = true;
                for (let i = 0; i < ledger.length; i++) {
                  const b = ledger[i];
                  if (i > 0 && b.previousHash !== ledger[i - 1].blockHash) {
                    valid = false;
                    break;
                  }
                  const payload = `${b.previousHash}|${b.eventType}|${b.actor}|${b.timestamp}`;
                  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload));
                  const hex = Array.from(new Uint8Array(buf))
                    .map((x) => x.toString(16).padStart(2, '0'))
                    .join('');
                  if (hex !== b.blockHash) {
                    valid = false;
                    break;
                  }
                }
                setLedgerVerified(valid);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition self-start sm:self-auto ${
                ledgerVerified === true
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : ledgerVerified === false
                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                  : 'bg-[#F8FAF7] text-[#245B38] border-slate-200 hover:bg-emerald-50'
              }`}
            >
              {ledgerVerified === true
                ? '✓ 100% Tamper-Evident Verified'
                : ledgerVerified === false
                ? '✕ Integrity Mismatch'
                : 'Verify Ledger Integrity'}
            </button>
          </div>

          <div className="space-y-2.5">
            {ledger.map((block) => (
              <div
                key={block.blockIndex}
                className="p-3.5 rounded-xl bg-[#F8FAF7] border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#245B38] text-white font-mono text-[10px] font-bold">
                      BLOCK #{block.blockIndex}
                    </span>
                    <span className="font-bold text-slate-900">{block.eventType}</span>
                    <span className="text-slate-400">• {block.actor}</span>
                  </div>
                  <p className="text-slate-600">{block.details}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <code className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-mono text-[11px] text-slate-700">
                    {block.blockHash.slice(0, 14)}…{block.blockHash.slice(-6)}
                  </code>
                  <button
                    type="button"
                    title="Copy full SHA-256 hash"
                    onClick={() => {
                      navigator.clipboard.writeText(block.blockHash);
                      setCopiedHash(block.blockIndex);
                      setTimeout(() => setCopiedHash(null), 1500);
                    }}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-600"
                  >
                    {copiedHash === block.blockIndex ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
