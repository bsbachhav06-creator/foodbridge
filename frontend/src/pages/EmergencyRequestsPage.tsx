import React, { useEffect, useState } from 'react';
import { emergencyApi } from '../api/client';
import { EmergencyRequestResponse, FoodCategory, UrgencyLevel } from '../types';
import { useAuth } from '../context/AuthContext';
import { MotionCard } from '../components/MotionCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import {
  AlertTriangle,
  PlusCircle,
  Clock,
  MapPin,
  CheckCircle2,
  Truck,
  Utensils,
} from 'lucide-react';

export const EmergencyRequestsPage: React.FC = () => {
  const { isNgo, isDonor, isVolunteer, isAdmin } = useAuth();
  const [requests, setRequests] = useState<EmergencyRequestResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [urgencyFilter, setUrgencyFilter] = useState<'ALL' | UrgencyLevel>('ALL');

  // Create form state
  const [title, setTitle] = useState('');
  const [foodCategory, setFoodCategory] = useState<FoodCategory>('COOKED_FOOD');
  const [servingsNeeded, setServingsNeeded] = useState(50);
  const [urgencyLevel, setUrgencyLevel] = useState<UrgencyLevel>('CRITICAL');
  const [description, setDescription] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('Hope Food Bank, Dadar West, Mumbai');
  const [hoursUntilNeeded, setHoursUntilNeeded] = useState(4);

  const loadRequests = async () => {
    try {
      const res = await emergencyApi.getAll();
      if (res.data.success) {
        setRequests(res.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load emergency requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const neededBy = new Date(Date.now() + hoursUntilNeeded * 3600_000).toISOString();
      const res = await emergencyApi.create({
        title,
        foodCategory,
        servingsNeeded,
        urgencyLevel,
        description,
        deliveryAddress,
        latitude: 19.0178,
        longitude: 72.8478,
        neededBy,
      });
      if (res.data.success) {
        setActionMsg('Emergency request published and nearby donors notified.');
        setShowForm(false);
        setTitle('');
        setDescription('');
        await loadRequests();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not publish emergency request.');
    }
  };

  const handleAction = async (fn: () => Promise<any>, successText: string) => {
    setError(null);
    try {
      await fn();
      setActionMsg(successText);
      await loadRequests();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Action failed.');
    }
  };

  if (loading) return <LoadingSpinner />;

  const urgencyBadge = (u: UrgencyLevel) => {
    if (u === 'CRITICAL') return 'bg-rose-100 text-rose-800 border-rose-300';
    if (u === 'HIGH') return 'bg-amber-100 text-amber-800 border-amber-300';
    return 'bg-sky-100 text-sky-800 border-sky-300';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
            Rapid Response Network
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0E4D2D] tracking-tight mt-1">
            Emergency Food Request System
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Urgent shelter requests prioritized by criticality. Donors &amp; volunteers earn +80 bonus points.
          </p>
        </div>

        {(isNgo || isAdmin) && (
          <button
            type="button"
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#0E4D2D] hover:bg-[#146B3A] transition shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            {showForm ? 'Close Form' : 'Publish Urgent Request'}
          </button>
        )}
      </div>

      {actionMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#146B3A]" />
          {actionMsg}
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600" />
          {error}
        </div>
      )}

      {/* Create Emergency Form */}
      {showForm && (
        <MotionCard className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-slate-700">Request Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Urgent Dinner Meals for Night Shelter"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700">Food Category</label>
              <select
                value={foodCategory}
                onChange={(e) => setFoodCategory(e.target.value as FoodCategory)}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              >
                <option value="COOKED_FOOD">Cooked Food</option>
                <option value="BAKERY">Bakery</option>
                <option value="PACKAGED_FOOD">Packaged Food</option>
                <option value="FRUITS_VEGETABLES">Fruits &amp; Vegetables</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700">Urgency Level</label>
              <select
                value={urgencyLevel}
                onChange={(e) => setUrgencyLevel(e.target.value as UrgencyLevel)}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              >
                <option value="CRITICAL">CRITICAL (Immediate)</option>
                <option value="HIGH">HIGH (Today)</option>
                <option value="MEDIUM">MEDIUM (24h)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700">Servings Needed</label>
              <input
                type="number"
                min={1}
                required
                value={servingsNeeded}
                onChange={(e) => setServingsNeeded(Number(e.target.value))}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700">Needed Within (Hours)</label>
              <input
                type="number"
                min={1}
                max={48}
                required
                value={hoursUntilNeeded}
                onChange={(e) => setHoursUntilNeeded(Number(e.target.value))}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-slate-700">Delivery Address *</label>
              <input
                type="text"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase text-slate-700">Notes</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                placeholder="Dietary needs or shelter gate instructions..."
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Standing Order: 60 Veg Lunches', title: 'Standing NGO Order: 60 Veg Lunches', servings: 60, cat: 'COOKED_FOOD' as FoodCategory },
                  { label: 'Breakfast Pack: 45 Bakery', title: 'Community School Bakery Breakfast Pack', servings: 45, cat: 'BAKERY' as FoodCategory },
                ].map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => {
                      setTitle(tpl.title);
                      setServingsNeeded(tpl.servings);
                      setFoodCategory(tpl.cat);
                    }}
                    className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#245B38] border border-emerald-200 text-[11px] font-bold hover:bg-emerald-100"
                  >
                    + {tpl.label}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 transition"
              >
                Publish Emergency Alert
              </button>
            </div>
          </form>
        </MotionCard>
      )}

      {/* Search & Urgency Filter Bar */}
      <div className="bg-white rounded-2xl border border-black/[0.08] p-4 shadow-sm flex flex-col sm:flex-row gap-3 justify-between items-center">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search NGO demand by location, food item, or shelter name..."
          className="w-full sm:max-w-sm px-3.5 py-2 rounded-xl border border-slate-200 bg-[#F8FAF7] text-xs"
        />
        <div className="flex flex-wrap gap-1.5 self-start sm:self-auto">
          {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setUrgencyFilter(lvl)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                urgencyFilter === lvl
                  ? lvl === 'CRITICAL'
                    ? 'bg-rose-600 text-white'
                    : 'bg-[#245B38] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {lvl === 'ALL' ? 'All Urgency' : lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Requests List */}
      {requests.filter((r) => {
        const matchesUrgency = urgencyFilter === 'ALL' || r.urgencyLevel === urgencyFilter;
        const q = searchQuery.trim().toLowerCase();
        const matchesQuery =
          !q ||
          r.title.toLowerCase().includes(q) ||
          r.deliveryAddress.toLowerCase().includes(q) ||
          r.ngoName.toLowerCase().includes(q);
        return matchesUrgency && matchesQuery;
      }).length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No emergency food requests match your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {requests
            .filter((r) => {
              const matchesUrgency = urgencyFilter === 'ALL' || r.urgencyLevel === urgencyFilter;
              const q = searchQuery.trim().toLowerCase();
              const matchesQuery =
                !q ||
                r.title.toLowerCase().includes(q) ||
                r.deliveryAddress.toLowerCase().includes(q) ||
                r.ngoName.toLowerCase().includes(q);
              return matchesUrgency && matchesQuery;
            })
            .map((req, idx) => (
            <MotionCard
              key={req.id}
              delay={idx * 0.05}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${urgencyBadge(req.urgencyLevel)}`}>
                    {req.urgencyLevel} URGENCY
                  </span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {req.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#0E4D2D]">{req.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Requested by <strong>{req.ngoName}</strong> • {req.servingsNeeded} servings ({req.foodCategory.replace('_', ' ')})
                  </p>
                </div>

                {req.description && <p className="text-xs text-slate-600 leading-relaxed">{req.description}</p>}

                <div className="text-xs text-slate-600 space-y-1 pt-2 border-t border-slate-100">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#146B3A]" />
                    {req.deliveryAddress}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#F4A340]" />
                    Needed by {new Date(req.neededBy).toLocaleString()}
                  </p>
                  {req.fulfilledByDonorName && (
                    <p className="text-emerald-700 font-semibold">Donor: {req.fulfilledByDonorName}</p>
                  )}
                  {req.assignedVolunteerName && (
                    <p className="text-indigo-700 font-semibold">Volunteer: {req.assignedVolunteerName}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {(isDonor || isAdmin) && req.status === 'OPEN' && (
                  <button
                    type="button"
                    onClick={() =>
                      handleAction(() => emergencyApi.fulfill(req.id), 'Committed to fulfilling emergency request!')
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#146B3A] hover:bg-[#0E4D2D] transition"
                  >
                    <Utensils className="w-3.5 h-3.5" />
                    Commit to Fulfill
                  </button>
                )}

                {(isVolunteer || isAdmin) && (req.status === 'FULFILLED' || req.status === 'OPEN') && (
                  <button
                    type="button"
                    onClick={() =>
                      handleAction(() => emergencyApi.acceptDelivery(req.id), 'Emergency delivery accepted!')
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#F4A340] hover:bg-amber-600 transition"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    Accept Emergency Delivery
                  </button>
                )}

                {(isVolunteer || isNgo || isAdmin) && req.status === 'VOLUNTEER_ASSIGNED' && (
                  <button
                    type="button"
                    onClick={() =>
                      handleAction(() => emergencyApi.complete(req.id), 'Emergency delivery completed (+80 pts)!')
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#0E4D2D] hover:bg-[#146B3A] transition"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark Delivered
                  </button>
                )}
              </div>
            </MotionCard>
          ))}
        </div>
      )}
    </div>
  );
};
