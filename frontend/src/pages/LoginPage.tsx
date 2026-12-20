import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/client';
import { UserDto } from '../types';
import {
  AnimatedBackground,
} from '../components/reactbits/AnimatedBackground';
import { BlurText } from '../components/reactbits/BlurText';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { Magnet } from '../components/reactbits/Magnet';
import RefineFrame, { RefineStatus } from '../components/reactbits/RefineFrame';
import {
  HeartHandshake,
  LogIn,
  AlertCircle,
  Sparkles,
  Eye,
  EyeOff,
  ShieldCheck,
  QrCode,
  MapPin,
  ArrowRight,
  Utensils,
  Building2,
  Truck,
  Shield,
  Clock,
} from 'lucide-react';

const DEMO_USERS: Record<string, UserDto> = {
  'donor@foodbridge.local': {
    id: 1,
    fullName: 'Aarav Mehta',
    email: 'donor@foodbridge.local',
    phone: '+91 98201 11223',
    role: 'DONOR',
    active: true,
    organization: {
      id: 1,
      organizationName: 'Spice Route Bistro',
      organizationType: 'RESTAURANT',
      address: 'Bandra West, Mumbai',
      city: 'Mumbai',
      latitude: 19.0596,
      longitude: 72.8295,
      operatingHours: '10:00 AM - 11:30 PM',
      verificationStatus: 'VERIFIED',
    },
  },
  'ngo@foodbridge.local': {
    id: 2,
    fullName: 'Priya Nair',
    email: 'ngo@foodbridge.local',
    phone: '+91 98202 33445',
    role: 'NGO',
    active: true,
    organization: {
      id: 2,
      organizationName: 'Hope Food Bank Foundation',
      organizationType: 'NGO',
      address: 'Dadar West, Mumbai',
      city: 'Mumbai',
      latitude: 19.0178,
      longitude: 72.8478,
      operatingHours: '08:00 AM - 10:00 PM',
      verificationStatus: 'VERIFIED',
    },
  },
  'volunteer@foodbridge.local': {
    id: 3,
    fullName: 'Alex Fernandes',
    email: 'volunteer@foodbridge.local',
    phone: '+91 98203 55667',
    role: 'VOLUNTEER',
    active: true,
  },
  'admin@foodbridge.local': {
    id: 4,
    fullName: 'Platform Admin',
    email: 'admin@foodbridge.local',
    phone: '+91 98200 00001',
    role: 'ADMIN',
    active: true,
  },
  'unverified-ngo@foodbridge.local': {
    id: 5,
    fullName: 'Rohan Kulkarni',
    email: 'unverified-ngo@foodbridge.local',
    phone: '+91 98204 77889',
    role: 'NGO',
    active: true,
    organization: {
      id: 5,
      organizationName: 'Sunrise Community Shelter',
      organizationType: 'NGO',
      address: 'Kurla West, Mumbai',
      city: 'Mumbai',
      latitude: 19.0726,
      longitude: 72.8845,
      operatingHours: '09:00 AM - 09:00 PM',
      verificationStatus: 'PENDING',
    },
  },
};

const DEMO_ACCOUNTS = [
  {
    label: 'Donor (Bistro)',
    roleDesc: 'Post surplus & Pickup QR',
    email: 'donor@foodbridge.local',
    pass: 'Donor@123',
    icon: Utensils,
    badgeClass: 'text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100',
  },
  {
    label: 'Verified NGO',
    roleDesc: 'Map search & 1-click claim',
    email: 'ngo@foodbridge.local',
    pass: 'Ngo@123',
    icon: Building2,
    badgeClass: 'text-sky-700 bg-sky-50 border-sky-200 hover:bg-sky-100',
  },
  {
    label: 'Volunteer',
    roleDesc: 'Accept tasks & scan QR',
    email: 'volunteer@foodbridge.local',
    pass: 'Volunteer@123',
    icon: Truck,
    badgeClass: 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100',
  },
  {
    label: 'Platform Admin',
    roleDesc: 'Verify NGOs & analytics',
    email: 'admin@foodbridge.local',
    pass: 'Admin@123',
    icon: Shield,
    badgeClass: 'text-indigo-700 bg-indigo-50 border-indigo-200 hover:bg-indigo-100',
  },
];

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [refineStatus, setRefineStatus] = useState<RefineStatus>('generating');

  useEffect(() => {
    const t1 = setTimeout(() => setRefineStatus('refining'), 900);
    const t2 = setTimeout(() => setRefineStatus('complete'), 2100);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const from = (location.state as any)?.from?.pathname || null;

  const redirectByRole = (role: UserDto['role']) => {
    if (from) {
      navigate(from, { replace: true });
      return;
    }
    switch (role) {
      case 'DONOR':
        navigate('/donor/dashboard');
        break;
      case 'NGO':
        navigate('/ngo/dashboard');
        break;
      case 'VOLUNTEER':
        navigate('/volunteer/dashboard');
        break;
      case 'ADMIN':
        navigate('/admin/dashboard');
        break;
      default:
        navigate('/');
    }
  };

  const performLogin = async (loginEmail: string, loginPass: string) => {
    setError(null);
    setLoading(true);

    try {
      const res = await authApi.login({ email: loginEmail, password: loginPass });
      if (res.data.success) {
        const { token, user } = res.data.data;
        login(token, user);
        redirectByRole(user.role);
        return;
      }
    } catch (err: any) {
      const status = err.response?.status;
      const isBackendUnavailable = !err.response || status >= 500 || status === 404;
      const normalizedEmail = loginEmail.trim().toLowerCase();

      // Seamless Demo Mode fallback when backend is offline or deployed frontend-only
      if (isBackendUnavailable) {
        const demoUser = DEMO_USERS[normalizedEmail] || {
          id: 99,
          fullName: normalizedEmail.split('@')[0] || 'Demo User',
          email: normalizedEmail,
          role: 'DONOR' as const,
          active: true,
          organization: {
            id: 99,
            organizationName: 'FoodBridge Demo Partner',
            organizationType: 'RESTAURANT' as const,
            address: 'Mumbai, India',
            city: 'Mumbai',
            latitude: 19.076,
            longitude: 72.8777,
            verificationStatus: 'VERIFIED' as const,
          },
        };
        login(`demo-token-${demoUser.role.toLowerCase()}`, demoUser);
        redirectByRole(demoUser.role);
        return;
      }

      setError(
        err.response?.data?.message || 'Invalid email or password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (demoEmail: string, demoPass: string, autoSubmit = false) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
    if (autoSubmit) {
      performLogin(demoEmail, demoPass);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-12 bg-slate-50">
      {/* Left Brand & Animated Impact Panel (Desktop) */}
      <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white p-10 xl:p-12 flex-col justify-between relative overflow-hidden">
        <AnimatedBackground variant="aurora" mood="emerald" />

        <div className="relative z-10 space-y-6">
          <div className="flex items-center justify-between gap-2">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-emerald-500/25">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight">
                  Food<span className="text-emerald-400">Bridge</span>
                </span>
                <p className="text-[11px] text-emerald-300/80 font-medium">Real-Time Rescue Network</p>
              </div>
            </Link>
          </div>

          <div className="space-y-4 pt-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Zero-Waste Logistics Platform
            </span>
            <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight">
              <BlurText text="Every Meal Rescued Counts Twice—For People and the Planet." />
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              Sign in to access your role-specific workspace with live OpenStreetMap surplus discovery, cryptographic QR handoffs, and automated CO₂ impact tracking.
            </p>
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                AI Rescue Visual Verification
              </span>
              <button
                type="button"
                onClick={() => {
                  setRefineStatus('queued');
                  setTimeout(() => setRefineStatus('generating'), 250);
                  setTimeout(() => setRefineStatus('refining'), 1100);
                  setTimeout(() => setRefineStatus('complete'), 2300);
                }}
                className="text-[11px] font-semibold text-emerald-300 hover:text-white transition"
              >
                Replay Reveal ↻
              </button>
            </div>
            <RefineFrame
              status={refineStatus}
              width="100%"
              aspectRatio="16 / 9"
              background="#0A3B22"
              labels={{
                queued: 'Queued',
                generating: 'Scanning Surplus Batch',
                refining: 'Verifying Freshness',
                complete: 'Verified Ready',
              }}
              hideAfter={0}
            >
              <img src="/images/food/thali-boxes.jpg" alt="Verified surplus food batch" />
            </RefineFrame>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <QrCode className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs font-bold text-white">2-Stage QR Chain of Custody</p>
                <p className="text-[11px] text-slate-400">Single-use pickup &amp; delivery tokens prevent diversion</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <MapPin className="w-5 h-5 text-sky-400 shrink-0" />
              <div>
                <p className="text-xs font-bold text-white">Haversine Geo-Radius Matching</p>
                <p className="text-[11px] text-slate-400">Connects kitchens to nearby verified NGOs in seconds</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <p className="text-xs font-bold text-white">Stateless JWT Role Security</p>
                <p className="text-[11px] text-slate-400">Granular RBAC across Donor, NGO, Volunteer &amp; Admin</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-8 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <span>1 kg Food Saved ≈ 2.5 kg CO₂ Avoided</span>
          <Link to="/safety" className="text-emerald-400 hover:text-emerald-300 font-semibold">
            Safety SOP →
          </Link>
        </div>
      </div>

      {/* Right Sign-In Form Panel */}
      <div className="lg:col-span-7 flex flex-col justify-center py-10 px-4 sm:px-8 lg:px-14 relative overflow-hidden">

        <div className="mx-auto w-full max-w-md space-y-6 relative z-10">
          <div className="text-center lg:text-left">
            <div className="lg:hidden inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-600/20 mb-3">
              <HeartHandshake className="w-7 h-7" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              <BlurText text="Welcome back" />
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Sign in with your account or launch any 1-click demo role below.
            </p>
          </div>

          <SpotlightCard className="bg-white py-7 px-6 sm:px-8 rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-200/90">
            <div className="space-y-6">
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

              {/* Quick Demo Account Launcher */}
              <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    1-Click Demo Role Access
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500">Instant sign-in</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {DEMO_ACCOUNTS.map((acct) => {
                    const Icon = acct.icon;
                    return (
                      <button
                        key={acct.email}
                        type="button"
                        disabled={loading}
                        onClick={() => handleQuickFill(acct.email, acct.pass, true)}
                        className={`p-2.5 rounded-xl border text-left transition flex items-start gap-2.5 disabled:opacity-50 ${acct.badgeClass}`}
                      >
                        <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{acct.label}</p>
                          <p className="text-[10px] opacity-80 truncate">{acct.roleDesc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleQuickFill('unverified-ngo@foodbridge.local', 'Ngo@123', false)}
                  className="w-full py-2 px-3 bg-white rounded-xl border border-amber-300 text-xs font-semibold text-amber-800 hover:bg-amber-50 transition flex items-center justify-between"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    Fill Unverified NGO (Admin Approval Test)
                  </span>
                  <span className="text-[10px] font-bold uppercase">Autofill</span>
                </button>
              </div>

              {/* Standard Sign-In Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                  >
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 block w-full px-3.5 py-2.5 min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                    placeholder="name@example.com"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-slate-700 uppercase tracking-wider"
                  >
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full pl-3.5 pr-11 py-2.5 min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                      placeholder="••••••••"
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

                <Magnet className="w-full">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-2 py-3 px-4 min-h-[48px] rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50 transition flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      'Signing in...'
                    ) : (
                      <>
                        <LogIn className="w-4 h-4" />
                        Sign In to Dashboard
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </Magnet>
              </form>

              <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
                Don&apos;t have an account yet?{' '}
                <Link to="/register" className="font-semibold text-emerald-600 hover:text-emerald-700">
                  Create an account
                </Link>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
};
