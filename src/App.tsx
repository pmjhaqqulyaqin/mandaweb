import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { FloatingActionButton, ScrollToTopButton } from '@/ui';
import { Toaster } from 'sonner';
import { useFavicon } from './hooks/useFavicon';
import { AdminAuthProvider } from './pages/admin/AdminAuthContext';
import { ProtectedAdminRoute } from './pages/admin/ProtectedAdminRoute';

// Lazy loading all public & standalone admin pages
const LandingPage = React.lazy(() => import('./pages/LandingPage').then(m => ({ default: m.LandingPage })));
const NewsPage = React.lazy(() => import('./pages/NewsPage').then(m => ({ default: m.NewsPage })));
const NewsDetailPage = React.lazy(() => import('./pages/NewsDetailPage').then(m => ({ default: m.NewsDetailPage })));
const GalleryPage = React.lazy(() => import('./pages/GalleryPage').then(m => ({ default: m.GalleryPage })));
const DynamicPage = React.lazy(() => import('./pages/DynamicPage').then(m => ({ default: m.DynamicPage })));
const AlumniPage = React.lazy(() => import('./pages/alumni/AlumniPage').then(m => ({ default: m.AlumniPage })));
const PrestasiPage = React.lazy(() => import('./pages/PrestasiPage').then(m => ({ default: m.PrestasiPage })));
const PrestasiDetailPage = React.lazy(() => import('./pages/PrestasiDetailPage').then(m => ({ default: m.PrestasiDetailPage })));
const PPDBInfoPage = React.lazy(() => import('./pages/ppdb/PPDBInfoPage').then(m => ({ default: m.PPDBInfoPage })));
const MaintenancePage = React.lazy(() => import('./pages/MaintenancePage').then(m => ({ default: m.MaintenancePage })));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));
const AdminLoginPage = React.lazy(() => import('./pages/admin/AdminLoginPage').then(m => ({ default: m.AdminLoginPage })));
const AdminSetupPage = React.lazy(() => import('./pages/admin/AdminSetupPage').then(m => ({ default: m.AdminSetupPage })));
const AdminDashboardPage = React.lazy(() => import('./pages/admin/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));

// Lazy-load MaintenanceGuard
const MaintenanceGuard = React.lazy(() => import('./components/MaintenanceGuard').then(m => ({ default: m.MaintenanceGuard })));

// Loading fallback
const PageSpinner = () => (
  <div className="flex h-screen w-full items-center justify-center bg-gray-50">
    <div className="w-10 h-10 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
  </div>
);

// ============================================================
// ScrollToTop — scrolls to top on route change
// ============================================================
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// ============================================================
// App Component
// ============================================================
function AppRoutes() {
  useFavicon();

  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageSpinner />}>
        <Routes>
          {/* ━━ Public Website Routes ━━ */}
          <Route path="/" element={
            <MaintenanceGuard><LandingPage /></MaintenanceGuard>
          } />
          <Route path="/news" element={
            <MaintenanceGuard><NewsPage /></MaintenanceGuard>
          } />
          <Route path="/news/:id" element={
            <MaintenanceGuard><NewsDetailPage /></MaintenanceGuard>
          } />
          <Route path="/gallery" element={
            <MaintenanceGuard><GalleryPage /></MaintenanceGuard>
          } />
          <Route path="/page/:slug" element={
            <MaintenanceGuard><DynamicPage /></MaintenanceGuard>
          } />
          <Route path="/ppdb" element={
            <MaintenanceGuard><PPDBInfoPage /></MaintenanceGuard>
          } />
          <Route path="/alumni" element={
            <MaintenanceGuard><AlumniPage /></MaintenanceGuard>
          } />
          <Route path="/prestasi" element={
            <MaintenanceGuard><PrestasiPage /></MaintenanceGuard>
          } />
          <Route path="/prestasi/:slug" element={
            <MaintenanceGuard><PrestasiDetailPage /></MaintenanceGuard>
          } />

          {/* ━━ Maintenance Page (direct access) ━━ */}
          <Route path="/maintenance" element={<MaintenancePage />} />

          {/* ━━ Standalone Public Website Admin Routes ━━ */}
          <Route path="/login" element={<AdminLoginPage />} />
          <Route path="/setup-admin" element={<AdminSetupPage />} />
          <Route path="/dashboard" element={
            <ProtectedAdminRoute><AdminDashboardPage /></ProtectedAdminRoute>
          } />
          <Route path="/dashboard/*" element={
            <ProtectedAdminRoute><AdminDashboardPage /></ProtectedAdminRoute>
          } />

          {/* ━━ 404 ━━ */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>

      {/* Global UI components */}
      <FloatingActionButton />
      <ScrollToTopButton />
      <Toaster
        position="top-center"
        toastOptions={{
          className: 'text-sm',
          duration: 3000,
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <AppRoutes />
      </AdminAuthProvider>
    </BrowserRouter>
  );
}
