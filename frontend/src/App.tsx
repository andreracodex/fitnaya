import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RoleGuard } from '@/components/guards/RoleGuard';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { MemberDashboardPage } from '@/pages/member/MemberDashboardPage';
import { OwnerPortalPage } from '@/pages/owner/OwnerPortalPage';
import { FeaturesPage } from '@/pages/public/FeaturesPage';
import { LandingPage } from '@/pages/public/LandingPage';
import { LoginPage } from '@/pages/public/LoginPage';
import { NewsDetailPage } from '@/pages/public/NewsDetailPage';
import { NewsPage } from '@/pages/public/NewsPage';
import { PackagesPage } from '@/pages/public/PackagesPage';
import { RegisterPage } from '@/pages/public/RegisterPage';
import { StaffPortalPage } from '@/pages/staff/StaffPortalPage';
import { SuperAdminPortalPage } from '@/pages/superadmin/SuperAdminPortalPage';
import { TrainerPortalPage } from '@/pages/trainer/TrainerPortalPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/paket" element={<PackagesPage />} />
              <Route path="/fitur" element={<FeaturesPage />} />
              <Route path="/news" element={<NewsPage />} />
              <Route path="/news/:slug" element={<NewsDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/member"
                element={
                  <RoleGuard allowed={['member']}>
                    <MemberDashboardPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/staff"
                element={
                  <RoleGuard allowed={['staff', 'owner']}>
                    <StaffPortalPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/trainer"
                element={
                  <RoleGuard allowed={['trainer', 'staff', 'owner']}>
                    <TrainerPortalPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/owner"
                element={
                  <RoleGuard allowed={['owner']}>
                    <OwnerPortalPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/superadmin"
                element={
                  <RoleGuard allowed={['super_admin']}>
                    <SuperAdminPortalPage />
                  </RoleGuard>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
