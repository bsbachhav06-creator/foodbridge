import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi, donationApi, storyApi } from '../api/client';
import { ImpactStatsResponse, DonationResponse, FoodCategory, RescueStory } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { CategoryBadge } from '../components/CategoryBadge';
import { ExpireFoodAlert } from '../components/ExpireFoodAlert';
import { NearestNgoModal } from '../components/NearestNgoModal';
import { getFoodImageUrl } from '../utils/foodImage';
import { useAuth } from '../context/AuthContext';
import { FoodLoopHero } from '../components/FoodLoopHero';
import {
  AnimatedBackground,
} from '../components/reactbits/AnimatedBackground';
import { BlurText } from '../components/reactbits/BlurText';
import { CardSwap } from '../components/reactbits/CardSwap';
import { MagicBentoCard } from '../components/reactbits/MagicBento';
import { ElasticSlider } from '../components/reactbits/ElasticSlider';
import TextType from '../components/reactbits/TextType';
import { ShinyText } from '../components/reactbits/ShinyText';
import { SpotlightCard } from '../components/reactbits/SpotlightCard';
import { Magnet } from '../components/reactbits/Magnet';
import { Marquee } from '../components/reactbits/Marquee';
import { CountUp } from '../components/reactbits/CountUp';
import { TiltedCard } from '../components/reactbits/TiltedCard';
import { StarBorder } from '../components/reactbits/StarBorder';
import { BentoGrid, BentoCard } from '../components/ui/BentoGrid';
import { BorderBeam } from '../components/ui/BorderBeam';
import { NumberTicker } from '../components/ui/NumberTicker';
import { Spotlight, BackgroundBeams } from '../components/ui/BackgroundBeams';
import { InView, TextEffect } from '../components/ui/MotionPrimitives';
import { Badge } from '../components/ui/shadcn';
import {
  Utensils,
  Leaf,
  Scale,
  Users,
  ShieldCheck,
  QrCode,
  Truck,
  Building2,
  ArrowRight,
  Sparkles,
  Clock,
  MapPin,
  Play,
  Pause,
  CheckCircle2,
  SlidersHorizontal,
  TreePine,
  HeartHandshake,
  Zap,
  Filter,
  Radio,
  MessageSquarePlus,
  ChefHat,
  Split,
  Route,
} from 'lucide-react';
import PeekRating from '../components/reactbits/PeekRating';

const DISPATCH_STEPS = [
  {
    id: 1,
    role: 'Donor',
    title: 'Surplus Posted',
    subtitle: 'Bistro Kitchen • 45 servings',
    detail: 'Veg Biryani & Dal packed in food-grade containers. Temp verified at 65°C.',
    badge: 'AVAILABLE',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    accentBg: 'bg-emerald-50 border-emerald-200',
    iconColor: 'text-emerald-600',
    icon: Utensils,
    meta: 'Expires in 3h 40m • 18.5 kg',
  },
  {
    id: 2,
    role: 'Verified NGO',
    title: 'Shelter Claims Batch',
    subtitle: 'Hope Food Bank • 1.8 km away',
    detail: 'Haversine geo-match notified nearby verified shelters. Reserved in 42 seconds.',
    badge: 'CLAIMED',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
    accentBg: 'bg-sky-50 border-sky-200',
    iconColor: 'text-sky-600',
    icon: Building2,
    meta: 'NGO Verified • Pickup QR Generated',
  },
  {
    id: 3,
    role: 'Volunteer',
    title: 'Pickup QR Scanned',
    subtitle: 'Alex M. • En route to shelter',
    detail: 'Single-use cryptographic Pickup QR scanned at donor kitchen door.',
    badge: 'PICKED_UP',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    accentBg: 'bg-indigo-50 border-indigo-200',
    iconColor: 'text-indigo-600',
    icon: Truck,
    meta: 'Chain of Custody: Active',
  },
  {
    id: 4,
    role: 'Delivery',
    title: 'Delivered & Verified',
    subtitle: '45 meals served • +46.2 kg CO₂ saved',
    detail: 'NGO Delivery QR scanned. Impact metrics & audit log updated in real time.',
    badge: 'DELIVERED',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    accentBg: 'bg-amber-50 border-amber-200',
    iconColor: 'text-amber-600',
    icon: QrCode,
    meta: 'Audit Complete • Impact Recorded',
  },
];

const ROLE_TABS = [
  {
    key: 'DONOR' as const,
    label: 'For Donors',
    icon: Utensils,
    headline: 'Turn surplus kitchen inventory into measurable community impact in 60 seconds.',
    description:
      'Restaurants, hotels, hostels, and event caterers can post surplus food with photos, allergen tags, and expiry windows—and hand off safely with single-use Pickup QR codes.',
    bullets: [
      'Post listings with GPS coordinates & food safety checklist',
      'Live status tracking from AVAILABLE to DELIVERED',
      'Instant single-use Pickup QR code for contactless handoff',
      'Automated ESG & CO₂ diversion metrics for your brand',
    ],
    ctaLabel: 'Try Donor Demo',
    ctaTo: '/login',
  },
  {
    key: 'NGO' as const,
    label: 'For NGOs',
    icon: Building2,
    headline: 'Discover nearby surplus meals on an interactive map and claim in one click.',
    description:
      'Verified shelters and food banks filter donations by Haversine distance radius (5–50 km), claim batches immediately, and confirm receipt with Delivery QR codes.',
    bullets: [
      'Interactive Leaflet / OpenStreetMap surplus discovery',
      'Radius filtering (5 km, 10 km, 25 km, 50 km)',
      '1-click batch claiming with instant donor & volunteer sync',
      'Dedicated NGO impact & beneficiary analytics dashboard',
    ],
    ctaLabel: 'Try NGO Demo',
    ctaTo: '/login',
  },
  {
    key: 'VOLUNTEER' as const,
    label: 'For Volunteers',
    icon: Truck,
    headline: 'Pick up nearby rescues and verify every mile with built-in QR scanning.',
    description:
      'Community drivers browse claimed pickups, accept one active task at a time to prevent hoarding, and complete two-stage QR verification from kitchen to shelter.',
    bullets: [
      'Built-in camera QR scanner with manual token fallback',
      'Two-stage verification: Pickup QR → Delivery QR',
      'Single active task enforcement for reliable logistics',
      'Personal delivery history & volunteer leaderboard',
    ],
    ctaLabel: 'Try Volunteer Demo',
    ctaTo: '/login',
  },
  {
    key: 'ADMIN' as const,
    label: 'For Admins',
    icon: ShieldCheck,
    headline: 'Full platform governance, NGO verification, and real-time analytics.',
    description:
      'Platform administrators vet NGOs before granting claim privileges, monitor user status, and track city-wide food rescue trends with Recharts analytics.',
    bullets: [
      'Review and approve/reject pending NGO registrations',
      'Monitor active rescues, expiry jobs, and user accounts',
      'Category breakdown & monthly distribution Recharts',
      'Automated 5-minute cron expiry scanner',
    ],
    ctaLabel: 'Try Admin Demo',
    ctaTo: '/login',
  },
];

const MARQUEE_ITEMS = [
  'Haversine Geo-Radius Matching',
  '2-Stage Cryptographic QR Verification',
  'FSSAI Surplus Hygiene Protocol',
  'Spring Boot 3 + Java 25 REST API',
  'React 18 + TypeScript + Leaflet',
  'Stateless JWT Role-Based Security',
  'Real-Time CO₂ Emission Telemetry',
  'Automated 5-Min Expiry Cron Job',
];

const SAMPLE_FALLBACK_DONATIONS: DonationResponse[] = [
  {
    id: 101,
    donorId: 1,
    donorName: 'Spice Route Bistro',
    donorOrganizationName: 'Spice Route Bistro',
    title: 'Fresh Veg Pulao & Paneer Curry Trays',
    foodCategory: 'COOKED_FOOD',
    description: 'Prepared for corporate lunch buffet, untouched and stored in insulated chafing dishes.',
    vegetarian: true,
    numberOfServings: 45,
    estimatedWeightKg: 18.5,
    preparedAt: new Date(Date.now() - 3600_000).toISOString(),
    pickupStartTime: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 3.5 * 3600_000).toISOString(),
    pickupAddress: 'Bandra West, Mumbai',
    latitude: 19.0596,
    longitude: 72.8295,
    status: 'AVAILABLE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 102,
    donorId: 2,
    donorName: 'Artisan Hearth Bakery',
    donorOrganizationName: 'Artisan Hearth Bakery',
    title: 'Assorted Whole-Wheat Loaves & Croissants',
    foodCategory: 'BAKERY',
    description: 'End-of-day baked goods, individually wrapped and ready for morning shelter breakfast.',
    vegetarian: true,
    numberOfServings: 60,
    estimatedWeightKg: 14.0,
    preparedAt: new Date(Date.now() - 7200_000).toISOString(),
    pickupStartTime: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 6 * 3600_000).toISOString(),
    pickupAddress: 'Lower Parel, Mumbai',
    latitude: 18.9977,
    longitude: 72.8376,
    status: 'CLAIMED',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 103,
    donorId: 3,
    donorName: 'GreenMart Fresh Hub',
    donorOrganizationName: 'GreenMart Fresh Hub',
    title: 'Surplus Organic Apples, Bananas & Tomatoes',
    foodCategory: 'FRUITS_VEGETABLES',
    description: 'Grade-A produce crates with minor cosmetic blemishes, ideal for community kitchens.',
    vegetarian: true,
    numberOfServings: 80,
    estimatedWeightKg: 28.0,
    preparedAt: new Date(Date.now() - 5400_000).toISOString(),
    pickupStartTime: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 10 * 3600_000).toISOString(),
    pickupAddress: 'Andheri East, Mumbai',
    latitude: 19.1136,
    longitude: 72.8697,
    status: 'AVAILABLE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 104,
    donorId: 4,
    donorName: 'Grand Horizon Hotel',
    donorOrganizationName: 'Grand Horizon Hotel',
    title: 'Corporate Seminar Executive Thali Boxes',
    foodCategory: 'COOKED_FOOD',
    description: 'Deluxe Indian vegetarian lunch boxes (Paneer Makhani, Dal Tadka, Jeera Rice, Rotis).',
    vegetarian: true,
    numberOfServings: 85,
    estimatedWeightKg: 32.0,
    preparedAt: new Date(Date.now() - 2400_000).toISOString(),
    pickupStartTime: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 5 * 3600_000).toISOString(),
    pickupAddress: 'Convention Center, BKC, Mumbai',
    latitude: 19.066,
    longitude: 72.868,
    status: 'AVAILABLE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 105,
    donorId: 5,
    donorName: 'Metro Relief Pantry',
    donorOrganizationName: 'Metro Relief Pantry',
    title: 'Packaged Basmati Rice & Toor Dal',
    foodCategory: 'PACKAGED_FOOD',
    description: 'Sealed institutional bags of long-grain basmati rice and unpolished toor dal.',
    vegetarian: true,
    numberOfServings: 120,
    estimatedWeightKg: 40.0,
    preparedAt: new Date(Date.now() - 10800_000).toISOString(),
    pickupStartTime: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 48 * 3600_000).toISOString(),
    pickupAddress: 'Central Depot, Lower Parel, Mumbai',
    latitude: 18.9977,
    longitude: 72.8376,
    status: 'CLAIMED',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 106,
    donorId: 6,
    donorName: 'Seafront Banquet Kitchen',
    donorOrganizationName: 'Seafront Banquet Kitchen',
    title: 'Vegetable Biryani & Mirchi Ka Salan',
    foodCategory: 'COOKED_FOOD',
    description: 'Freshly cooked aromatic vegetable dum biryani packed in hygienic commercial food-grade containers.',
    vegetarian: true,
    numberOfServings: 55,
    estimatedWeightKg: 20.5,
    preparedAt: new Date(Date.now() - 1800_000).toISOString(),
    pickupStartTime: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 4.5 * 3600_000).toISOString(),
    pickupAddress: '12 Marine Drive, Nariman Point, Mumbai',
    latitude: 18.9256,
    longitude: 72.8242,
    status: 'AVAILABLE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 107,
    donorId: 7,
    donorName: 'Verdant Kitchen',
    donorOrganizationName: 'Verdant Kitchen',
    title: 'Fresh Organic Garden Salad Bowls',
    foodCategory: 'FRUITS_VEGETABLES',
    description: 'Crisp mixed greens, cherry tomatoes, cucumbers, and roasted herb vegetables in eco-friendly bowls.',
    vegetarian: true,
    numberOfServings: 40,
    estimatedWeightKg: 12.5,
    preparedAt: new Date(Date.now() - 1800_000).toISOString(),
    pickupStartTime: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 4 * 3600_000).toISOString(),
    pickupAddress: 'Powai Lakefront, Mumbai',
    latitude: 19.1197,
    longitude: 72.9051,
    status: 'AVAILABLE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 108,
    donorId: 8,
    donorName: 'Urban Cafe Collective',
    donorOrganizationName: 'Urban Cafe Collective',
    title: 'Gourmet Veg Sandwiches & Wraps Platter',
    foodCategory: 'BAKERY',
    description: 'Freshly prepared multigrain grilled vegetable sandwiches and paneer wraps in sealed platters.',
    vegetarian: true,
    numberOfServings: 65,
    estimatedWeightKg: 16.0,
    preparedAt: new Date(Date.now() - 2700_000).toISOString(),
    pickupStartTime: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 5.5 * 3600_000).toISOString(),
    pickupAddress: 'Linking Road, Bandra West, Mumbai',
    latitude: 19.0644,
    longitude: 72.8362,
    status: 'AVAILABLE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 109,
    donorId: 9,
    donorName: 'Heritage Mithai House',
    donorOrganizationName: 'Heritage Mithai House',
    title: 'Assorted Festival Sweets & Mithai Boxes',
    foodCategory: 'PACKAGED_FOOD',
    description: 'Hygienically packed ladoo, kaju katli, and milk barfi boxes from corporate event surplus.',
    vegetarian: true,
    numberOfServings: 90,
    estimatedWeightKg: 15.0,
    preparedAt: new Date(Date.now() - 3600_000).toISOString(),
    pickupStartTime: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 24 * 3600_000).toISOString(),
    pickupAddress: 'Dadar TT Circle, Mumbai',
    latitude: 19.0185,
    longitude: 72.8442,
    status: 'AVAILABLE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

function formatTimeRemaining(expiresAt: string, nowMs: number): string {
  const diff = new Date(expiresAt).getTime() - nowMs;
  if (diff <= 0) return 'Expired';
  const totalMinutes = Math.floor(diff / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours > 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h left`;
  }
  if (hours > 0) return `${hours}h ${mins}m left`;
  return `${mins}m left`;
}

export const HomePage: React.FC = () => {
  const { isAuthenticated, role } = useAuth();
  const [impact, setImpact] = useState<ImpactStatsResponse | null>(null);
  const [donations, setDonations] = useState<DonationResponse[]>([]);
  const [stories, setStories] = useState<RescueStory[]>([]);
  const [usingFallbackDonations, setUsingFallbackDonations] = useState(false);

  // Interactive Hero Dispatch Simulator state
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);

  // Interactive CO2 & Impact Calculator state
  const [weeklyMeals, setWeeklyMeals] = useState(500);

  // Interactive Role Showcase tab
  const [selectedRoleTab, setSelectedRoleTab] = useState<'DONOR' | 'NGO' | 'VOLUNTEER' | 'ADMIN'>('DONOR');

  // Live Surplus Feed filters
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | FoodCategory>('ALL');
  const [vegOnly, setVegOnly] = useState(false);
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [nearestNgoDonation, setNearestNgoDonation] = useState<DonationResponse | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // NGO Reviews state
  const [ngoReviews, setNgoReviews] = useState([
    {
      id: 1,
      ngoName: 'Hope Food Bank Foundation',
      reviewer: 'Spice Route Bistro (Donor)',
      rating: 5,
      comment:
        'Super responsive team! Claimed 45 servings of biryani in under 2 minutes and scanned the Delivery QR right on schedule.',
      date: '2 days ago',
    },
    {
      id: 2,
      ngoName: 'Youth Relief Network',
      reviewer: 'Alex Fernandes (Volunteer)',
      rating: 5,
      comment:
        'Clear drop-off instructions and warm coordination at the Dadar shelter. Over 120 meals distributed smoothly.',
      date: '4 days ago',
    },
    {
      id: 3,
      ngoName: 'Annapurna Seva Trust',
      reviewer: 'Grand Horizon Hotel (Donor)',
      rating: 5,
      comment:
        'Their cold-chain containers and hygiene verification gave our kitchen complete confidence donating banquet surplus.',
      date: '1 week ago',
    },
  ]);
  const [selectedReviewNgo, setSelectedReviewNgo] = useState('ALL');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewNgoInput, setReviewNgoInput] = useState('Hope Food Bank Foundation');
  const [reviewerInput, setReviewerInput] = useState('');
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    setNgoReviews((prev) => [
      {
        id: Date.now(),
        ngoName: reviewNgoInput,
        reviewer: reviewerInput.trim() || 'Verified Community Member',
        rating: ratingInput,
        comment: commentInput.trim(),
        date: 'Just now',
      },
      ...prev,
    ]);
    setReviewerInput('');
    setCommentInput('');
    setRatingInput(5);
    setShowReviewForm(false);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [impactRes, donationRes, storyRes] = await Promise.all([
          dashboardApi.getImpact(),
          donationApi.getAll(),
          storyApi.getAll().catch(() => null),
        ]);
        if (storyRes?.data?.success) {
          setStories(storyRes.data.data.slice(0, 3));
        }
        if (impactRes.data.success) {
          setImpact(impactRes.data.data);
        }
        if (donationRes.data.success && donationRes.data.data.length > 0) {
          setDonations(donationRes.data.data);
          setUsingFallbackDonations(false);
        } else {
          setDonations(SAMPLE_FALLBACK_DONATIONS);
          setUsingFallbackDonations(true);
        }
      } catch {
        setDonations(SAMPLE_FALLBACK_DONATIONS);
        setUsingFallbackDonations(true);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!autoCycle || prefersReduced) return;

    const timer = setInterval(() => {
      setActiveStepIdx((prev) => (prev + 1) % DISPATCH_STEPS.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [autoCycle]);

  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(interval);
  }, []);

  const targetMeals = impact?.mealsSaved ?? 1420;
  const targetFoodKg = Math.round(impact?.foodSavedKg ?? 568);
  const targetCo2Kg = Math.round(impact?.estimatedCo2ReductionKg ?? 1420);
  const targetNetwork = impact
    ? impact.activeDonors + impact.activeNgos + impact.activeVolunteers
    : 38;

  const filteredDonations = useMemo(() => {
    return donations
      .filter((d) => (categoryFilter === 'ALL' ? true : d.foodCategory === categoryFilter))
      .filter((d) => (vegOnly ? d.vegetarian : true))
      .filter((d) => {
        if (!urgentOnly) return true;
        const minsLeft = (new Date(d.expiresAt).getTime() - nowMs) / 60000;
        return minsLeft > 0 && minsLeft <= 360 && d.status !== 'DELIVERED' && d.status !== 'CANCELLED';
      })
      .slice(0, 9);
  }, [donations, categoryFilter, vegOnly, urgentOnly, nowMs]);

  const monthlyFoodKg = Math.round(weeklyMeals * 4.33 * 0.4);
  const monthlyCo2Kg = Math.round(monthlyFoodKg * 2.5);
  const annualCo2Tons = ((monthlyCo2Kg * 12) / 1000).toFixed(1);
  const equivalentTrees = Math.round((monthlyCo2Kg * 12) / 21);

  const activeRoleInfo = ROLE_TABS.find((t) => t.key === selectedRoleTab) || ROLE_TABS[0];

  const dashboardRoute =
    role === 'DONOR'
      ? '/donor/dashboard'
      : role === 'NGO'
      ? '/ngo/dashboard'
      : role === 'VOLUNTEER'
      ? '/volunteer/dashboard'
      : '/admin/dashboard';

  return (
    <div className="space-y-16 pb-20">
      <FoodLoopHero />

      {/* 1. UNIFIED HERO SHOWCASE (Aceternity Spotlight + BackgroundBeams + Magic UI BorderBeam + Motion Primitives) */}
      <section id="live-platform" className="relative overflow-hidden bg-gradient-to-b from-[#F8FAF7] via-white to-[#F8FAF7] dark:from-[#07160F] dark:via-[#0B2117] dark:to-[#07160F] pt-10 pb-20 border-b border-black/[0.07] dark:border-emerald-900/50">
        <Spotlight />
        <BackgroundBeams />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center lg:justify-start items-center mb-8">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/85 dark:bg-[#0D261A]/85 backdrop-blur-md border border-emerald-200/80 dark:border-emerald-800/60 shadow-sm text-xs font-bold tracking-wide">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#39ff14] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#245B38]"></span>
              </span>
              <ShinyText text="Live Food Rescue Ecosystem • QR Chain of Custody" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy & CTAs */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-[#18251D] dark:text-white tracking-tight leading-[1.08]">
                <TextEffect text="Don't Let Good Food" />{' '}
                <span className="block sm:inline text-[#F05A0A]">
                  <TextType
                    as="span"
                    text={['Go to Waste.', 'Go Unclaimed.', 'Sit in Kitchens.']}
                    typingSpeed={65}
                    deletingSpeed={35}
                    pauseDuration={2400}
                    cursorStyle="bar"
                    cursorColor="#F05A0A"
                    typeEffect="blur"
                    className="font-extrabold"
                  />
                </span>
              </h1>

              <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed mx-auto lg:mx-0">
                Connecting surplus food with communities in need. One donation, thousands of possibilities—powered by geo-radius matching, AI meal planning, and cryptographic QR verification.
              </p>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <Magnet>
                  <Link
                    to={isAuthenticated ? '/donor/create' : '/register?role=DONOR'}
                    className="px-6 py-3.5 rounded-xl text-base font-semibold text-white bg-[#245B38] hover:bg-[#183D29] shadow-lg shadow-[#245B38]/25 transition inline-flex items-center gap-2"
                  >
                    <Utensils className="w-4 h-4" />
                    Donate Surplus Food
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Magnet>
                <Magnet>
                  <Link
                    to={isAuthenticated ? '/ngo/nearby' : '/impact-map'}
                    className="px-6 py-3.5 rounded-xl text-base font-semibold text-white bg-[#F05A0A] hover:bg-[#d94e07] shadow-lg shadow-[#F05A0A]/25 transition inline-flex items-center gap-2"
                  >
                    <MapPin className="w-4 h-4" />
                    Find Food for NGOs
                  </Link>
                </Magnet>
                {!isAuthenticated ? (
                  <Link
                    to="/login"
                    className="px-5 py-3.5 rounded-xl text-base font-semibold text-[#183D29] dark:text-white bg-white/90 dark:bg-[#0D261A]/90 backdrop-blur-md border border-black/15 dark:border-emerald-800/60 hover:bg-slate-50 shadow-sm transition inline-flex items-center gap-1.5"
                  >
                    <Zap className="w-4 h-4 text-[#F05A0A]" />
                    Launch Live Demo
                  </Link>
                ) : (
                  <Link
                    to={dashboardRoute}
                    className="px-5 py-3.5 rounded-xl text-base font-semibold text-[#183D29] dark:text-white bg-white/90 dark:bg-[#0D261A]/90 backdrop-blur-md border border-black/15 dark:border-emerald-800/60 hover:bg-slate-50 shadow-sm transition"
                  >
                    Open Dashboard
                  </Link>
                )}
              </div>

              {/* Trust Badges */}
              <div className="pt-4 border-t border-black/[0.08] dark:border-emerald-900/50 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                <Badge variant="emerald">
                  <ShieldCheck className="w-3.5 h-3.5" /> Admin-Verified NGOs
                </Badge>
                <Badge variant="orange">
                  <QrCode className="w-3.5 h-3.5" /> 2-Stage QR Handshake
                </Badge>
                <Badge variant="outline">
                  <MapPin className="w-3.5 h-3.5 text-[#245B38]" /> Haversine Geo-Matching
                </Badge>
              </div>
            </div>

            {/* Right Interactive Live Dispatch Simulator with Magic UI BorderBeam */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md bg-white/90 dark:bg-[#0D261A]/90 backdrop-blur-xl rounded-3xl shadow-2xl shadow-slate-900/10 border border-black/[0.08] dark:border-emerald-800/60 p-6 overflow-hidden">
                <BorderBeam duration={10} />
                <div className="relative z-10 space-y-5">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-emerald-900/50">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#183D29] to-[#245B38] text-white flex items-center justify-center font-bold shadow-sm">
                        <Radio className="w-5 h-5 text-amber-300" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-[#18251D] dark:text-white">Interactive Rescue Simulator</h2>
                        <p className="text-xs text-slate-500">Click any stage to inspect live flow</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAutoCycle((prev) => !prev)}
                      aria-label={autoCycle ? 'Pause simulation' : 'Play simulation'}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-[#133524] text-slate-700 dark:text-slate-200 hover:bg-slate-200 transition"
                    >
                      {autoCycle ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {autoCycle ? 'Pause' : 'Play'}
                    </button>
                  </div>

                  {/* Step Selector Pills */}
                  <div className="grid grid-cols-4 gap-1.5" role="tablist" aria-label="Rescue workflow stages">
                    {DISPATCH_STEPS.map((step, idx) => (
                      <button
                        key={step.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeStepIdx}
                        onClick={() => {
                          setActiveStepIdx(idx);
                          setAutoCycle(false);
                        }}
                        className={`py-2 px-1.5 rounded-xl text-[11px] font-bold transition text-center border ${
                          idx === activeStepIdx
                            ? 'bg-[#245B38] text-white border-[#245B38] shadow-sm'
                            : 'bg-slate-50 dark:bg-[#091D13] text-slate-600 dark:text-slate-300 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        0{step.id}. {step.role.split(' ')[0]}
                      </button>
                    ))}
                  </div>

                  {/* Interactive 3D CardSwap Stage Stack */}
                  <CardSwap
                    activeIndex={activeStepIdx}
                    onSelectIndex={(idx) => {
                      setActiveStepIdx(idx);
                      setAutoCycle(false);
                    }}
                    paused={!autoCycle}
                    cards={DISPATCH_STEPS.map((st) => {
                      const StIcon = st.icon;
                      return {
                        id: st.id,
                        content: (
                          <div className={`p-4 rounded-2xl border shadow-sm transition-colors ${st.accentBg}`}>
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center">
                                  <StIcon className={`w-5 h-5 ${st.iconColor}`} />
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-slate-900">{st.title}</p>
                                  <p className="text-xs font-medium text-slate-600">{st.subtitle}</p>
                                </div>
                              </div>
                              <span
                                className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${st.badgeClass}`}
                              >
                                {st.badge}
                              </span>
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed mt-2">{st.detail}</p>
                            <div className="mt-3 pt-2.5 border-t border-black/5 flex items-center justify-between text-[11px] font-semibold text-slate-600">
                              <span>{st.meta}</span>
                              <span className="text-[#245B38]">Step {st.id} / 4</span>
                            </div>
                          </div>
                        ),
                      };
                    })}
                  />

                  {/* Mini Timeline Overview */}
                  <div className="space-y-2">
                    {DISPATCH_STEPS.map((step, idx) => {
                      const isCompleted = idx <= activeStepIdx;
                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => {
                            setActiveStepIdx(idx);
                            setAutoCycle(false);
                          }}
                          className="w-full flex items-center justify-between text-left px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-[#133524] transition"
                        >
                          <div className="flex items-center gap-2.5">
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 ${
                                isCompleted ? 'text-[#245B38] dark:text-emerald-400' : 'text-slate-300'
                              }`}
                            />
                            <span
                              className={`text-xs font-semibold ${
                                idx === activeStepIdx ? 'text-slate-900 dark:text-white' : 'text-slate-500'
                              }`}
                            >
                              {step.title}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-400 font-mono">{step.badge}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BESPOKE IMPACT LEDGER (Magic UI NumberTicker + Motion Primitives InView) */}
      <InView>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-[#0D261A] border border-black/[0.08] dark:border-emerald-900/50 rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-black/[0.07]">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#F05A0A]">Real-Time Telemetry</span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#183D29] dark:text-white tracking-tight mt-1">
                  Food Rescue Impact Ledger
                </h2>
              </div>
              <p className="text-xs text-slate-500 max-w-sm">
                Aggregated live from cryptographic QR-verified deliveries across FoodBridge partner kitchens and shelters.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-black/[0.07] pt-6">
              <div className="py-3 lg:px-6 first:pl-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Utensils className="w-3.5 h-3.5 text-[#245B38]" />
                  Meals Rescued
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold text-[#183D29] dark:text-white mt-2">
                  <NumberTicker value={targetMeals} />
                </p>
                <p className="text-xs text-slate-500 mt-1">Served to community shelters</p>
              </div>

              <div className="py-3 px-4 lg:px-6">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-[#F05A0A]" />
                  Food Saved
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold text-[#183D29] dark:text-white mt-2">
                  <NumberTicker value={targetFoodKg} suffix=" kg" />
                </p>
                <p className="text-xs text-slate-500 mt-1">Diverted from landfills</p>
              </div>

              <div className="py-3 lg:px-6">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Leaf className="w-3.5 h-3.5 text-[#245B38]" />
                  Est. CO₂ Avoided
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold text-[#F05A0A] mt-2">
                  <NumberTicker value={targetCo2Kg} suffix=" kg" />
                </p>
                <p className="text-xs text-slate-500 mt-1">2.5 kg CO₂e per kg food saved</p>
              </div>

              <div className="py-3 px-4 lg:px-6 last:pr-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#245B38]" />
                  Active Network
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold text-[#183D29] dark:text-white mt-2">
                  <NumberTicker value={targetNetwork} />
                </p>
                <p className="text-xs text-slate-500 mt-1">Donors, NGOs &amp; couriers</p>
              </div>
            </div>
          </div>
        </section>
      </InView>

      {/* 2B. INTERACTIVE MAGIC UI BENTO GRID FEATURE ARCHITECTURE */}
      <InView>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#F05A0A]">
                Zero-Waste Infrastructure
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#183D29] dark:text-white tracking-tight mt-1">
                Built for Speed, Safety &amp; Real Logistics
              </h2>
            </div>
            <p className="text-xs text-slate-500 max-w-md">
              Every module connects live kitchens, verified NGOs, and cold-chain couriers without manual friction.
            </p>
          </div>

          <BentoGrid>
            <BentoCard
              className="md:col-span-2"
              badge="AI Matching"
              name="Smart NGO Matching & Split-Batch Claiming"
              description="Rank shelters automatically by Haversine distance, category fit, and urgency—or split 150-meal wedding banquets across multiple nearby NGOs in 1 click."
              icon={<Sparkles className="w-5 h-5" />}
              href="/impact-map"
              cta="Explore Live Network"
              background={
                <img
                  src="/images/food/thali-boxes.jpg"
                  alt=""
                  loading="lazy"
                  className="absolute right-0 top-0 h-full w-1/2 object-cover opacity-15 [mask-image:linear-gradient(to_left,black,transparent)]"
                />
              }
            />
            <BentoCard
              badge="Trust & Audit"
              name="Cryptographic QR & SHA-256 Ledger"
              description="2-stage Pickup & Delivery QR handshakes prevent duplicate claims and generate verifiable ESG & Section 80G rescue certificates."
              icon={<QrCode className="w-5 h-5" />}
              href="/safety"
              cta="Review Safety Protocol"
            />
            <BentoCard
              badge="Logistics"
              name="Multi-Stop Milk-Run Dispatch"
              description="Volunteers optimize pickup routes by earliest expiry (FEFO), share live GPS, and match cold-chain equipment readiness (+12 score boost)."
              icon={<Route className="w-5 h-5" />}
              href="/login"
              cta="Open Volunteer Portal"
            />
            <BentoCard
              badge="NGO Kitchen"
              name="AI Shelter Meal-Stretching Planner"
              description="Turn claimed surplus ingredients into scaled shelter menus with per-serving nutrition, allergen alerts, and zero-waste prep steps."
              icon={<ChefHat className="w-5 h-5" />}
              href="/login"
              cta="Try NGO Meal Planner"
            />
            <BentoCard
              badge="Urgent"
              name="Flash Rescue & Standing Wishlists"
              description="Batches under 90 minutes escalate automatically while NGOs broadcast recurring beneficiary meal demand to nearby restaurants."
              icon={<Split className="w-5 h-5" />}
              href="/emergency"
              cta="View Demand Board"
            />
          </BentoGrid>
        </section>
      </InView>

      {/* 3. INTERACTIVE IMPACT & CO2 CALCULATOR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-[#062616] via-[#0A3B22] to-[#0E4D2D] rounded-3xl text-white p-8 sm:p-12 shadow-xl border border-emerald-900/80 relative overflow-hidden">
          <AnimatedBackground variant="aurora" mood="emerald" className="opacity-50" />
          <AnimatedBackground variant="particles" mood="emerald" className="opacity-35" />
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Interactive Impact Estimator
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                <BlurText text="Calculate Your Organization's Zero-Waste Impact" />
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Slide to estimate how much edible food and greenhouse gas emissions your kitchen, hostel, or NGO network can save each month on FoodBridge.
              </p>

              {/* Slider with StarBorder */}
              <StarBorder color="#3ba36f">
                <div className="bg-slate-900/85 backdrop-blur-md rounded-[15px] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <label htmlFor="meals-slider" className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Surplus Meals Rescued / Week
                    </label>
                    <span className="text-xl font-extrabold text-[#3ba36f]">
                      <CountUp to={weeklyMeals} durationMs={400} /> meals
                    </span>
                  </div>
                  <ElasticSlider
                    min={50}
                    max={5000}
                    step={50}
                    value={weeklyMeals}
                    onChange={(val) => setWeeklyMeals(val)}
                    ariaLabel="Surplus Meals Rescued per Week"
                  />
                  <div className="flex flex-wrap gap-2 pt-1">
                    {[
                      { label: 'Cafe (100)', val: 100 },
                      { label: 'Hotel (500)', val: 500 },
                      { label: 'Campus (1,500)', val: 1500 },
                      { label: 'City Hub (3,500)', val: 3500 },
                    ].map((preset) => (
                      <button
                        key={preset.val}
                        type="button"
                        onClick={() => setWeeklyMeals(preset.val)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                          weeklyMeals === preset.val
                            ? 'bg-[#146B3A] text-white shadow-sm'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </StarBorder>
            </div>

            {/* Calculated Output Cards with React Bits TiltedCard + CountUp */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TiltedCard
                className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-5"
                glareColor="rgba(59, 163, 111, 0.32)"
              >
                <Scale className="w-6 h-6 text-emerald-300 mb-3" />
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">Monthly Food Saved</p>
                <p className="text-3xl font-extrabold text-white mt-1">
                  <CountUp to={monthlyFoodKg} /> kg
                </p>
                <p className="text-xs text-slate-400 mt-1">~0.4 kg per rescued meal</p>
              </TiltedCard>

              <TiltedCard
                className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-5"
                glareColor="rgba(244, 163, 64, 0.28)"
              >
                <Leaf className="w-6 h-6 text-[#F4A340] mb-3" />
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">Monthly CO₂ Avoided</p>
                <p className="text-3xl font-extrabold text-white mt-1">
                  <CountUp to={monthlyCo2Kg} /> kg
                </p>
                <p className="text-xs text-slate-400 mt-1">{annualCo2Tons} metric tons / year</p>
              </TiltedCard>

              <TiltedCard
                className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-5"
                glareColor="rgba(45, 212, 191, 0.28)"
              >
                <TreePine className="w-6 h-6 text-teal-300 mb-3" />
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">Tree Equivalent / Yr</p>
                <p className="text-3xl font-extrabold text-white mt-1">
                  <CountUp to={equivalentTrees} /> trees
                </p>
                <p className="text-xs text-slate-400 mt-1">Annual carbon offset equivalent</p>
              </TiltedCard>

              <StarBorder color="#F4A340">
                <TiltedCard
                  className="bg-[#0E4D2D]/90 rounded-[15px] p-5 h-full"
                  glareColor="rgba(244, 163, 64, 0.24)"
                >
                  <div className="flex flex-col justify-between h-full">
                    <div>
                      <HeartHandshake className="w-6 h-6 text-[#F4A340] mb-2" />
                      <p className="text-sm font-bold text-white">Ready to start rescuing?</p>
                      <p className="text-xs text-emerald-100/85 mt-1">
                        Register your kitchen or NGO in under 2 minutes.
                      </p>
                    </div>
                    <Link
                      to="/register"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#F4A340] hover:text-white transition"
                    >
                      Create Free Account <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </TiltedCard>
              </StarBorder>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ROLE-BASED PORTAL SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">4 Specialized Portals</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Built for Every Role in the Rescue Chain
          </h2>
          <p className="text-sm text-slate-500 mt-1.5">
            Switch tabs to explore tailored workflows for donors, NGOs, volunteer drivers, and platform admins.
          </p>
        </div>

        {/* Role Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-8" role="tablist" aria-label="Platform roles">
          {ROLE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = selectedRoleTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedRoleTab(tab.key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition border ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active Role Panel */}
        <SpotlightCard className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                {activeRoleInfo.label} Portal
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {activeRoleInfo.headline}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{activeRoleInfo.description}</p>
              <div className="pt-2">
                <Magnet>
                  <Link
                    to={activeRoleInfo.ctaTo}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition"
                  >
                    {activeRoleInfo.ctaLabel}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Magnet>
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-50 rounded-2xl border border-slate-200/80 p-5 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Key Capabilities</p>
              {activeRoleInfo.bullets.map((bullet) => (
                <div key={bullet} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{bullet}</span>
                </div>
              ))}
            </div>
          </div>
        </SpotlightCard>
      </section>

      {/* 5. LIVE SURPLUS FEED WITH FILTERS, EXPIRE ALERT & COUNTDOWN */}
      <section id="live-surplus" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <ExpireFoodAlert
          donations={donations}
          nowMs={nowMs}
          onFilterUrgent={() => {
            setUrgentOnly((prev) => !prev);
            document.getElementById('live-surplus')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Live Surplus Listings
              </h2>
              {usingFallbackDonations && (
                <span className="text-[11px] font-semibold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
                  Demo Preview
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Filter active donations by food category or dietary preference with live expiry timers.
            </p>
          </div>
          <Link
            to="/ngo/nearby"
            className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
          >
            Explore Interactive Map
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 px-2">
              <Filter className="w-3.5 h-3.5" />
              Category:
            </span>
            {[
              { id: 'ALL' as const, label: 'All' },
              { id: 'COOKED_FOOD' as const, label: 'Cooked Food' },
              { id: 'BAKERY' as const, label: 'Bakery' },
              { id: 'PACKAGED_FOOD' as const, label: 'Packaged' },
              { id: 'FRUITS_VEGETABLES' as const, label: 'Produce' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  categoryFilter === cat.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-900 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={urgentOnly}
                onChange={(e) => setUrgentOnly(e.target.checked)}
                className="accent-rose-600 rounded"
              />
              Expiring Soon (&lt; 6h)
            </label>
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={vegOnly}
                onChange={(e) => setVegOnly(e.target.checked)}
                className="accent-emerald-600 rounded"
              />
              Vegetarian Only
            </label>
          </div>
        </div>

        {filteredDonations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
            No listings match the selected filter right now. Try switching back to <strong>All</strong>.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredDonations.map((d) => (
              <SpotlightCard
                key={d.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all"
              >
                <div className="flex flex-col h-full">
                  <div className="h-44 bg-slate-100 relative overflow-hidden">
                    <img
                      src={getFoodImageUrl(d)}
                      alt={d.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/images/food/biryani.jpg';
                      }}
                    />
                    <div className="absolute top-3 left-3">
                      <StatusBadge status={d.status} />
                    </div>
                    <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-1 rounded-full inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-400" />
                      {formatTimeRemaining(d.expiresAt, nowMs)}
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <CategoryBadge category={d.foodCategory} vegetarian={d.vegetarian} />
                      <h3 className="text-base font-bold text-slate-900 mt-2 line-clamp-1">{d.title}</h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        {d.description || 'Fresh surplus food available for pickup.'}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Servings:</span>
                        <span className="font-semibold text-slate-800">
                          {d.numberOfServings} meals ({d.estimatedWeightKg} kg)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Donor:</span>
                        <span className="font-medium text-slate-700 truncate max-w-[180px]">
                          {d.donorOrganizationName || d.donorName}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Location:</span>
                        <span className="font-medium text-slate-700 truncate max-w-[180px] flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                          {d.pickupAddress}
                        </span>
                      </div>
                      {d.status !== 'DELIVERED' && d.status !== 'EXPIRED' && d.status !== 'CANCELLED' && (
                        <button
                          type="button"
                          onClick={() => setNearestNgoDonation(d)}
                          className="w-full mt-2 py-2 px-3 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-950/70 text-[#0E4D2D] dark:text-emerald-200 border border-emerald-200 dark:border-emerald-700/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/80 transition inline-flex items-center justify-center gap-1.5"
                        >
                          <MapPin className="w-3.5 h-3.5 text-[#146B3A] dark:text-emerald-300" />
                          Show Nearest NGO to Donate
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
        <NearestNgoModal
          donation={nearestNgoDonation}
          onClose={() => setNearestNgoDonation(null)}
        />
      </section>

      {/* 5B. NGO REVIEWS & TRUST RATINGS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#146B3A]">
              Verified NGO Feedback
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              NGO Reviews &amp; Partner Trust
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Real feedback from donors and volunteers to help you choose reliable NGO shelters for food donations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowReviewForm((s) => !s)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0E4D2D] hover:bg-[#146B3A] transition shadow-sm self-start md:self-auto"
          >
            <MessageSquarePlus className="w-4 h-4" />
            {showReviewForm ? 'Close Review Form' : 'Write an NGO Review'}
          </button>
        </div>

        {/* Filter by NGO */}
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'Hope Food Bank Foundation', 'Youth Relief Network', 'Annapurna Seva Trust'].map((ngo) => (
            <button
              key={ngo}
              type="button"
              onClick={() => setSelectedReviewNgo(ngo)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition border ${
                selectedReviewNgo === ngo
                  ? 'bg-[#0E4D2D] text-white border-[#0E4D2D]'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {ngo === 'ALL' ? 'All NGOs' : ngo}
            </button>
          ))}
        </div>

        {/* Add Review Form */}
        {showReviewForm && (
          <form
            onSubmit={handleAddReview}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Select NGO</label>
              <select
                value={reviewNgoInput}
                onChange={(e) => setReviewNgoInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-slate-50"
              >
                <option value="Hope Food Bank Foundation">Hope Food Bank Foundation</option>
                <option value="Youth Relief Network">Youth Relief Network</option>
                <option value="Annapurna Seva Trust">Annapurna Seva Trust</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Your Name / Org</label>
              <input
                type="text"
                value={reviewerInput}
                onChange={(e) => setReviewerInput(e.target.value)}
                placeholder="e.g. Bistro Kitchen (Donor)"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Rating</label>
              <div className="pt-0.5">
                <PeekRating
                  value={ratingInput}
                  onChange={(val) => setRatingInput(val || 5)}
                  labels={['Needs Work', 'Fair', 'Good', 'Very Good', 'Excellent']}
                  activeColor="#F4A340"
                  tipColor="#0E4D2D"
                  size={24}
                  allowClear={false}
                />
              </div>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Your Experience *</label>
              <textarea
                rows={2}
                required
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Share how fast the NGO responded, food handling quality, or pickup coordination..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-slate-50"
              />
            </div>
            <div className="sm:col-span-3 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#146B3A] hover:bg-[#0E4D2D] transition"
              >
                Submit Review
              </button>
            </div>
          </form>
        )}

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ngoReviews
            .filter((r) => (selectedReviewNgo === 'ALL' ? true : r.ngoName === selectedReviewNgo))
            .map((rev) => (
              <SpotlightCard
                key={rev.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-[#0E4D2D] border border-emerald-200">
                      {rev.ngoName}
                    </span>
                    <PeekRating
                      value={rev.rating}
                      readOnly
                      size={16}
                      activeColor="#F4A340"
                      ariaLabel={`${rev.rating} out of 5 stars`}
                    />
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                </div>
                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-slate-800">{rev.reviewer}</span>
                  <span>{rev.date}</span>
                </div>
              </SpotlightCard>
            ))}
        </div>
      </section>

      {/* 5C. ASYMMETRIC MAGIC BENTO: LIVE MAP PREVIEW, CHALLENGES & RESCUE STORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <MagicBentoCard
            glowColor="rgba(240, 90, 10, 0.18)"
            className="lg:col-span-7 bg-gradient-to-br from-[#183D29] to-[#245B38] text-white rounded-2xl p-7 sm:p-8 flex flex-col justify-between shadow-lg"
          >
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-amber-300 text-xs font-bold">
                <MapPin className="w-3.5 h-3.5" />
                Live Food Rescue Map &amp; Heat Zones
              </span>
              <h2 className="text-2xl font-extrabold tracking-tight">
                Real-Time Surplus &amp; Shelter Geo-Network
              </h2>
              <p className="text-sm text-emerald-100/90 max-w-xl">
                Explore active food donations color-coded by status (Available, Claimed, Delivered), verified NGOs, and urban hunger heat zones on our interactive OpenStreetMap console.
              </p>
            </div>
            <div className="pt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/impact-map"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F05A0A] hover:bg-[#d94e07] text-white text-xs font-bold shadow-md transition"
              >
                Open Live Impact Map
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/emergency"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition"
              >
                Urgent NGO Demand Board
              </Link>
            </div>
          </MagicBentoCard>

          <MagicBentoCard className="lg:col-span-5 bg-white dark:bg-[#0D281A] rounded-2xl p-7 flex flex-col justify-between shadow-sm">
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#F05A0A]">
                Community Challenges
              </span>
              <h3 className="text-xl font-extrabold text-[#183D29]">
                Your community rescued 5,000+ meals this month!
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Join weekly donor sprints and monthly NGO rescue milestones to unlock verified ESG certificates and achievement badges.
              </p>
              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between text-xs font-bold text-[#245B38] tabular-nums">
                  <span>Monthly Rescue Target</span>
                  <span>84%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#F05A0A] rounded-full" style={{ width: '84%' }} />
                </div>
              </div>
            </div>
            <div className="pt-5">
              <Link
                to="/leaderboard"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#245B38] hover:text-[#F05A0A]"
              >
                Explore Challenges &amp; Leaderboard
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </MagicBentoCard>
        </div>

        {/* Community Success Stories */}
        {stories.length > 0 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#F05A0A]">
                  Community Success Stories
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#183D29] tracking-tight mt-1">
                  Recent Food Rescues in Action
                </h2>
              </div>
              <Link
                to="/stories"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#245B38] hover:text-[#F05A0A]"
              >
                View All Rescue Stories
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {stories.map((st) => (
                <div
                  key={st.id}
                  className="bg-white dark:bg-[#0D281A] rounded-2xl border border-black/[0.08] overflow-hidden shadow-sm flex flex-col justify-between"
                >
                  {st.imageUrl && (
                    <div className="h-44 bg-slate-100 overflow-hidden relative">
                      <img
                        src={st.imageUrl}
                        alt={st.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/images/food/biryani.jpg';
                        }}
                      />
                      <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-[#F05A0A] text-white text-[11px] font-bold tabular-nums">
                        {st.mealsRescued} meals rescued
                      </span>
                    </div>
                  )}
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-bold text-[#245B38]">{st.authorName}</span>
                      <span>{st.location}</span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#18251D] line-clamp-2">{st.title}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{st.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 6. BOTTOM CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[#062616] via-[#0E4D2D] to-[#146B3A] border border-emerald-500/30 rounded-3xl p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-[#0E4D2D]/25 relative overflow-hidden">
          <AnimatedBackground variant="waves" mood="emerald" className="opacity-35" />
          <div className="relative space-y-2 text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Experience the Full Stack Workflow in 1 Click
            </h2>
            <p className="text-sm text-emerald-50 max-w-xl">
              Test Donor, Verified NGO, Volunteer QR Scanner, and Admin Approval flows immediately with pre-seeded demo accounts.
            </p>
          </div>
          <div className="relative flex flex-wrap gap-3 shrink-0">
            <Magnet>
              <Link
                to="/login"
                className="px-6 py-3 rounded-xl text-sm font-bold !bg-white !text-[#0E4D2D] hover:!bg-emerald-50 shadow-sm transition inline-flex items-center gap-2"
              >
                Sign In to Demo
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Magnet>
            <Link
              to="/safety"
              className="px-5 py-3 rounded-xl text-sm font-bold bg-[#0A3B22] text-white hover:bg-[#062616] border border-emerald-400/30 transition"
            >
              Food Safety SOP
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
