import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import CustomCursor from "@/components/CustomCursor";
import ScrollToTop from "@/components/ScrollToTop";
import { useAuth } from "@/hooks/useAuth";
import { useReferral } from "@/hooks/useReferral";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import JVPage from "./pages/JVPage";
import AffiliatePage from "./pages/AffiliatePage";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import IncomeDisclaimer from "./pages/IncomeDisclaimer";
import Success from "./pages/Success";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import DashboardLayout from "./components/dashboard/DashboardLayout";
import DashboardOverview from "./pages/dashboard/DashboardOverview";
import TrendRadar from "./pages/dashboard/TrendRadar";
import ContentFactory from "./pages/dashboard/ContentFactory";
import LeadHunter from "./pages/dashboard/LeadHunter";
import DistributionHub from "./pages/dashboard/DistributionHub";
import GrowthAnalytics from "./pages/dashboard/GrowthAnalytics";
import SocialAccounts from "./pages/dashboard/SocialAccounts";
import ApiKeys from "./pages/dashboard/ApiKeys";
import AffiliateAdmin from "./pages/dashboard/AffiliateAdmin";
import Settings from "./pages/dashboard/Settings";

const queryClient = new QueryClient();

const AppContent = () => {
  const { user, loading, error } = useAuth();
  // Initialize referral tracking on every route
  useReferral();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-primary animate-pulse">Initializing Viral Agent One...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="max-w-md w-full glass-card p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl font-syne font-bold text-foreground mb-4">
            Configuration Error
          </h2>
          <p className="text-muted-foreground mb-6">
            {error}
          </p>
          <div className="text-sm text-muted-foreground">
            Please check your <code className="bg-muted px-2 py-1 rounded">.env</code> file and ensure Supabase credentials are correct.
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <CustomCursor />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <Signup />} />
        <Route path="/jv" element={<JVPage />} />
        <Route path="/affiliate" element={user ? <AffiliatePage /> : <Navigate to="/login" />} />
        <Route path="/ref/:code" element={<Navigate to="/" replace />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/disclaimer" element={<IncomeDisclaimer />} />
        <Route path="/success" element={<Success />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin/dashboard" element={<AffiliateAdmin />} />
        <Route path="/dashboard" element={user ? <DashboardLayout /> : <Navigate to="/login" />}>
          <Route index element={<DashboardOverview />} />
          <Route path="trends" element={<TrendRadar />} />
          <Route path="content" element={<ContentFactory />} />
          <Route path="leads" element={<LeadHunter />} />
          <Route path="distribution" element={<DistributionHub />} />
          <Route path="analytics" element={<GrowthAnalytics />} />
          <Route path="social-accounts" element={<SocialAccounts />} />
          <Route path="api-keys" element={<ApiKeys />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <AppContent />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
