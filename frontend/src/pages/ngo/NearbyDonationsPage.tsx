import React, { useState, useEffect } from 'react';
import { donationApi, claimApi, aiApi } from '../../api/client';
import { DonationResponse, FoodCategory, ShelterMealPlan } from '../../types';
import { ElasticSlider } from '../../components/reactbits/ElasticSlider';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/StatusBadge';
import { CategoryBadge } from '../../components/CategoryBadge';
import { ExpireFoodAlert } from '../../components/ExpireFoodAlert';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import {
  MapPin,
  List,
  Map as MapIcon,
  SlidersHorizontal,
  Clock,
  Utensils,
  CheckCircle2,
  AlertTriangle,
  Building2,
  ShieldCheck,
  ChefHat,
  Sparkles,
  X,
  Zap,
  Split,
} from 'lucide-react';

// Custom Leaflet Marker Icon using standard SVG pins to avoid asset load bugs
const customMarkerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export const NearbyDonationsPage: React.FC = () => {
  const { user, isNgoVerified } = useAuth();
  const [donations, setDonations] = useState<DonationResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  // Center around user's registered organization coordinates, or default Mumbai
  const defaultLat = user?.organization?.latitude || 19.0760;
  const defaultLng = user?.organization?.longitude || 72.8777;

  const [radiusKm, setRadiusKm] = useState<number>(10.0);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [claimingId, setClaimingId] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mealPlan, setMealPlan] = useState<ShelterMealPlan | null>(null);
  const [mealPlanLoading, setMealPlanLoading] = useState(false);

  const handleOpenMealPlan = async (d: DonationResponse) => {
    setMealPlanLoading(true);
    setMealPlan(null);
    try {
      const res = await aiApi.generateMealPlan({
        title: d.title,
        foodCategory: d.foodCategory,
        numberOfServings: d.numberOfServings,
        estimatedWeightKg: d.estimatedWeightKg,
        vegetarian: d.vegetarian,
        allergens: d.allergenInformation,
      });
      if (res.data.success) setMealPlan(res.data.data);
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Failed to generate AI shelter meal plan');
    } finally {
      setMealPlanLoading(false);
    }
  };

  const handleSplitClaim = async (d: DonationResponse) => {
    if (!isNgoVerified) {
      alert('Your NGO account is awaiting admin approval.');
      return;
    }
    const raw = window.prompt(
      `Split-Batch Claim: How many servings does your shelter need out of ${d.numberOfServings}?`,
      String(Math.max(10, Math.floor(d.numberOfServings / 2)))
    );
    if (!raw) return;
    const count = Number(raw);
    if (!Number.isFinite(count) || count <= 0) return;

    setClaimingId(d.id);
    setSuccessMessage(null);
    setErrorMessage(null);
    try {
      const res = await claimApi.splitClaim(d.id, count);
      if (res.data.success) {
        setSuccessMessage(`Split-claimed ${count} servings! Remaining servings stay available for other NGOs.`);
        fetchNearby();
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Failed to split-claim batch');
    } finally {
      setClaimingId(null);
    }
  };

  const fetchNearby = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await donationApi.getNearby({
        latitude: defaultLat,
        longitude: defaultLng,
        radiusKm,
      });
      if (res.data.success) {
        setDonations(res.data.data);
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Failed to search nearby donations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNearby();
  }, [radiusKm]);

  const handleClaim = async (donationId: number) => {
    if (!isNgoVerified) {
      alert('Your NGO account is awaiting admin approval. You cannot claim food until verified.');
      return;
    }

    if (!window.confirm('Do you want to confirm this surplus food claim for your shelter?')) return;

    setClaimingId(donationId);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const res = await claimApi.claim(donationId);
      if (res.data.success) {
        setSuccessMessage(`Donation claimed successfully! A volunteer driver will be assigned for pickup.`);
        fetchNearby();
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Failed to claim donation');
    } finally {
      setClaimingId(null);
    }
  };

  const filtered = donations.filter((d) => {
    return categoryFilter === 'ALL' || d.foodCategory === categoryFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <ExpireFoodAlert donations={donations} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Nearby Available Food Surplus
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time Haversine geolocation lookup within {radiusKm} km of your shelter.
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              viewMode === 'list'
                ? 'bg-white text-emerald-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="w-4 h-4" />
            List View
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              viewMode === 'map'
                ? 'bg-white text-emerald-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapIcon className="w-4 h-4" />
            OpenStreetMap View
          </button>
        </div>
      </div>

      {/* Verification Warning if NGO not verified */}
      {!isNgoVerified && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 space-y-1">
            <p className="font-bold">NGO Verification Pending</p>
            <p>
              Your NGO account has not been approved by an administrator yet. You can inspect nearby donations, but claiming is disabled until verified.
            </p>
          </div>
        </div>
      )}

      {/* Success / Error Alerts */}
      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center">
        {/* Radius Filter with ElasticSlider */}
        <div className="flex items-center gap-3 w-full sm:w-80">
          <span className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1 shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#245B38]" /> Radius:
          </span>
          <div className="flex-1">
            <ElasticSlider
              min={5}
              max={50}
              step={5}
              value={radiusKm}
              onChange={(val) => setRadiusKm(val)}
              ariaLabel="Search radius in km"
            />
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#245B38] text-white text-xs font-extrabold tabular-nums shrink-0">
            {radiusKm} km
          </span>
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'ALL', label: 'All Categories' },
            { id: 'COOKED_FOOD', label: 'Cooked Meals' },
            { id: 'BAKERY', label: 'Bakery' },
            { id: 'PACKAGED_FOOD', label: 'Packaged' },
            { id: 'FRUITS_VEGETABLES', label: 'Produce' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                categoryFilter === cat.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area: Map View vs List View */}
      {loading ? (
        <LoadingSpinner message="Searching nearby donations..." />
      ) : viewMode === 'map' ? (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden p-3 h-[550px] relative">
          <MapContainer
            center={[defaultLat, defaultLng]}
            zoom={12}
            scrollWheelZoom={false}
            className="w-full h-full rounded-xl"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Marker for NGO Center */}
            <Marker position={[defaultLat, defaultLng]} icon={customMarkerIcon}>
              <Popup>
                <div className="p-1 space-y-1">
                  <p className="font-bold text-slate-900 text-xs">📍 Your NGO Shelter Center</p>
                  <p className="text-[11px] text-slate-500">{user?.organization?.organizationName || 'Shelter Base'}</p>
                </div>
              </Popup>
            </Marker>

            {/* Markers for Donations */}
            {filtered.map((d) => (
              <Marker key={d.id} position={[d.latitude, d.longitude]} icon={customMarkerIcon}>
                <Popup>
                  <div className="p-2 space-y-2 max-w-[220px]">
                    <div className="flex items-center gap-1.5">
                      <CategoryBadge category={d.foodCategory} vegetarian={d.vegetarian} />
                    </div>
                    <h4 className="font-bold text-slate-900 text-xs">{d.title}</h4>
                    <p className="text-[11px] text-slate-600">
                      <strong>{d.numberOfServings}</strong> servings ({d.estimatedWeightKg} kg)
                    </p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-600" />
                      Expires: {new Date(d.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    {d.distanceKm !== undefined && (
                      <p className="text-[11px] font-bold text-emerald-700">
                        📍 {d.distanceKm} km away
                      </p>
                    )}
                    <button
                      onClick={() => handleClaim(d.id)}
                      disabled={!isNgoVerified || claimingId === d.id}
                      className="w-full mt-1 py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition disabled:opacity-50"
                    >
                      {claimingId === d.id ? 'Claiming...' : 'Claim This Food'}
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((d) => (
            <div
              key={d.id}
              className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div className="h-44 bg-slate-100 relative">
                {d.imagePath ? (
                  <img
                    src={`${import.meta.env.VITE_API_BASE_URL || ''}${d.imagePath}`}
                    alt={d.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-emerald-50/50 text-emerald-600">
                    <Utensils className="w-10 h-10 opacity-30" />
                  </div>
                )}
                {d.distanceKm !== undefined && (
                  <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-bold text-slate-800 shadow-sm border border-slate-200 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-600" />
                    {d.distanceKm} km away
                  </div>
                )}
                {new Date(d.expiresAt).getTime() - Date.now() <= 90 * 60000 && (
                  <div className="absolute top-3 left-3 bg-[#F05A0A] text-white px-2.5 py-1 rounded-full text-[10px] font-extrabold shadow-sm flex items-center gap-1 animate-pulse">
                    <Zap className="w-3 h-3" />
                    FLASH RESCUE (&lt;90m)
                  </div>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <CategoryBadge category={d.foodCategory} vegetarian={d.vegetarian} />
                  <h3 className="text-base font-bold text-slate-900 mt-2 line-clamp-1">{d.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                    {d.description || 'Surplus meal available from verified kitchen.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Servings / Weight:</span>
                    <span className="font-semibold text-slate-800">
                      {d.numberOfServings} meals ({d.estimatedWeightKg} kg)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Donor:</span>
                    <span className="font-medium text-slate-700 truncate max-w-[160px]">
                      {d.donorOrganizationName || d.donorName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Pickup Expiry:</span>
                    <span className="font-bold text-amber-700 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(d.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => handleOpenMealPlan(d)}
                    className="py-2 px-3 bg-[#F8FAF7] hover:bg-amber-50 text-[#245B38] border border-slate-200 rounded-xl text-xs font-bold transition inline-flex items-center justify-center gap-1"
                    title="Generate AI Bulk Shelter Meal Plan"
                  >
                    <ChefHat className="w-3.5 h-3.5 text-[#F05A0A]" />
                    Meal Plan
                  </button>
                  {d.numberOfServings >= 40 && (
                    <button
                      type="button"
                      onClick={() => handleSplitClaim(d)}
                      disabled={!isNgoVerified || claimingId === d.id}
                      className="py-2 px-3 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-bold transition inline-flex items-center justify-center gap-1 disabled:opacity-50"
                      title="Claim a partial serving batch"
                    >
                      <Split className="w-3.5 h-3.5 text-[#F05A0A]" />
                      Split
                    </button>
                  )}
                  <button
                    onClick={() => handleClaim(d.id)}
                    disabled={!isNgoVerified || claimingId === d.id}
                    className="flex-1 py-2.5 px-4 bg-[#245B38] hover:bg-[#183D29] text-white rounded-xl text-xs font-bold shadow-sm transition disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    {claimingId === d.id ? (
                      'Claiming...'
                    ) : !isNgoVerified ? (
                      'Pending Verification'
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Claim All
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No available surplus food nearby"
          description={`No donations found within ${radiusKm} km. Try increasing the search radius.`}
          actionText="Expand to 25 km"
          onAction={() => setRadiusKm(25)}
        />
      )}

      {/* AI Shelter Meal Planner Modal */}
      {(mealPlanLoading || mealPlan) && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#245B38] text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#F05A0A]">
                    AI Shelter Meal-Stretching Planner
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {mealPlanLoading ? 'Designing bulk shelter menu...' : mealPlan?.recommendedDish}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMealPlan(null);
                  setMealPlanLoading(false);
                }}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {mealPlanLoading ? (
              <LoadingSpinner message="Calculating bulk nutrition & zero-waste prep steps..." />
            ) : (
              mealPlan && (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="p-3 rounded-xl bg-[#F8FAF7] border border-slate-200/80">
                      <span className="text-slate-400 font-bold block text-[10px] uppercase">Scaled Yield</span>
                      <span className="text-base font-extrabold text-[#245B38] tabular-nums">{mealPlan.scaledServings} meals</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F8FAF7] border border-slate-200/80">
                      <span className="text-slate-400 font-bold block text-[10px] uppercase">Nutrition</span>
                      <span className="text-base font-extrabold text-[#245B38] tabular-nums">
                        {mealPlan.caloriesPerServing} kcal / {mealPlan.proteinGramsPerServing}g P
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F8FAF7] border border-slate-200/80">
                      <span className="text-slate-400 font-bold block text-[10px] uppercase">Prep Time</span>
                      <span className="text-base font-extrabold text-[#F05A0A] tabular-nums">~{mealPlan.prepMinutes} mins</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                    <strong>Allergen &amp; Dietary Note ({mealPlan.dietaryLabel}):</strong> {mealPlan.allergenNotes}
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900 mb-2 uppercase tracking-wider text-[11px]">
                      Zero-Waste Bulk Kitchen Steps
                    </h4>
                    <ol className="space-y-1.5 list-decimal list-inside text-slate-700">
                      {mealPlan.zeroWasteSteps.map((step, i) => (
                        <li key={i} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900 mb-2 uppercase tracking-wider text-[11px]">
                      Low-Cost Staple Pairings to Stretch Nutrition
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {mealPlan.pairingSuggestions.map((pair, i) => (
                        <span
                          key={i}
                          className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold"
                        >
                          + {pair}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};
