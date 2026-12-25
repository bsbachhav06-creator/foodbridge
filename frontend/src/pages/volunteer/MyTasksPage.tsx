import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { pickupApi } from '../../api/client';
import { PickupResponse } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/StatusBadge';
import { CategoryBadge } from '../../components/CategoryBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { Truck, MapPin, Building2, QrCode, Clock, CheckCircle2, Navigation, XCircle, Snowflake, Route } from 'lucide-react';
import { MapContainer, TileLayer, Polyline, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

export const MyTasksPage: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<PickupResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [available, setAvailable] = useState(user?.availableForPickup ?? true);
  const [equipment, setEquipment] = useState<string>(user?.equipmentType || 'INSULATED_BAG');
  const [equipmentSaving, setEquipmentSaving] = useState(false);

  const fetchTasks = async () => {
    try {
      const res = await pickupApi.getMy();
      if (res.data.success) {
        setTasks(res.data.data);
      }
    } catch (e) {
      console.error('Failed to fetch volunteer tasks', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleToggleAvailability = async () => {
    const next = !available;
    setAvailable(next);
    try {
      await pickupApi.updateAvailability(next);
    } catch (e) {
      console.error('Failed to update availability', e);
    }
  };

  const handleEquipmentChange = async (nextEquip: string) => {
    setEquipment(nextEquip);
    setEquipmentSaving(true);
    try {
      await pickupApi.updateEquipment(nextEquip);
    } catch (e) {
      console.error('Failed to update cold-chain equipment', e);
    } finally {
      setEquipmentSaving(false);
    }
  };

  const handleShareLocation = async (taskId: number, baseLat: number, baseLng: number) => {
    const sendUpdate = async (lat: number, lng: number) => {
      try {
        await pickupApi.updateLocation(taskId, {
          latitude: lat,
          longitude: lng,
          deliveryNotes: 'Live GPS ping from volunteer',
        });
        await fetchTasks();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Failed to update location');
      }
    };
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => sendUpdate(pos.coords.latitude, pos.coords.longitude),
        () => sendUpdate(baseLat + 0.008, baseLng + 0.008)
      );
    } else {
      await sendUpdate(baseLat + 0.008, baseLng + 0.008);
    }
  };

  const handleReject = async (taskId: number) => {
    if (!window.confirm('Release this pickup assignment back to the volunteer pool?')) return;
    try {
      await pickupApi.reject(taskId);
      await fetchTasks();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Could not reject assignment');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Pickup & Delivery Tasks
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            History of accepted transport missions and delivery confirmations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 shadow-sm">
            <Snowflake className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            <select
              aria-label="Cold-chain equipment readiness"
              value={equipment}
              disabled={equipmentSaving}
              onChange={(e) => handleEquipmentChange(e.target.value)}
              className="bg-transparent focus:outline-none text-xs font-bold text-slate-800 cursor-pointer"
            >
              <option value="NONE">No Cold Gear</option>
              <option value="INSULATED_BAG">Insulated Bag (+12 Match)</option>
              <option value="CHILLED_BOX">Chilled Ice Box (+12 Match)</option>
              <option value="REFRIGERATED_VAN">Refrigerated Van (+12 Match)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleToggleAvailability}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border transition ${
              available
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-slate-100 text-slate-600 border-slate-300'
            }`}
          >
            {available ? '● Available for Pickups' : '○ Unavailable'}
          </button>

          <Link
            to="/volunteer/scan"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-amber-500 hover:bg-amber-600 shadow-md shadow-amber-500/20 transition"
          >
            <QrCode className="w-4 h-4" />
            Open QR Scanner
          </Link>
        </div>
      </div>

      {!loading && (() => {
        const activeTasks = tasks.filter(
          (t) => (t.status === 'ACCEPTED' || t.status === 'PICKED_UP') && t.pickupLatitude && t.pickupLongitude
        );
        if (activeTasks.length === 0) return null;

        const primary = activeTasks[0];
        const pickupPos: [number, number] = [primary.pickupLatitude, primary.pickupLongitude];
        const dropoffPos: [number, number] = [
          primary.deliveryLatitude ?? primary.pickupLatitude + 0.015,
          primary.deliveryLongitude ?? primary.pickupLongitude + 0.015,
        ];
        const volPos: [number, number] | null =
          primary.volunteerLatitude && primary.volunteerLongitude
            ? [primary.volunteerLatitude, primary.volunteerLongitude]
            : null;

        const routePoints: [number, number][] = [];
        if (volPos) routePoints.push(volPos);
        activeTasks.forEach((t) => {
          if (t.status === 'ACCEPTED') {
            routePoints.push([t.pickupLatitude, t.pickupLongitude]);
          }
          routePoints.push([
            t.deliveryLatitude ?? t.pickupLatitude + 0.015,
            t.deliveryLongitude ?? t.pickupLongitude + 0.015,
          ]);
        });

        return (
          <div className="bg-white rounded-2xl border border-black/[0.08] shadow-sm overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#245B38] text-white flex items-center justify-center shrink-0">
                  <Route className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#183D29]">
                    Multi-Batch &ldquo;Milk Run&rdquo; Route Optimizer ({activeTasks.length} active stop{activeTasks.length > 1 ? 's' : ''})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Next Leg: {primary.donorName} → {primary.ngoName}
                    {primary.estimatedArrivalMinutes != null ? ` • ETA ~${primary.estimatedArrivalMinutes} mins` : ''}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-[#245B38] border border-emerald-200 self-start sm:self-auto">
                <Navigation className="w-3 h-3" />
                {primary.distanceKm ? `${primary.distanceKm.toFixed(1)} km leg` : 'Live Route Active'}
              </span>
            </div>

            <div className="h-64 w-full relative z-0">
              <MapContainer center={pickupPos} zoom={13} scrollWheelZoom={false} className="h-full w-full">
                <TileLayer
                  attribution="&copy; OpenStreetMap contributors"
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Polyline positions={routePoints} pathOptions={{ color: '#F05A0A', weight: 4, dashArray: '8 6' }} />
                {volPos && (
                  <CircleMarker center={volPos} radius={8} pathOptions={{ color: '#0284c7', fillColor: '#38bdf8', fillOpacity: 0.9 }}>
                    <Popup>
                      <strong>Your Live GPS</strong>
                      <br />
                      Volunteer Position
                    </Popup>
                  </CircleMarker>
                )}
                {activeTasks.map((t, idx) => (
                  <React.Fragment key={t.id}>
                    <CircleMarker center={[t.pickupLatitude, t.pickupLongitude]} radius={9} pathOptions={{ color: '#c2410c', fillColor: '#F05A0A', fillOpacity: 0.9 }}>
                      <Popup>
                        <strong>Pickup #{idx + 1}: {t.donorName}</strong>
                        <br />
                        {t.donationTitle} ({t.pickupAddress})
                      </Popup>
                    </CircleMarker>
                    <CircleMarker
                      center={[t.deliveryLatitude ?? dropoffPos[0], t.deliveryLongitude ?? dropoffPos[1]]}
                      radius={9}
                      pathOptions={{ color: '#183D29', fillColor: '#245B38', fillOpacity: 0.9 }}
                    >
                      <Popup>
                        <strong>Drop-off #{idx + 1}: {t.ngoName}</strong>
                        <br />
                        {t.deliveryAddress || 'Verified Shelter'}
                      </Popup>
                    </CircleMarker>
                  </React.Fragment>
                ))}
              </MapContainer>
            </div>
          </div>
        );
      })()}

      {loading ? (
        <LoadingSpinner message="Loading your tasks..." />
      ) : tasks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-4 flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <StatusBadge status={t.status} />
                  <span className="text-[11px] text-slate-400">
                    {t.acceptedAt ? new Date(t.acceptedAt).toLocaleDateString() : ''}
                  </span>
                </div>

                <div>
                  <CategoryBadge category={t.foodCategory} />
                  <h3 className="text-base font-bold text-slate-900 mt-2 line-clamp-1">
                    {t.donationTitle}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    <strong>{t.numberOfServings}</strong> servings ({t.estimatedWeightKg} kg)
                  </p>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">From Donor</span>
                      <p className="font-semibold text-slate-800">{t.donorName}</p>
                      <p className="text-slate-500 line-clamp-1">{t.pickupAddress}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Building2 className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">To Shelter</span>
                      <p className="font-semibold text-slate-800">{t.ngoName}</p>
                      <p className="text-slate-500 line-clamp-1">{t.deliveryAddress || 'Address on record'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 5-Stage Delivery Progress Bar */}
              {(() => {
                const stages = [
                  'Request Accepted',
                  'Pickup Started',
                  'Food Collected',
                  'On The Way',
                  'Delivered',
                ];
                const activeIdx =
                  t.status === 'DELIVERED'
                    ? 4
                    : t.status === 'PICKED_UP'
                    ? t.volunteerLatitude
                      ? 3
                      : 2
                    : t.volunteerLatitude
                    ? 1
                    : 0;
                return (
                  <div className="pt-2 space-y-1.5">
                    <div className="flex justify-between text-[10px] font-bold text-slate-500">
                      <span>{stages[activeIdx]}</span>
                      <span className="text-[#245B38] tabular-nums">{activeIdx + 1} / 5</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1">
                      {stages.map((st, idx) => (
                        <div
                          key={st}
                          title={st}
                          className={`h-1.5 rounded-full transition-all ${
                            idx <= activeIdx ? 'bg-[#245B38]' : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Action */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                {t.estimatedArrivalMinutes !== undefined && t.estimatedArrivalMinutes !== null && (
                  <p className="text-[11px] font-bold text-[#146B3A] flex items-center gap-1">
                    <Navigation className="w-3.5 h-3.5" />
                    Live ETA: ~{t.estimatedArrivalMinutes} mins
                  </p>
                )}

                {t.status === 'ACCEPTED' ? (
                  <div className="space-y-2">
                    <Link
                      to="/volunteer/scan"
                      className="w-full py-2 px-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      <QrCode className="w-4 h-4" />
                      Scan Donor Pickup QR
                    </Link>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleShareLocation(t.id, t.pickupLatitude, t.pickupLongitude)}
                        className="py-1.5 px-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-[11px] font-bold hover:bg-emerald-100 transition"
                      >
                        Share Live GPS
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReject(t.id)}
                        className="py-1.5 px-2 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-[11px] font-bold hover:bg-rose-100 transition inline-flex items-center justify-center gap-1"
                      >
                        <XCircle className="w-3 h-3" />
                        Reject
                      </button>
                    </div>
                  </div>
                ) : t.status === 'PICKED_UP' ? (
                  <div className="space-y-2">
                    <Link
                      to="/volunteer/scan"
                      className="w-full py-2 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      <QrCode className="w-4 h-4" />
                      Scan NGO Delivery QR
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleShareLocation(t.id, t.deliveryLatitude || t.pickupLatitude, t.deliveryLongitude || t.pickupLongitude)}
                      className="w-full py-1.5 px-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-[11px] font-bold hover:bg-emerald-100 transition"
                    >
                      Update Live Delivery GPS
                    </button>
                  </div>
                ) : (
                  <div className="text-xs text-emerald-700 font-semibold flex items-center justify-center gap-1 py-1">
                    <CheckCircle2 className="w-4 h-4" />
                    Delivered & Verified
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No tasks accepted yet"
          description="Find surplus food donations waiting for transport and accept a task."
          actionText="Browse Available Tasks"
          onAction={() => window.location.assign('/volunteer/available')}
        />
      )}
    </div>
  );
};
