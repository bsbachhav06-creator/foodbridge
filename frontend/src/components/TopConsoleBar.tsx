import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import {
  PanelLeft,
  LayoutGrid,
  AlertTriangle,
  Moon,
  Sun,
  Home,
} from 'lucide-react';

interface TopConsoleBarProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

const ROUTE_META: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Overview', subtitle: 'FoodBridge Redistribution System • Real-time rescue console' },
  '/safety': { title: 'Food Safety', subtitle: 'FSSAI Hygiene Protocol • Storage & freshness compliance' },
  '/impact-map': { title: 'Impact Map', subtitle: 'Live Geo-Radius Network • Supply & hunger heat zones' },
  '/emergency': { title: 'Demand & Emergency', subtitle: 'Urgent Shelter Requests • Standing NGO wishlists' },
  '/leaderboard': { title: 'Leaderboard & ESG', subtitle: 'Community Challenges • Impact certificates & badges' },
  '/achievements': { title: 'Achievements', subtitle: 'Contributor Profile • Milestones & ESG certificates' },
  '/stories': { title: 'Rescue Stories', subtitle: 'Community Feed • Real rescues shared by partners' },
  '/donor/dashboard': { title: 'Donor Console', subtitle: 'Surplus Operations • AI matching & recurring schedules' },
  '/donor/create': { title: 'Post Surplus', subtitle: '3-Step Hygiene Intake • AI quick-post & GPS' },
  '/donor/my-donations': { title: 'My Donations', subtitle: 'Active & Completed Batches • Pickup QR & certificates' },
  '/ngo/dashboard': { title: 'NGO Console', subtitle: 'Shelter Intake & Claims • Verified distribution hub' },
  '/ngo/nearby': { title: 'Find Surplus', subtitle: 'FEFO Discovery • Split-batch claim & AI meal planner' },
  '/ngo/claims': { title: 'Claimed Food', subtitle: 'Reserved Batches • Delivery QR & volunteer tracking' },
  '/ngo/meal-planner': { title: 'AI Shelter Meal Planner', subtitle: 'Bulk Nutrition & Prep • Stretch rescued surplus safely' },
  '/ngo/wishlists': { title: 'Standing Wishlists', subtitle: 'Reverse Demand Matching • Broadcast shelter meal needs' },
  '/ngo/intake': { title: 'Shelter Intake & QR', subtitle: 'Cold-Chain Receipt & Distribution • Delivery QR & custody log' },
  '/volunteer/dashboard': { title: 'Volunteer Console', subtitle: 'Courier Dispatch Hub • Route & cold-chain readiness' },
  '/volunteer/available': { title: 'Available Pickups', subtitle: 'Smart Assignment Pool • Distance & expiry ranked' },
  '/volunteer/tasks': { title: 'My Tasks', subtitle: 'Multi-Stop Milk-Run Map • 5-stage delivery tracker' },
  '/volunteer/scan': { title: 'QR Scanner', subtitle: '2-Stage Cryptographic Handshake • Pickup & delivery' },
  '/admin/dashboard': { title: 'Admin Console', subtitle: 'Platform Governance • Demand AI & safety oversight' },
  '/admin/ngos': { title: 'Verify NGOs', subtitle: 'Shelter Onboarding • Compliance & credential review' },
  '/admin/users': { title: 'User Directory', subtitle: 'Ecosystem Accounts • Donors, NGOs & volunteers' },
  '/admin/analytics': { title: 'ESG Analytics', subtitle: 'Environmental Impact • Meals rescued & CO₂ avoided' },
};

export const TopConsoleBar: React.FC<TopConsoleBarProps> = ({
  sidebarOpen,
  onToggleSidebar,
}) => {
  const { isAuthenticated } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();

  if (!isAuthenticated || location.pathname === '/login' || location.pathname === '/register') {
    return null;
  }

  const meta = ROUTE_META[location.pathname] || {
    title: 'Donation Details',
    subtitle: 'FoodBridge Redistribution System • Chain-of-custody & coordination',
  };

  return (
    <div className="sticky top-0 z-30 bg-white/95 dark:bg-[#0D281A]/95 backdrop-blur-md border-b border-black/[0.07] dark:border-emerald-900/50 px-4 sm:px-6 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? 'Collapse menu sidebar' : 'Expand menu sidebar'}
            aria-pressed={sidebarOpen}
            className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-black/[0.1] dark:border-emerald-800/60 bg-[#F8FAF7] dark:bg-[#07160F] text-xs font-bold text-[#18251D] dark:text-slate-200 hover:bg-slate-100 transition shrink-0"
          >
            <PanelLeft className="w-4 h-4 text-[#245B38] dark:text-emerald-300" />
            <span>Menu</span>
          </button>

          <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center shrink-0">
            <LayoutGrid className="w-4 h-4 text-[#245B38] dark:text-emerald-300" />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-[#18251D] dark:text-white leading-tight truncate">
              {meta.title}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate hidden sm:block">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/emergency"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200/80 dark:border-rose-800/60 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 transition"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Emergency</span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/[0.1] dark:border-emerald-800/60 bg-white dark:bg-[#07160F] text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition"
          >
            {isDark ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-500" />
                <span>Dark</span>
              </>
            )}
          </button>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/[0.1] dark:border-emerald-800/60 bg-white dark:bg-[#07160F] text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition"
          >
            <Home className="w-3.5 h-3.5 text-[#245B38] dark:text-emerald-300" />
            <span>Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
