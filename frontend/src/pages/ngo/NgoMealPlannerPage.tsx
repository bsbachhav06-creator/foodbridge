import React, { useEffect, useState } from 'react';
import { aiApi, claimApi, donationApi } from '../../api/client';
import { ClaimResponse, DonationResponse, FoodCategory, ShelterMealPlan } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import {
  ChefHat,
  Sparkles,
  Utensils,
  Printer,
  Flame,
  ShieldAlert,
  Clock,
  CheckCircle2,
} from 'lucide-react';

export const NgoMealPlannerPage: React.FC = () => {
  const { user } = useAuth();
  const [claims, setClaims] = useState<ClaimResponse[]>([]);
  const [nearby, setNearby] = useState<DonationResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedTitle, setSelectedTitle] = useState('Community Veg Biryani & Dal Surplus');
  const [foodCategory, setFoodCategory] = useState<FoodCategory>('COOKED_FOOD');
  const [servings, setServings] = useState(80);
  const [weightKg, setWeightKg] = useState(30);
  const [vegetarian, setVegetarian] = useState(true);
  const [allergens, setAllergens] = useState('None reported');
  const [plan, setPlan] = useState<ShelterMealPlan | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const loadSources = async () => {
      try {
        const [clRes, nbRes] = await Promise.all([
          claimApi.getMy().catch(() => null),
          donationApi
            .getNearby({
              latitude: user?.organization?.latitude || 19.076,
              longitude: user?.organization?.longitude || 72.8777,
              radiusKm: 25,
            })
            .catch(() => null),
        ]);
        if (clRes?.data?.success) setClaims(clRes.data.data);
        if (nbRes?.data?.success) setNearby(nbRes.data.data.slice(0, 6));
      } finally {
        setLoading(false);
      }
    };
    loadSources();
  }, [user]);

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setGenerating(true);
    try {
      const res = await aiApi.generateMealPlan({
        title: selectedTitle,
        foodCategory,
        numberOfServings: servings,
        estimatedWeightKg: weightKg,
        vegetarian,
        allergens,
      });
      if (res.data.success) setPlan(res.data.data);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Could not generate shelter meal plan');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading shelter pantry & incoming surplus..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black/[0.08] pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#F05A0A]">
            NGO Kitchen Operations • AI Culinary Engine
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#183D29] tracking-tight mt-1">
            AI Shelter Meal Planner &amp; Nutrition Calculator
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Convert rescued food batches into balanced bulk shelter menus, scaled portion plans, and allergen-safe prep steps.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Batch Selector + Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-black/[0.08] p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#183D29]">
            <ChefHat className="w-5 h-5 text-[#F05A0A]" />
            Select Incoming / Nearby Surplus Batch
          </div>

          {(claims.length > 0 || nearby.length > 0) && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase text-slate-400">
                1-Click Import from Live Batches
              </p>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                {claims.map((c) => (
                  <button
                    key={`cl-${c.id}`}
                    type="button"
                    onClick={() => {
                      setSelectedTitle(c.donationTitle);
                      setFoodCategory(c.foodCategory);
                      setServings(c.numberOfServings);
                      setWeightKg(c.estimatedWeightKg);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[11px] font-bold text-[#245B38] text-left"
                  >
                    [Claimed] {c.donationTitle} ({c.numberOfServings})
                  </button>
                ))}
                {nearby.map((d) => (
                  <button
                    key={`nb-${d.id}`}
                    type="button"
                    onClick={() => {
                      setSelectedTitle(d.title);
                      setFoodCategory(d.foodCategory);
                      setServings(d.numberOfServings);
                      setWeightKg(d.estimatedWeightKg);
                      setVegetarian(d.vegetarian);
                      setAllergens(d.allergenInformation || 'None reported');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F8FAF7] hover:bg-orange-50 border border-slate-200 text-[11px] font-semibold text-slate-700 text-left"
                  >
                    {d.title} ({d.numberOfServings})
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleGenerate} className="space-y-4 pt-2 border-t border-slate-100 text-xs">
            <div>
              <label className="block font-bold uppercase text-slate-600 mb-1">Surplus Item / Ingredients</label>
              <input
                type="text"
                required
                value={selectedTitle}
                onChange={(e) => setSelectedTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-[#F8FAF7]"
              />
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
                  <option value="BAKERY">Bakery &amp; Bread</option>
                  <option value="FRUITS_VEGETABLES">Fruits &amp; Produce</option>
                  <option value="PACKAGED_FOOD">Packaged / Grains</option>
                </select>
              </div>
              <div>
                <label className="block font-bold uppercase text-slate-600 mb-1">Beneficiaries / Servings</label>
                <input
                  type="number"
                  min={5}
                  value={servings}
                  onChange={(e) => setServings(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-[#F8FAF7]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold uppercase text-slate-600 mb-1">Allergens</label>
                <input
                  type="text"
                  value={allergens}
                  onChange={(e) => setAllergens(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-[#F8FAF7]"
                />
              </div>
              <div className="flex items-end pb-1.5">
                <label className="inline-flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vegetarian}
                    onChange={(e) => setVegetarian(e.target.checked)}
                    className="rounded border-slate-300 text-[#245B38]"
                  />
                  100% Vegetarian Kitchen
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={generating}
              className="w-full py-3 rounded-xl bg-[#245B38] hover:bg-[#183D29] text-white font-bold shadow-sm transition inline-flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              {generating ? 'Generating Bulk Menu...' : 'Generate Shelter Meal Plan'}
            </button>
          </form>
        </div>

        {/* Right: Generated Plan */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-black/[0.08] p-6 sm:p-8 shadow-sm min-h-[380px]">
          {!plan ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-[#245B38] flex items-center justify-center">
                <Utensils className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-extrabold text-[#183D29]">Ready to Plan Bulk Shelter Servings</h3>
              <p className="text-xs text-slate-500 max-w-md">
                Pick a claimed or nearby batch on the left and click <strong>Generate Shelter Meal Plan</strong> to compute nutrition, prep time, and low-cost pairings.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#F05A0A]">
                    Scaled Kitchen Plan • {plan.dietaryLabel}
                  </span>
                  <h2 className="text-xl font-extrabold text-[#183D29] mt-0.5">{plan.recommendedDish}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">From source batch: {plan.sourceTitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8FAF7] hover:bg-slate-100 border border-slate-200 text-xs font-bold text-[#183D29] shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Prep Sheet
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-[#F8FAF7] border border-slate-200/80">
                  <span className="text-[10px] font-bold uppercase text-slate-500 flex items-center gap-1">
                    <Utensils className="w-3 h-3 text-[#245B38]" /> Target Yield
                  </span>
                  <p className="text-2xl font-extrabold text-[#183D29] mt-1 tabular-nums">{plan.scaledServings} meals</p>
                </div>
                <div className="p-4 rounded-xl bg-[#F8FAF7] border border-slate-200/80">
                  <span className="text-[10px] font-bold uppercase text-slate-500 flex items-center gap-1">
                    <Flame className="w-3 h-3 text-[#F05A0A]" /> Per Serving
                  </span>
                  <p className="text-2xl font-extrabold text-[#183D29] mt-1 tabular-nums">
                    {plan.caloriesPerServing} kcal • {plan.proteinGramsPerServing}g P
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#F8FAF7] border border-slate-200/80">
                  <span className="text-[10px] font-bold uppercase text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#245B38]" /> Prep Window
                  </span>
                  <p className="text-2xl font-extrabold text-[#F05A0A] mt-1 tabular-nums">~{plan.prepMinutes} mins</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                <div>
                  <strong>Allergen &amp; Food Safety Guidance:</strong> {plan.allergenNotes}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#183D29] mb-2.5">
                  Zero-Waste Bulk Preparation Steps
                </h3>
                <ol className="space-y-2 text-xs text-slate-700">
                  {plan.zeroWasteSteps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#F8FAF7]">
                      <span className="w-5 h-5 rounded-full bg-[#245B38] text-white font-bold flex items-center justify-center shrink-0 text-[10px]">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#183D29] mb-2">
                  Low-Cost Staple Pairings to Maximize Nutrition
                </h3>
                <div className="flex flex-wrap gap-2">
                  {plan.pairingSuggestions.map((p, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#245B38]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#F05A0A]" />
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
