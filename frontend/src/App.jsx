import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import UserDashboardPage from './pages/user/UserDashboardPage';
import PackageCatalogPage from './pages/user/PackageCatalogPage';
import PackageDetailPage from './pages/user/PackageDetailPage';
import GuestRoute from './components/guards/GuestRoute';
import ProtectedRoute from './components/guards/ProtectedRoute';
import { useAuthStore } from './store/useAuthStore';

function HomeRoute() {
  const { user, token } = useAuthStore();

  if (token && user) {
    if (user.role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <UserDashboardPage />;
  }

  return <LandingPage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Beranda Adaptif: Landing Page jika belum login, Dashboard User jika sudah login */}
        <Route path="/" element={<HomeRoute />} />

        {/* Area Autentikasi (Dilindungi GuestRoute) */}
        <Route
          path="/login"
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestRoute>
              <RegisterPage />
            </GuestRoute>
          }
        />

        {/* Area Peserta (User) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRole="user">
              <UserDashboardPage />
            </ProtectedRoute>
          }
        />

<Route
          path="/packages"
          element={
            <ProtectedRoute allowedRole="user">
              <PackageCatalogPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/packages/:id"
          element={
            <ProtectedRoute allowedRole="user">
              <PackageDetailPage />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}