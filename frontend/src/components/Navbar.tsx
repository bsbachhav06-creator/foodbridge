import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { NotificationDropdown } from './NotificationDropdown';
import JellyRadio from './reactbits/JellyRadio';
import {
  HeartHandshake,
  PlusCircle,
  MapPin,
  QrCode,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  FileCheck2,
  Users,
  BarChart3,
  Sun,
  Moon,
  Home,
  Globe2,
  AlertTriangle,
  Trophy,
  LayoutDashboard,
  Package,
  ClipboardList,
  PanelLeft,
  Newspaper,
  ChefHat,
  BellRing,
  ScanLine,
} from 'lucide-react';

interface NavbarProps {
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ sidebarOpen = true, onToggleSidebar }) => {
  const { user, isAuthenticated, logout, isDonor, isNgo, isVolunteer, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  const sideLinkClass = (path: string, urgent = false) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
      isActive(path)
        ? urgent
          ? 'bg-rose-600 text-white shadow-sm'
          : 'bg-emerald-600 text-white shadow-sm'
        : urgent
        ? 'text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-[#133825]'
    }`;

  const renderVerticalLinks = (onItemClick?: () => void) => (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="px-3.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
          Explore
        </p>
        <Link to="/" onClick={onItemClick} className={sideLinkClass('/')}>
          <Home className="w-4 h-4 shrink-0" />
          Home
        </Link>
        <Link to="/safety" onClick={onItemClick} className={sideLinkClass('/safety')}>
          <ShieldCheck className="w-4 h-4 shrink-0" />
          Food Safety
        </Link>
        <Link to="/impact-map" onClick={onItemClick} className={sideLinkClass('/impact-map')}>
          <Globe2 className="w-4 h-4 shrink-0" />
          Impact Map
        </Link>
        <Link to="/emergency" onClick={onItemClick} className={sideLinkClass('/emergency', true)}>
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Emergency
        </Link>
        <Link to="/leaderboard" onClick={onItemClick} className={sideLinkClass('/leaderboard')}>
          <Trophy className="w-4 h-4 shrink-0" />
          Leaderboard
        </Link>
        <Link to="/stories" onClick={onItemClick} className={sideLinkClass('/stories')}>
          <Newspaper className="w-4 h-4 shrink-0" />
          Rescue Stories
        </Link>
      </div>

      {isDonor && (
        <div className="space-y-1">
          <p className="px-3.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
            Donor Portal
          </p>
          <Link to="/donor/dashboard" onClick={onItemClick} className={sideLinkClass('/donor/dashboard')}>
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            Dashboard
          </Link>
          <Link to="/donor/create" onClick={onItemClick} className={sideLinkClass('/donor/create')}>
            <PlusCircle className="w-4 h-4 shrink-0" />
            Post Surplus
          </Link>
          <Link to="/donor/my-donations" onClick={onItemClick} className={sideLinkClass('/donor/my-donations')}>
            <Package className="w-4 h-4 shrink-0" />
            My Donations
          </Link>
        </div>
      )}

      {isNgo && (
        <div className="space-y-1">
          <p className="px-3.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
            NGO Portal
          </p>
          <Link to="/ngo/dashboard" onClick={onItemClick} className={sideLinkClass('/ngo/dashboard')}>
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            Dashboard
          </Link>
          <Link to="/ngo/nearby" onClick={onItemClick} className={sideLinkClass('/ngo/nearby')}>
            <MapPin className="w-4 h-4 shrink-0" />
            Find Surplus
          </Link>
          <Link to="/ngo/claims" onClick={onItemClick} className={sideLinkClass('/ngo/claims')}>
            <ClipboardList className="w-4 h-4 shrink-0" />
            Claimed Food
          </Link>
          <Link to="/ngo/meal-planner" onClick={onItemClick} className={sideLinkClass('/ngo/meal-planner')}>
            <ChefHat className="w-4 h-4 shrink-0" />
            AI Meal Planner
          </Link>
          <Link to="/ngo/wishlists" onClick={onItemClick} className={sideLinkClass('/ngo/wishlists')}>
            <BellRing className="w-4 h-4 shrink-0" />
            Standing Wishlists
          </Link>
          <Link to="/ngo/intake" onClick={onItemClick} className={sideLinkClass('/ngo/intake')}>
            <ScanLine className="w-4 h-4 shrink-0" />
            Shelter Intake &amp; QR
          </Link>
        </div>
      )}

      {isVolunteer && (
        <div className="space-y-1">
          <p className="px-3.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
            Volunteer Portal
          </p>
          <Link to="/volunteer/dashboard" onClick={onItemClick} className={sideLinkClass('/volunteer/dashboard')}>
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            Dashboard
          </Link>
          <Link to="/volunteer/available" onClick={onItemClick} className={sideLinkClass('/volunteer/available')}>
            <MapPin className="w-4 h-4 shrink-0" />
            Available Pickups
          </Link>
          <Link to="/volunteer/tasks" onClick={onItemClick} className={sideLinkClass('/volunteer/tasks')}>
            <ClipboardList className="w-4 h-4 shrink-0" />
            My Tasks
          </Link>
          <Link to="/volunteer/scan" onClick={onItemClick} className={sideLinkClass('/volunteer/scan')}>
            <QrCode className="w-4 h-4 shrink-0" />
            Scan QR
          </Link>
        </div>
      )}

      {isAdmin && (
        <div className="space-y-1">
          <p className="px-3.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
            Admin Console
          </p>
          <Link to="/admin/dashboard" onClick={onItemClick} className={sideLinkClass('/admin/dashboard')}>
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            Dashboard
          </Link>
          <Link to="/admin/ngos" onClick={onItemClick} className={sideLinkClass('/admin/ngos')}>
            <FileCheck2 className="w-4 h-4 shrink-0" />
            NGO Approvals
          </Link>
          <Link to="/admin/users" onClick={onItemClick} className={sideLinkClass('/admin/users')}>
            <Users className="w-4 h-4 shrink-0" />
            Users
          </Link>
          <Link to="/admin/analytics" onClick={onItemClick} className={sideLinkClass('/admin/analytics')}>
            <BarChart3 className="w-4 h-4 shrink-0" />
            Analytics
          </Link>
        </div>
      )}
    </div>
  );

  // Authenticated: Vertical left sidebar on desktop + clean drawer on mobile
  if (isAuthenticated) {
    return (
      <>
        {/* Desktop Vertical Left Sidebar */}
        {sidebarOpen ? (
          <aside className="hidden md:flex md:flex-col md:w-64 md:shrink-0 md:sticky md:top-0 md:h-screen bg-white dark:bg-[#0D281A] border-r border-slate-200 dark:border-emerald-900/50 z-40">
            <div className="p-5 border-b border-slate-200/80 dark:border-emerald-900/50 flex items-center justify-between gap-2">
              <Link to="/" className="flex items-center gap-2.5 group min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shrink-0">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight block leading-none">
                    Food<span className="text-emerald-600">Bridge</span>
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                    Redistribution
                  </span>
                </div>
              </Link>
              <div className="flex items-center gap-1 shrink-0">
                <NotificationDropdown />
                {onToggleSidebar && (
                  <button
                    type="button"
                    onClick={onToggleSidebar}
                    title="Collapse sidebar"
                    aria-label="Collapse sidebar"
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-[#133825]"
                  >
                    <PanelLeft className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto p-4" aria-label="Vertical workspace navigation">
              {renderVerticalLinks()}
            </nav>

            <div className="p-4 border-t border-slate-200/80 dark:border-emerald-900/50 space-y-3">
              <button
                type="button"
                onClick={toggleTheme}
                aria-pressed={isDark}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl border border-slate-200 dark:border-emerald-800/60 bg-slate-50 dark:bg-[#07160F] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition"
              >
                <span>{isDark ? 'Dark Mode' : 'Light Mode'}</span>
                {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
              </button>

              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-[#07160F] border border-slate-200/80 dark:border-emerald-900/40">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{user?.fullName}</p>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    {user?.role}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Log out"
                  aria-label="Log out"
                  className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </aside>
        ) : (
          onToggleSidebar && (
            <div className="hidden md:block fixed top-4 left-4 z-50">
              <button
                type="button"
                onClick={onToggleSidebar}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0D281A] border border-slate-200 dark:border-emerald-800/60 shadow-md text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                <PanelLeft className="w-4 h-4 text-emerald-600" />
                Menu
              </button>
            </div>
          )
        )}

        {/* Mobile Top Bar & Drawer */}
        <header className="md:hidden sticky top-0 z-40 bg-white/95 dark:bg-[#0D281A]/95 backdrop-blur-md border-b border-slate-200 dark:border-emerald-900/50">
          <div className="px-4 h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <span className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                Food<span className="text-emerald-600">Bridge</span>
              </span>
            </Link>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleTheme}
                aria-pressed={isDark}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="p-2 rounded-lg text-slate-600 dark:text-amber-300 hover:bg-slate-100"
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <NotificationDropdown />
              <button
                type="button"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((o) => !o)}
                className="p-2 ml-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="border-t border-slate-200 dark:border-emerald-900/50 bg-white dark:bg-[#0D281A] px-4 py-4 space-y-4 max-h-[80vh] overflow-y-auto">
              {renderVerticalLinks(() => setMobileMenuOpen(false))}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-800 dark:text-white text-sm">{user?.fullName}</p>
                  <p className="text-xs text-slate-500">{user?.role}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 rounded-lg"
                >
                  Log out
                </button>
              </div>
            </div>
          )}
        </header>
      </>
    );
  }

  // Public (unauthenticated): Clean horizontal navbar
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-extrabold text-slate-900 tracking-tight">
                Food<span className="text-emerald-600">Bridge</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                Redistribution
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-2">
            <JellyRadio
              items={[
                { value: '/', label: 'Home' },
                { value: '/safety', label: 'Food Safety' },
                { value: '/impact-map', label: 'Impact Map' },
                { value: '/emergency', label: 'Emergency' },
                { value: '/stories', label: 'Stories' },
                { value: '/leaderboard', label: 'Leaderboard' },
              ]}
              value={
                ['/', '/safety', '/impact-map', '/emergency', '/stories', '/leaderboard'].includes(location.pathname)
                  ? location.pathname
                  : undefined
              }
              onChange={(path) => navigate(path)}
              size="sm"
              gap={6}
              swell={0.14}
              barge={4}
              chipColor={isDark ? '#0D281A' : '#f1f5f9'}
              textColor={isDark ? '#cbd5e1' : '#334155'}
              activeColor="#146B3A"
              activeTextColor="#ffffff"
              ariaLabel="Primary navigation"
            />
          </nav>

          <div className="hidden md:flex items-center space-x-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={isDark}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-xl border border-slate-200 dark:border-emerald-800/60 bg-slate-50 dark:bg-[#0D281A] text-slate-700 dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-[#133825] transition"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm shadow-emerald-600/20 transition"
            >
              Get Started
            </Link>
          </div>

          <div className="flex items-center md:hidden gap-1">
            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={isDark}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg text-slate-600 dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-[#133825]"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2">
          <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50">
            Home
          </Link>
          <Link to="/safety" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50">
            Food Safety
          </Link>
          <Link to="/impact-map" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50">
            Impact Map
          </Link>
          <Link to="/emergency" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-rose-700 hover:bg-rose-50">
            Emergency Requests
          </Link>
          <Link to="/leaderboard" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50">
            Leaderboard &amp; Badges
          </Link>
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block w-full text-center py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg">
              Sign In
            </Link>
            <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="block w-full text-center py-2 text-sm font-semibold text-white bg-emerald-600 rounded-lg">
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
