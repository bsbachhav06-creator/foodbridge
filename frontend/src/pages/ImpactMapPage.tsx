import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker, Circle, Popup } from 'react-leaflet';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { dashboardApi } from '../api/client';
import { DetailedImpactResponse } from '../types';
import { MotionCard } from '../components/MotionCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import {
  Leaf,
  Utensils,
  Scale,
  Droplets,
  MapPin,
  Info,
  AlertCircle,
} from 'lucide-react';

export const ImpactMapPage: React.FC = () => {
  const [data, setData] = useState<DetailedImpactResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [layerFilter, setLayerFilter] = useState<'ALL' | 'DONATION' | 'NGO' | 'EMERGENCY'>('ALL');
  const [showHeatZones, setShowHeatZones] = useState(true);

  useEffect(() => {
    const fetchImpact = async () => {
      try {
        const res = await dashboardApi.getDetailedImpact();
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Unable to load live impact telemetry from backend.');
      } finally {
        setLoading(false);
      }
    };
    fetchImpact();
  }, []);

  if (loading) return <LoadingSpinner />;

  if (error || !data) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-amber-900">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <h2 className="font-bold text-base">Live Impact Telemetry Unavailable</h2>
            <p className="text-sm mt-1">{error || 'Start the Spring Boot backend to view live map points and metrics.'}</p>
          </div>
        </div>
      </div>
    );
  }

  const filteredPoints = data.mapPoints.filter((p) =>
    layerFilter === 'ALL' ? true : p.type === layerFilter
  );

  const chartData = Object.entries(data.categoryBreakdown || {}).map(([name, count]) => ({
    category: name.replace('_', ' '),
    donations: count,
  }));

  const markerColor = (type: string, status?: string) => {
    if (type === 'DONATION') {
      if (status === 'CLAIMED' || status === 'PICKED_UP') return '#F05A0A';
      if (status === 'DELIVERED') return '#0284c7';
      return '#245B38';
    }
    if (type === 'NGO') return '#0ea5e9';
    return '#e11d48';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#146B3A]">
            Environmental Impact &amp; Live Network Map
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0E4D2D] tracking-tight mt-1">
            FoodBridge Impact Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Real-time environmental savings, transparent calculation assumptions, and live geo-locations.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <MotionCard delay={0.05} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase text-slate-500">Food Waste Prevented</p>
              <p className="text-2xl font-extrabold text-[#0E4D2D] mt-1">
                {data.foodWastePreventedKg.toLocaleString()} kg
              </p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 text-[#146B3A]">
              <Scale className="w-6 h-6" />
            </div>
          </div>
        </MotionCard>

        <MotionCard delay={0.1} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase text-slate-500">Meals Distributed</p>
              <p className="text-2xl font-extrabold text-[#0E4D2D] mt-1">
                {data.mealsDistributed.toLocaleString()}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 text-[#F4A340]">
              <Utensils className="w-6 h-6" />
            </div>
          </div>
        </MotionCard>

        <MotionCard delay={0.15} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase text-slate-500">Est. CO₂ Avoided</p>
              <p className="text-2xl font-extrabold text-[#0E4D2D] mt-1">
                {data.co2EmissionsAvoidedKg.toLocaleString()} kg
              </p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 text-[#146B3A]">
              <Leaf className="w-6 h-6" />
            </div>
          </div>
        </MotionCard>

        <MotionCard delay={0.2} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase text-slate-500">Est. Water Saved</p>
              <p className="text-2xl font-extrabold text-[#0E4D2D] mt-1">
                {Math.round(data.waterSavedLiters).toLocaleString()} L
              </p>
            </div>
            <div className="p-3 rounded-xl bg-sky-50 text-sky-600">
              <Droplets className="w-6 h-6" />
            </div>
          </div>
        </MotionCard>
      </div>

      {/* Interactive Impact Map */}
      <MotionCard delay={0.25} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#146B3A]" />
            <h2 className="text-lg font-bold text-[#0E4D2D]">Interactive Ecosystem Map</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { key: 'ALL' as const, label: `All (${data.mapPoints.length})` },
              { key: 'DONATION' as const, label: 'Donations' },
              { key: 'NGO' as const, label: 'Verified NGOs' },
              { key: 'EMERGENCY' as const, label: 'Emergencies' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setLayerFilter(tab.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  layerFilter === tab.key
                    ? 'bg-[#245B38] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowHeatZones((h) => !h)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                showHeatZones
                  ? 'bg-orange-50 text-[#F05A0A] border-orange-200'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              {showHeatZones ? '● Zero-Waste Heat Zones ON' : '○ Heat Zones OFF'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#245B38]" /> Available Food
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F05A0A]" /> Claimed / In Transit
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0284c7]" /> Delivered / Verified NGOs
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#e11d48]" /> Urgent Hunger Zone
          </span>
        </div>

        <div className="h-[440px] w-full rounded-xl overflow-hidden border border-slate-200">
          <MapContainer center={[19.076, 72.8777]} zoom={11} className="h-full w-full">
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {showHeatZones &&
              data.mapPoints
                .filter((pt) => pt.type === 'DONATION' || pt.type === 'EMERGENCY')
                .map((pt) => (
                  <Circle
                    key={`heat-${pt.type}-${pt.id}`}
                    center={[pt.latitude, pt.longitude]}
                    radius={pt.type === 'EMERGENCY' ? 1800 : 1200}
                    pathOptions={{
                      color: pt.type === 'EMERGENCY' ? '#e11d48' : '#245B38',
                      fillColor: pt.type === 'EMERGENCY' ? '#e11d48' : '#245B38',
                      fillOpacity: 0.1,
                      weight: 1,
                    }}
                  />
                ))}
            {filteredPoints.map((pt) => (
              <CircleMarker
                key={`${pt.type}-${pt.id}`}
                center={[pt.latitude, pt.longitude]}
                radius={9}
                pathOptions={{
                  color: markerColor(pt.type, pt.status),
                  fillColor: markerColor(pt.type, pt.status),
                  fillOpacity: 0.82,
                }}
              >
                <Popup>
                  <div className="text-xs space-y-1.5 min-w-[175px]">
                    <span className="font-bold uppercase text-[10px] px-1.5 py-0.5 rounded bg-slate-100">
                      {pt.type} • {pt.status}
                    </span>
                    <p className="font-bold text-slate-900">{pt.title}</p>
                    <p className="text-slate-600">{pt.subtitle}</p>
                    {pt.type === 'DONATION' && (
                      <Link
                        to={`/donor/donations/${pt.id}`}
                        className="inline-block mt-1 px-2.5 py-1 rounded-lg bg-[#245B38] text-white text-[11px] font-bold"
                      >
                        Inspect / Claim →
                      </Link>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>
      </MotionCard>

      {/* Charts + Transparent Calculation Assumptions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <MotionCard delay={0.3} className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-base font-bold text-[#0E4D2D] mb-4">Donations by Food Category</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="donations" fill="#146B3A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </MotionCard>

        <MotionCard delay={0.35} className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#0E4D2D]">
            <Info className="w-5 h-5 text-[#F4A340]" />
            <h3 className="text-base font-bold">Transparent Calculation Assumptions</h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            All environmental metrics are computed directly from QR-verified completed deliveries using standardized estimates:
          </p>
          <ul className="space-y-2.5 text-xs text-slate-700">
            <li className="p-3 rounded-xl bg-[#F8F8F2] border border-slate-200 flex justify-between">
              <span className="font-semibold">CO₂e Factor per kg Food</span>
              <span className="font-bold text-[#0E4D2D]">{data.assumptions?.co2PerKgFoodKg ?? 2.5} kg CO₂</span>
            </li>
            <li className="p-3 rounded-xl bg-[#F8F8F2] border border-slate-200 flex justify-between">
              <span className="font-semibold">Water Footprint Factor</span>
              <span className="font-bold text-[#0E4D2D]">{data.assumptions?.waterLitersPerKgFood ?? 1000} L / kg</span>
            </li>
            <li className="p-3 rounded-xl bg-[#F8F8F2] border border-slate-200 flex justify-between">
              <span className="font-semibold">Average Meal Weight</span>
              <span className="font-bold text-[#0E4D2D]">{data.assumptions?.avgMealWeightKg ?? 0.4} kg / meal</span>
            </li>
          </ul>
        </MotionCard>
      </div>
    </div>
  );
};
