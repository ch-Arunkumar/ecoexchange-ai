import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LandingLayout } from '@/layouts/LandingLayout';
import { AppLayout } from '@/layouts/AppLayout';
import { LandingPage } from '@/pages/LandingPage';
import { AboutPage } from '@/pages/AboutPage';
import { FeaturesPage } from '@/pages/FeaturesPage';
import { ContactPage } from '@/pages/ContactPage';
import { Auth } from '@/pages/Auth';
import { Login } from '@/pages/auth/Login';
import { Register } from '@/pages/auth/Register';
import { ForgotPassword } from '@/pages/auth/ForgotPassword';
import { ResetPassword } from '@/pages/auth/ResetPassword';
import { VerifyOTP } from '@/pages/auth/VerifyOTP';
import { SelectRole } from '@/pages/auth/SelectRole';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';

import { Dashboard } from '@/pages/manufacturer/Dashboard';
import { UploadWaste } from '@/pages/manufacturer/UploadWaste';
import { MyListings } from '@/pages/manufacturer/MyListings';
import { AIRecommendations } from '@/pages/manufacturer/AIRecommendations';
import { BuyerRequests } from '@/pages/manufacturer/BuyerRequests';
import { Analytics } from '@/pages/manufacturer/Analytics';
import { Settings } from '@/pages/manufacturer/Settings';
import { PreferencesPage } from '@/pages/shared/PreferencesPage';
import { BuyerDashboard } from '@/pages/buyer/Dashboard';
import { MaterialRequirements } from '@/pages/buyer/MaterialRequirements';
import { Marketplace } from '@/pages/buyer/Marketplace';
import { BuyerAIRecommendations } from '@/pages/buyer/AIRecommendations';
import { Favorites } from '@/pages/buyer/Favorites';
import { PurchaseRequests } from '@/pages/buyer/PurchaseRequests';
import { AdminDashboard } from '@/pages/admin/Dashboard';
import { UserManagement } from '@/pages/admin/UserManagement';
import { CompanyManagement } from '@/pages/admin/CompanyManagement';
import { WasteManagement } from '@/pages/admin/WasteManagement';
import { AdminBuyerRequirements } from '@/pages/admin/AdminBuyerRequirements';
import { AIMonitoring } from '@/pages/admin/AIMonitoring';
import { AIEvaluation } from '@/pages/admin/AIEvaluation';
import { Reports } from '@/pages/admin/Reports';
import { AIGraphExplorer } from '@/pages/shared/AIGraphExplorer';
import { Deals } from '@/pages/shared/Deals';
import { ESGAnalytics } from '@/pages/shared/ESGAnalytics';
import { CompanyProfile } from '@/pages/shared/CompanyProfile';
import { SearchResults } from '@/pages/shared/SearchResults';
import { HelpCenter } from '@/pages/shared/HelpCenter';
import { Onboarding } from '@/pages/shared/Onboarding';
import { AboutProject } from '@/pages/shared/AboutProject';
import { ChatDashboard } from '@/pages/chat/ChatDashboard';
import { NotificationCenter } from '@/pages/notifications/NotificationCenter';
import { PaymentsPage } from '@/pages/payments/PaymentsPage';
import { BuyerPaymentsPage } from '@/pages/buyer/BuyerPaymentsPage';
import { ManufacturerPaymentsPage } from '@/pages/manufacturer/ManufacturerPaymentsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PageWrapper } from '@/layout/PageWrapper';

// Role-Aware Redirect for Generic Application Route
const AppRedirect: React.FC = () => {
  const { user } = useAuth() as { user: any };
  const rawRole = (user?.role?.name || user?.role || '').toString().toLowerCase().trim();
  if (rawRole === 'buyer') return <Navigate to="/buyer/dashboard" replace />;
  if (rawRole === 'admin' || rawRole === 'administrator') return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/manufacturer/dashboard" replace />;
};

// Role-Aware Dynamic Payments View
const DynamicPaymentsView: React.FC = () => {
  const { user } = useAuth() as { user: any };
  const rawRole = (user?.role?.name || user?.role || '').toString().toLowerCase().trim();
  if (rawRole === 'buyer') return <BuyerPaymentsPage />;
  return <ManufacturerPaymentsPage />;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Auth Standalone Public Routes */}
      <Route path="/login" element={<PageWrapper><Login /></PageWrapper>} />
      <Route path="/register" element={<PageWrapper><Register /></PageWrapper>} />
      <Route path="/select-role" element={<PageWrapper><SelectRole /></PageWrapper>} />
      <Route path="/forgot-password" element={<PageWrapper><ForgotPassword /></PageWrapper>} />
      <Route path="/reset-password" element={<PageWrapper><ResetPassword /></PageWrapper>} />
      <Route path="/verify-otp" element={<PageWrapper><VerifyOTP /></PageWrapper>} />

      {/* Landing Layout Public Routes */}
      <Route element={<LandingLayout />}>
        <Route path="/" element={<PageWrapper><LandingPage /></PageWrapper>} />
        <Route path="/auth" element={<PageWrapper><Auth /></PageWrapper>} />
        <Route path="/about" element={<PageWrapper><AboutPage /></PageWrapper>} />
        <Route path="/about-project" element={<PageWrapper><AboutProject /></PageWrapper>} />
        <Route path="/features" element={<PageWrapper><FeaturesPage /></PageWrapper>} />
        <Route path="/contact" element={<PageWrapper><ContactPage /></PageWrapper>} />
        <Route path="*" element={<PageWrapper><NotFoundPage /></PageWrapper>} />
      </Route>

      {/* Application Layout Protected Routes */}
      <Route element={<AppLayout />}>
        {/* Shared Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<AppRedirect />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/help" element={<HelpCenter />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/notifications" element={<NotificationCenter />} />
          <Route path="/chat" element={<ChatDashboard />} />
          <Route path="/orders" element={<Deals />} />
          <Route path="/orders/:orderId" element={<Deals />} />
          <Route path="/deals" element={<Deals />} />
          <Route path="/deals/:dealId" element={<Deals />} />
          <Route path="/payments" element={<DynamicPaymentsView />} />
          <Route path="/esg" element={<ESGAnalytics />} />
          <Route path="/company/:id" element={<CompanyProfile />} />
          <Route path="/ai-graph" element={<AIGraphExplorer />} />
          <Route path="/project-architecture" element={<AboutProject />} />
        </Route>

        {/* Manufacturer Protected Routes */}
        <Route element={<ProtectedRoute allowedRoles={['Manufacturer'] as any} />}>
          <Route path="/manufacturer/dashboard" element={<Dashboard />} />
          <Route path="/manufacturer/upload" element={<UploadWaste />} />
          <Route path="/manufacturer/listings" element={<MyListings />} />
          <Route path="/manufacturer/orders" element={<Deals />} />
          <Route path="/manufacturer/orders/:orderId" element={<Deals />} />
          <Route path="/manufacturer/deals" element={<Deals />} />
          <Route path="/manufacturer/deals/:dealId" element={<Deals />} />
          <Route path="/manufacturer/payments" element={<ManufacturerPaymentsPage />} />
          <Route path="/manufacturer/ai-recommendations" element={<AIRecommendations />} />
          <Route path="/manufacturer/buyer-requests" element={<BuyerRequests />} />
          <Route path="/manufacturer/analytics" element={<Analytics />} />
          <Route path="/manufacturer/messages" element={<ChatDashboard />} />
          <Route path="/manufacturer/settings" element={<Settings />} />
          <Route path="/manufacturer/preferences" element={<PreferencesPage />} />
        </Route>

        {/* Buyer Protected Routes */}
        <Route element={<ProtectedRoute allowedRoles={['Buyer'] as any} />}>
          <Route path="/buyer/dashboard" element={<BuyerDashboard />} />
          <Route path="/buyer/requirements" element={<MaterialRequirements />} />
          <Route path="/buyer/orders" element={<Deals />} />
          <Route path="/buyer/orders/:orderId" element={<Deals />} />
          <Route path="/buyer/deals" element={<Deals />} />
          <Route path="/buyer/deals/:dealId" element={<Deals />} />
          <Route path="/buyer/payments" element={<BuyerPaymentsPage />} />
          <Route path="/buyer/ai-recommendations" element={<BuyerAIRecommendations />} />
          <Route path="/buyer/marketplace" element={<Marketplace />} />
          <Route path="/buyer/favorites" element={<Favorites />} />
          <Route path="/buyer/purchase-requests" element={<PurchaseRequests />} />
          <Route path="/buyer/messages" element={<ChatDashboard />} />
          <Route path="/buyer/settings" element={<Settings />} />
          <Route path="/buyer/preferences" element={<PreferencesPage />} />
        </Route>

        {/* Admin Protected Routes */}
        <Route element={<ProtectedRoute allowedRoles={['Admin', 'Administrator'] as any} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/orders" element={<Deals />} />
          <Route path="/admin/orders/:orderId" element={<Deals />} />
          <Route path="/admin/deals" element={<Deals />} />
          <Route path="/admin/deals/:dealId" element={<Deals />} />
          <Route path="/admin/payments" element={<PaymentsPage />} />
          <Route path="/admin/users" element={<UserManagement />} />
          <Route path="/admin/companies" element={<CompanyManagement />} />
          <Route path="/admin/waste" element={<WasteManagement />} />
          <Route path="/admin/buyer-requirements" element={<AdminBuyerRequirements />} />
          <Route path="/admin/ai-monitoring" element={<AIMonitoring />} />
          <Route path="/admin/ai-evaluation" element={<AIEvaluation />} />
          <Route path="/admin/reports" element={<Reports />} />
          <Route path="/admin/settings" element={<Settings />} />
          <Route path="/admin/preferences" element={<PreferencesPage />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default AppRoutes;
