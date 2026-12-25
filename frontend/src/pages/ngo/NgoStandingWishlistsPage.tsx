import React, { useEffect, useState } from 'react';
import { emergencyApi } from '../../api/client';
import { EmergencyRequestResponse, FoodCategory, UrgencyLevel } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import {
  BellRing,
  PlusCircle,
  Users,
  Clock,
  CheckCircle2,
  MapPin,
  Sparkles,
} from 'lucide-react';

const STANDING_TEMPLATES: {
  label: string;
  title: string;
  category: FoodCategory;
  servings: number;
  urgency: UrgencyLevel;
  notes: string;
}[] = [
  {
    label: 'Daily Night Shelter Dinner',
    title: 'Standing Wishlist: Evening Night Shelter Hot Meals',
    category: 'COOKED_FOOD',
    servings: 90,
    urgency: 'HIGH',
    notes: 'Recurring 8:00 PM shelter dinner service. Vegetarian hot meals preferred.',
  },
  {
    label: 'School Morning Breakfast',
    title: 'Standing Wishlist: Morning Community School Bakery & Fruit Pack',
    category: 'BAKERY',
    servings: 60,
    urgency: 'HIGH',
    notes: 'Required before 8:30 AM for primary school nutrition program.',
  },
  {
    label: 'Senior Care Soft Nutrition',
    title: 'Standing Wishlist: Senior Care Khichdi / Dal & Soft Bread',
    category: 'COOKED_FOOD',
    servings: 45,
    urgency: 'MEDIUM',
    notes: 'Low-spice warm meals for elderly care home residents.',
  },
  {
    label: 'Urgent Monsoon Relief',
    title: 'CRITICAL: Immediate Dry Ration & Cooked Meal Packets',
    category: 'PACKAGED_FOOD',
    servings: 150,
    urgency: 'CRITICAL',
    notes: 'Emergency surge at transit relief camp; volunteers ready to receive.',
  },
];

export const NgoStandingWishlistsPage: React.FC = () => {
  const { user, isNgoVerified } = useAuth();
  const [requests, setRequests] = useState<EmergencyRequestResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [foodCategory, setFoodCategory] = useState<FoodCategory>('COOKED_FOOD');
  const [servingsNeeded, setServingsNeeded] = useState(75);
  const [urgencyLevel, setUrgencyLevel] = useState<UrgencyLevel>('HIGH');
  const [hoursUntilNeeded, setHoursUntilNeeded] = useState(6);
  const [deliveryAddress, setDeliveryAddress] = useState(
    user?.organization?.address || 'Hope Food Bank Foundation, Dadar West, Mumbai'
  );
  const [description, setDescription] = useState('');

  const loadData = async () => {
    try {
      const res = await emergencyApi.getAll();
      if (res.data.success) setRequests(res.data.data);
    } catch (e) {
      console.error('Failed to load NGO wishlists', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await emergencyApi.create({
        title,
        foodCategory,
        servingsNeeded,
        urgencyLevel,
        description,
        deliveryAddress,
        hoursUntilNeeded,
      });
      if (res.data.success) {
        setMsg('Standing wishlist published live to nearby donors and volunteers!');
        setTitle('');
        setDescription('');
        loadData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Only verified NGOs can publish standing wishlists');
    }
  };

  const handleComplete = async (id: number) => {
    try {
      await emergencyApi.complete(id);
      setMsg('Marked request as received & completed!');
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Could not update status');
    }
  };

  if (loading) return <LoadingSpinner message="Loading NGO standing wishlists..." />;

  const myOrgName = user?.organization?.organizationName;
  const myRequests = requests.filter(
    (r) => !myOrgName || r.ngoName === myOrgName || r.ngoName === user?.fullName
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-black/[0.08] pb-5">
        <span className="text-xs font-bold uppercase tracking-wider text-[#F05A0A]">
          Reverse Demand Matching • NGO Wishlists
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#183D29] tracking-tight mt-1">
          Standing Food Wishlists &amp; Beneficiary Demand
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Publish recurring shelter meal requirements so nearby donors and restaurants can match surplus directly to your beneficiary headcount.
        </p>
      </div>

      {msg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#245B38] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Publish Wishlist Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-black/[0.08] p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#183D29]">
            <Sparkles className="w-4 h-4 text-[#F05A0A]" />
            Quick Standing Order Templates
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {STANDING_TEMPLATES.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => {
                  setTitle(tpl.title);
                  setFoodCategory(tpl.category);
                  setServingsNeeded(tpl.servings);
                  setUrgencyLevel(tpl.urgency);
                  setDescription(tpl.notes);
                }}
                className="p-2.5 rounded-xl bg-[#F8FAF7] hover:bg-emerald-50 border border-slate-200 text-left text-[11px] font-bold text-[#183D29] transition"
              >
                + {tpl.label} ({tpl.servings})
              </button>
            ))}
          </div>

          <form onSubmit={handlePublish} className="space-y-3 pt-2 border-t border-slate-100 text-xs">
            <div>
              <label className="block font-bold uppercase text-slate-600 mb-1">Requirement Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 90 Vegetarian Dinner Packets Needed"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-[#F8FAF7]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold uppercase text-slate-600 mb-1">Beneficiaries</label>
                <input
                  type="number"
                  min={5}
                  required
                  value={servingsNeeded}
                  onChange={(e) => setServingsNeeded(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-[#F8FAF7]"
                />
              </div>
              <div>
                <label className="block font-bold uppercase text-slate-600 mb-1">Urgency</label>
                <select
                  value={urgencyLevel}
                  onChange={(e) => setUrgencyLevel(e.target.value as UrgencyLevel)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-[#F8FAF7]"
                >
                  <option value="CRITICAL">CRITICAL (Immediate)</option>
                  <option value="HIGH">HIGH (Today)</option>
                  <option value="MEDIUM">MEDIUM (Standing)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold uppercase text-slate-600 mb-1">Category</label>
                <select
                  value={foodCategory}
                  onChange={(e) => setFoodCategory(e.target.value as FoodCategory)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-[#F8FAF7]"
                >
                  <option value="COOKED_FOOD">Cooked Meals</option>
                  <option value="BAKERY">Bakery</option>
                  <option value="PACKAGED_FOOD">Packaged / Rations</option>
                  <option value="FRUITS_VEGETABLES">Produce</option>
                </select>
              </div>
              <div>
                <label className="block font-bold uppercase text-slate-600 mb-1">Window (Hours)</label>
                <input
                  type="number"
                  min={1}
                  max={72}
                  value={hoursUntilNeeded}
                  onChange={(e) => setHoursUntilNeeded(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-[#F8FAF7]"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold uppercase text-slate-600 mb-1">Shelter Drop-Off Address</label>
              <input
                type="text"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-[#F8FAF7]"
              />
            </div>

            <div>
              <label className="block font-bold uppercase text-slate-600 mb-1">Dietary &amp; Gate Notes</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Vegetarian preferred, contact shelter coordinator at Gate 1"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-[#F8FAF7]"
              />
            </div>

            <button
              type="submit"
              disabled={!isNgoVerified}
              className="w-full py-3 rounded-xl bg-[#F05A0A] hover:bg-[#d94e07] text-white font-bold shadow-sm transition disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              {isNgoVerified ? 'Broadcast NGO Wishlist Live' : 'Pending Admin NGO Verification'}
            </button>
          </form>
        </div>

        {/* Right: Active Shelter Requests */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#183D29] flex items-center gap-2">
              <BellRing className="w-4 h-4 text-[#F05A0A]" />
              Active Shelter Wishlists &amp; Emergency Requests ({myRequests.length})
            </h2>
          </div>

          <div className="space-y-3">
            {myRequests.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-2xl border border-black/[0.08] p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        req.urgencyLevel === 'CRITICAL'
                          ? 'bg-rose-100 text-rose-800'
                          : req.urgencyLevel === 'HIGH'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {req.urgencyLevel}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                      {req.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#18251D]">{req.title}</h3>
                  <p className="text-xs text-slate-600">{req.description}</p>
                  <div className="flex flex-wrap gap-4 text-[11px] text-slate-500 pt-1">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#245B38] tabular-nums">
                      <Users className="w-3.5 h-3.5" /> {req.servingsNeeded} beneficiaries
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#F05A0A]" /> {req.deliveryAddress}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5" /> By{' '}
                      {new Date(req.neededBy).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                {req.status !== 'DELIVERED' && req.status !== 'CANCELLED' && (
                  <button
                    type="button"
                    onClick={() => handleComplete(req.id)}
                    className="px-4 py-2 rounded-xl bg-[#245B38] hover:bg-[#183D29] text-white text-xs font-bold shrink-0 transition"
                  >
                    Confirm Received
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
