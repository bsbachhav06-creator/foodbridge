import React, { Suspense, lazy, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { TopConsoleBar } from './components/TopConsoleBar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { EmergencyAlertWatcher } from './components/EmergencyAlertWatcher';
import { AiAssistantWidget } from './components/AiAssistantWidget';
import { LoadingSpinner } from './components/LoadingSpinner';

// Eager Home for fast initial landing render
import { HomePage } from './pages/HomePage';

// Lazy-loaded routes for optimal code-splitting
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const FoodSafetyPage = lazy(() => import('./pages/FoodSafetyPage').then((m) => ({ default: m.FoodSafetyPage })));
const ImpactMapPage = lazy(() => import('./pages/ImpactMapPage').then((m) => ({ default: m.ImpactMapPage })));
const EmergencyRequestsPage = lazy(() => import('./pages/EmergencyRequestsPage').then((m) => ({ default: m.EmergencyRequestsPage })));
const LeaderboardAndAchievementsPage = lazy(() => import('./pages/LeaderboardAndAchievementsPage').then((m) => ({ default: m.LeaderboardAndAchievementsPage })));
const RescueStoriesPage = lazy(() => import('./pages/RescueStoriesPage').then((m) => ({ default: m.RescueStoriesPage })));

const DonorDashboardPage = lazy(() => import('./pages/donor/DonorDashboardPage').then((m) => ({ default: m.DonorDashboardPage })));
const CreateDonationPage = lazy(() => import('./pages/donor/CreateDonationPage').then((m) => ({ default: m.CreateDonationPage })));
const MyDonationsPage = lazy(() => import('./pages/donor/MyDonationsPage').then((m) => ({ default: m.MyDonationsPage })));
const DonationDetailsPage = lazy(() => import('./pages/donor/DonationDetailsPage').then((m) => ({ default: m.DonationDetailsPage })));

const NgoDashboardPage = lazy(() => import('./pages/ngo/NgoDashboardPage').then((m) => ({ default: m.NgoDashboardPage })));
const NearbyDonationsPage = lazy(() => import('./pages/ngo/NearbyDonationsPage').then((m) => ({ default: m.NearbyDonationsPage })));
const ClaimedDonationsPage = lazy(() => import('./pages/ngo/ClaimedDonationsPage').then((m) => ({ default: m.ClaimedDonationsPage })));
const NgoMealPlannerPage = lazy(() => import('./pages/ngo/NgoMealPlannerPage').then((m) => ({ default: m.NgoMealPlannerPage })));
const NgoStandingWishlistsPage = lazy(() => import('./pages/ngo/NgoStandingWishlistsPage').then((m) => ({ default: m.NgoStandingWishlistsPage })));
const NgoIntakeHubPage = lazy(() => import('./pages/ngo/NgoIntakeHubPage').then((m) => ({ default: m.NgoIntakeHubPage })));

const VolunteerDashboardPage = lazy(() => import('./pages/volunteer/VolunteerDashboardPage').then((m) => ({ default: m.VolunteerDashboardPage })));
const AvailablePickupsPage = lazy(() => import('./pages/volunteer/AvailablePickupsPage').then((m) => ({ default: m.AvailablePickupsPage })));
const MyTasksPage = lazy(() => import('./pages/volunteer/MyTasksPage').then((m) => ({ default: m.MyTasksPage })));
const QrScannerPage = lazy(() => import('./pages/volunteer/QrScannerPage').then((m) => ({ default: m.QrScannerPage })));

const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));
const PendingNgosPage = lazy(() => import('./pages/admin/PendingNgosPage').then((m) => ({ default: m.PendingNgosPage })));
const UsersListPage = lazy(() => import('./pages/admin/UsersListPage').then((m) => ({ default: m.UsersListPage })));
const AdminAnalyticsPage = lazy(() => import('./pages/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage })));

const AppShell: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div
      className={`min-h-screen flex ${
        isAuthenticated ? 'flex-col md:flex-row' : 'flex-col'
      } bg-[#F8FAF7] dark:bg-[#07160F] text-[#18251D] dark:text-slate-100 transition-colors duration-200`}
    >
      <EmergencyAlertWatcher />
      <AiAssistantWidget />
      <Navbar sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen((s) => !s)} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopConsoleBar sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen((s) => !s)} />
        <main className="flex-1">
          <Suspense fallback={<LoadingSpinner message="Loading FoodBridge module..." />}>
          <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/safety" element={<FoodSafetyPage />} />
              <Route path="/impact-map" element={<ImpactMapPage />} />
              <Route path="/emergency" element={<EmergencyRequestsPage />} />
              <Route path="/leaderboard" element={<LeaderboardAndAchievementsPage />} />
              <Route path="/achievements" element={<LeaderboardAndAchievementsPage />} />
              <Route path="/stories" element={<RescueStoriesPage />} />

              {/* Donor Routes */}
              <Route
                path="/donor/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['DONOR', 'ADMIN']}>
                    <DonorDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/donor/create"
                element={
                  <ProtectedRoute allowedRoles={['DONOR', 'ADMIN']}>
                    <CreateDonationPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/donor/my-donations"
                element={
                  <ProtectedRoute allowedRoles={['DONOR', 'ADMIN']}>
                    <MyDonationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/donor/donations/:id"
                element={
                  <ProtectedRoute allowedRoles={['DONOR', 'ADMIN', 'NGO', 'VOLUNTEER']}>
                    <DonationDetailsPage />
                  </ProtectedRoute>
                }
              />

              {/* NGO Routes */}
              <Route
                path="/ngo/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['NGO', 'ADMIN']}>
                    <NgoDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ngo/nearby"
                element={
                  <ProtectedRoute allowedRoles={['NGO', 'ADMIN']}>
                    <NearbyDonationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ngo/claims"
                element={
                  <ProtectedRoute allowedRoles={['NGO', 'ADMIN']}>
                    <ClaimedDonationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ngo/meal-planner"
                element={
                  <ProtectedRoute allowedRoles={['NGO', 'ADMIN']}>
                    <NgoMealPlannerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ngo/wishlists"
                element={
                  <ProtectedRoute allowedRoles={['NGO', 'ADMIN']}>
                    <NgoStandingWishlistsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ngo/intake"
                element={
                  <ProtectedRoute allowedRoles={['NGO', 'ADMIN']}>
                    <NgoIntakeHubPage />
                  </ProtectedRoute>
                }
              />

              {/* Volunteer Routes */}
              <Route
                path="/volunteer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['VOLUNTEER', 'ADMIN']}>
                    <VolunteerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/volunteer/available"
                element={
                  <ProtectedRoute allowedRoles={['VOLUNTEER', 'ADMIN']}>
                    <AvailablePickupsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/volunteer/tasks"
                element={
                  <ProtectedRoute allowedRoles={['VOLUNTEER', 'ADMIN']}>
                    <MyTasksPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/volunteer/scan"
                element={
                  <ProtectedRoute allowedRoles={['VOLUNTEER', 'ADMIN']}>
                    <QrScannerPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/ngos"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <PendingNgosPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <UsersListPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/analytics"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminAnalyticsPage />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
