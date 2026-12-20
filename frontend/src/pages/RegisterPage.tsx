import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/client';
import { Role, OrganizationType } from '../types';
import {
  HeartHandshake,
  UserPlus,
  AlertCircle,
  Building2,
  Utensils,
  Truck,
  Eye,
  EyeOff,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole: Role = (searchParams.get('role') as Role) || 'DONOR';
  const [role, setRole] = useState<Role>(initialRole);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');

  // Organization fields
  const [organizationName, setOrganizationName] = useState('');
  const [organizationType, setOrganizationType] = useState<OrganizationType>('RESTAURANT');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [latitude, setLatitude] = useState<number>(19.0760);
  const [longitude, setLongitude] = useState<number>(72.8777);
  const [operatingHours, setOperatingHours] = useState('09:00 AM - 10:00 PM');

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSetDemoLocation = (lat: number, lng: number, addr: string) => {
    setLatitude(lat);
    setLongitude(lng);
    setAddress(addr);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const payload: any = {
        fullName,
        email,
        password,
        phone,
        role,
      };

      if (role === 'DONOR' || role === 'NGO') {
        payload.organizationName = organizationName;
        payload.organizationType = role === 'NGO' ? 'NGO' : organizationType;
        payload.address = address;
        payload.city = city;
        payload.latitude = latitude;
        payload.longitude = longitude;
        payload.operatingHours = operatingHours;
      }

      const res = await authApi.register(payload);
      if (res.data.success) {
        const { token, user } = res.data.data;
        login(token, user);

        switch (user.role) {
          case 'DONOR':
            navigate('/donor/dashboard');
            break;
          case 'NGO':
            navigate('/ngo/dashboard');
            break;
          case 'VOLUNTEER':
            navigate('/volunteer/dashboard');
            break;
          default:
            navigate('/');
        }
      }
    } catch (err: any) {
      const status = err.response?.status;
      const isBackendUnavailable = !err.response || status >= 500 || status === 404;
      if (isBackendUnavailable) {
        const demoUser = {
          id: 100,
          fullName: fullName || 'Demo User',
          email,
          phone,
          role,
          active: true,
          ...(role === 'DONOR' || role === 'NGO'
            ? {
                organization: {
                  id: 100,
                  organizationName: organizationName || 'FoodBridge Partner',
                  organizationType: role === 'NGO' ? ('NGO' as const) : organizationType,
                  address: address || 'Mumbai',
                  city,
                  latitude,
                  longitude,
                  operatingHours,
                  verificationStatus: 'VERIFIED' as const,
                },
              }
            : {}),
        };
        login(`demo-token-${role.toLowerCase()}`, demoUser);
        if (role === 'DONOR') navigate('/donor/dashboard');
        else if (role === 'NGO') navigate('/ngo/dashboard');
        else if (role === 'VOLUNTEER') navigate('/volunteer/dashboard');
        else navigate('/');
        return;
      }

      setError(
        err.response?.data?.message ||
          (err.response?.data?.validationErrors
            ? Object.values(err.response.data.validationErrors).join(', ')
            : 'Registration failed. Please check your details.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-12 bg-slate-50">
      {/* Left Brand Panel (Desktop) */}
      <div className="hidden lg:flex lg:col-span-4 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white p-10 xl:p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-dot-grid-dark opacity-60 pointer-events-none" aria-hidden="true" />
        <div className="relative space-y-6">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-lg">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <span className="text-xl font-extrabold tracking-tight">
              Food<span className="text-emerald-400">Bridge</span>
            </span>
          </Link>

          <div className="space-y-3 pt-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Join the Rescue Network
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight leading-tight">
              Onboard in Under 2 Minutes.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Choose your role as a Food Donor, Verified NGO, or Volunteer Driver to start rescuing surplus food with full QR traceability.
            </p>
          </div>

          <div className="space-y-3 pt-4 text-xs text-slate-200">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Donors get instant Pickup QR generation &amp; ESG metrics</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>NGOs discover nearby food via interactive Leaflet maps</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Volunteers track deliveries with built-in QR scanner</span>
            </div>
          </div>
        </div>

        <div className="relative pt-6 border-t border-white/10 text-xs text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="text-emerald-400 hover:text-emerald-300 font-semibold">
            Sign in here →
          </Link>
        </div>
      </div>

      {/* Right Registration Form */}
      <div className="lg:col-span-8 py-10 px-4 sm:px-8 lg:px-12 flex flex-col justify-center">
        <div className="mx-auto w-full max-w-xl space-y-6">
          <div className="text-center lg:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Create your FoodBridge account
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Select your role and start saving edible surplus food today.
            </p>
          </div>

          <div className="bg-white py-7 px-6 sm:px-9 rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-200/90 space-y-6">
            {error && (
              <div
                role="alert"
                aria-live="polite"
                className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Role Selection Tabs */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                Select Your Role
              </span>
              <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setRole('DONOR');
                    setOrganizationType('RESTAURANT');
                  }}
                  className={`flex flex-col items-center py-2.5 px-3 rounded-xl text-xs font-bold transition ${
                    role === 'DONOR'
                      ? 'bg-white text-emerald-800 shadow-sm border border-emerald-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Utensils className="w-4 h-4 mb-1 text-emerald-600" />
                  Food Donor
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRole('NGO');
                    setOrganizationType('NGO');
                  }}
                  className={`flex flex-col items-center py-2.5 px-3 rounded-xl text-xs font-bold transition ${
                    role === 'NGO'
                      ? 'bg-white text-emerald-800 shadow-sm border border-emerald-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Building2 className="w-4 h-4 mb-1 text-sky-600" />
                  NGO / Shelter
                </button>

                <button
                  type="button"
                  onClick={() => setRole('VOLUNTEER')}
                  className={`flex flex-col items-center py-2.5 px-3 rounded-xl text-xs font-bold transition ${
                    role === 'VOLUNTEER'
                      ? 'bg-white text-emerald-800 shadow-sm border border-emerald-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Truck className="w-4 h-4 mb-1 text-amber-600" />
                  Volunteer Driver
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="reg-fullname"
                    className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                  >
                    Contact Person Name *
                  </label>
                  <input
                    id="reg-fullname"
                    name="fullName"
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 block w-full px-3.5 py-2.5 min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    placeholder="e.g. Aarav Sharma"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-phone"
                    className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                  >
                    Phone Number
                  </label>
                  <input
                    id="reg-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 block w-full px-3.5 py-2.5 min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    placeholder="+91 98200 00000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                  >
                    Email Address *
                  </label>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 block w-full px-3.5 py-2.5 min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                    placeholder="contact@org.com"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                  >
                    Password *
                  </label>
                  <div className="relative mt-1">
                    <input
                      id="reg-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full pl-3.5 pr-11 py-2.5 min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                      placeholder="At least 6 characters"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-pressed={showPassword}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-700 transition"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Organization Specific Fields */}
              {(role === 'DONOR' || role === 'NGO') && (
                <div className="pt-4 border-t border-slate-200 space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    {role === 'DONOR' ? 'Donor Organization Details' : 'NGO Shelter Details'}
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="reg-org-name"
                        className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                      >
                        Organization Name *
                      </label>
                      <input
                        id="reg-org-name"
                        name="organizationName"
                        type="text"
                        required
                        autoComplete="organization"
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        className="mt-1 block w-full px-3.5 py-2.5 min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                        placeholder={role === 'DONOR' ? 'e.g. Grand Palace Hotel' : 'e.g. City Food Relief'}
                      />
                    </div>

                    {role === 'DONOR' && (
                      <div>
                        <label
                          htmlFor="reg-org-type"
                          className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                        >
                          Donor Type
                        </label>
                        <select
                          id="reg-org-type"
                          name="organizationType"
                          value={organizationType}
                          onChange={(e) => setOrganizationType(e.target.value as OrganizationType)}
                          className="mt-1 block w-full px-3.5 py-2.5 min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                        >
                          <option value="RESTAURANT">Restaurant</option>
                          <option value="HOTEL">Hotel</option>
                          <option value="HOSTEL">Hostel</option>
                          <option value="CANTEEN">Canteen</option>
                          <option value="BAKERY">Bakery</option>
                          <option value="EVENT_ORGANIZER">Event Organizer</option>
                        </select>
                      </div>
                    )}

                    {role === 'NGO' && (
                      <div>
                        <label
                          htmlFor="reg-hours"
                          className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                        >
                          Operating Hours
                        </label>
                        <input
                          id="reg-hours"
                          name="operatingHours"
                          type="text"
                          value={operatingHours}
                          onChange={(e) => setOperatingHours(e.target.value)}
                          className="mt-1 block w-full px-3.5 py-2.5 min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                          placeholder="08:00 AM - 08:00 PM"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label
                        htmlFor="reg-address"
                        className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                      >
                        Street Address &amp; City *
                      </label>
                      <div className="flex gap-1.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => handleSetDemoLocation(19.0760, 72.8777, 'Bandra Kurla Complex, Mumbai')}
                          className="text-emerald-600 hover:underline font-medium"
                        >
                          Mumbai Center
                        </button>
                        <span>•</span>
                        <button
                          type="button"
                          onClick={() => handleSetDemoLocation(18.9256, 72.8242, 'Marine Drive, Nariman Point, Mumbai')}
                          className="text-emerald-600 hover:underline font-medium"
                        >
                          South Mumbai
                        </button>
                      </div>
                    </div>
                    <input
                      id="reg-address"
                      name="address"
                      type="text"
                      required
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="block w-full px-3.5 py-2.5 min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                      placeholder="Enter full physical address"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="reg-city"
                        className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                      >
                        City
                      </label>
                      <input
                        id="reg-city"
                        name="city"
                        type="text"
                        autoComplete="address-level2"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="mt-1 block w-full px-3.5 py-2 min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="reg-lat"
                        className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                      >
                        Latitude
                      </label>
                      <input
                        id="reg-lat"
                        name="latitude"
                        type="number"
                        step="0.0001"
                        required
                        value={latitude}
                        onChange={(e) => setLatitude(parseFloat(e.target.value))}
                        className="mt-1 block w-full px-3.5 py-2 min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="reg-lng"
                        className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                      >
                        Longitude
                      </label>
                      <input
                        id="reg-lng"
                        name="longitude"
                        type="number"
                        step="0.0001"
                        required
                        value={longitude}
                        onChange={(e) => setLongitude(parseFloat(e.target.value))}
                        className="mt-1 block w-full px-3.5 py-2 min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-3 px-4 min-h-[48px] rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50 transition flex items-center justify-center gap-2"
              >
                {loading ? (
                  'Creating Account...'
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    Complete Registration
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-emerald-600 hover:text-emerald-700">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
