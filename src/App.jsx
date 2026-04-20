// ─── App.jsx — Root: Providers + Router + Lazy Pages ─────────────────────────
import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './context/AuthContext';
import { TripProvider } from './context/TripContext';
import { UIProvider }   from './context/UIContext';

import ProtectedRoute   from './components/auth/ProtectedRoute';
import AppLayout        from './components/common/AppLayout';
import LoadingSpinner   from './components/common/LoadingSpinner';

// ── React.lazy — code-split every page (Step 3: React.lazy + Suspense) ───────
const LoginPage     = lazy(() => import('./pages/LoginPage'));
const SignupPage    = lazy(() => import('./pages/SignupPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const TripsPage     = lazy(() => import('./pages/TripsPage'));
const TripDetailPage= lazy(() => import('./pages/TripDetailPage'));
const BudgetPage    = lazy(() => import('./pages/BudgetPage'));
const DocumentsPage = lazy(() => import('./pages/DocumentsPage'));
const NotFoundPage  = lazy(() => import('./pages/NotFoundPage'));

// ── Suspense fallback ─────────────────────────────────────────────────────────
function PageFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center"
         style={{ background: 'var(--bg-primary)' }}>
      <LoadingSpinner size="lg" />
    </div>
  );
}

export default function App() {
  return (
    // ── Provider Hierarchy (outermost → innermost) ────────────────────────────
    <AuthProvider>
      <BrowserRouter>
        <UIProvider>
          <TripProvider>

            {/* Global toast notifications */}
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background:  'var(--bg-tertiary)',
                  color:       'var(--text-primary)',
                  border:      '1px solid var(--border-glass)',
                  borderRadius:'10px',
                  fontSize:    '14px',
                  fontFamily:  'Inter, sans-serif',
                },
                success: { iconTheme: { primary: '#14b8a6', secondary: '#fff' } },
                error:   { iconTheme: { primary: '#f43f5e', secondary: '#fff' } },
                duration: 3500,
              }}
            />

            {/* ── Suspense wraps ALL lazy pages ─────────────────────────────── */}
            <Suspense fallback={<PageFallback />}>
              <Routes>
                {/* Public routes */}
                <Route path="/login"  element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />

                {/* Protected routes — wrapped in AppLayout (sidebar + header) */}
                <Route element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }>
                  <Route index                         element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard"             element={<DashboardPage />} />
                  <Route path="/trips"                 element={<TripsPage />} />
                  <Route path="/trips/:tripId"         element={<TripDetailPage />} />
                  <Route path="/trips/:tripId/budget"  element={<BudgetPage />} />
                  <Route path="/trips/:tripId/documents" element={<DocumentsPage />} />
                </Route>

                {/* 404 */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>

          </TripProvider>
        </UIProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}
