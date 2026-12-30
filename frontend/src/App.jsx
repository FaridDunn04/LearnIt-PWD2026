import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/public/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import UserDashboardPage from './pages/user/UserDashboardPage';
import PackageCatalogPage from './pages/user/PackageCatalogPage';
import PackageDetailPage from './pages/user/PackageDetailPage';
import ExamRoomPage from './pages/user/ExamRoomPage';
import ExamResultPage from './pages/user/ExamResultPage';
import MyClassesPage from './pages/user/MyClassesPage';
import ScoreHistoryPage from './pages/user/ScoreHistoryPage';
import ProfilePage from './pages/user/ProfilePage';
import FaqPage from './pages/user/FaqPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import ManagePackagesPage from './pages/admin/ManagePackagesPage';
import ManageUsersPage from './pages/admin/ManageUsersPage'; 
import ManageQuestionsPage from './pages/admin/ManageQuestionsPage';
import DosenDashboardPage from './pages/dosen/DosenDashboardPage';
import ManageClassesPage from './pages/dosen/ManageClassesPage';
import ClassDetailPage from './pages/dosen/ClassDetailPage';
import DosenQuestionsPage from './pages/dosen/DosenQuestionsPage';
import DosenQuestionFormPage from './pages/dosen/DosenQuestionFormPage';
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
        <Route
          path="/exam/:id"
          element={
            <ProtectedRoute allowedRole="user">
              <ExamRoomPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/attempts/:attemptId/result"
          element={
            <ProtectedRoute allowedRole="user">
              <ExamResultPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/classes"
          element={
            <ProtectedRoute allowedRole="user">
              <MyClassesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute allowedRole="user">
              <ScoreHistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRole={null}>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/faq"
          element={
            <ProtectedRoute allowedRole={null}>
              <FaqPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/packages"
          element={
            <ProtectedRoute allowedRole="admin">
              <ManagePackagesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/packages/:id/questions"
          element={
            <ProtectedRoute allowedRole="admin">
              <ManageQuestionsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRole="admin">
              <ManageUsersPage />
            </ProtectedRoute>
          }
        />

        {/* Route Khusus Dosen */}
        <Route
          path="/dosen/dashboard"
          element={
            <ProtectedRoute allowedRole="dosen">
              <DosenDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dosen/classes"
          element={
            <ProtectedRoute allowedRole="dosen">
              <ManageClassesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dosen/classes/:id"
          element={
            <ProtectedRoute allowedRole="dosen">
              <ClassDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dosen/packages/:id/questions"
          element={
            <ProtectedRoute allowedRole="dosen">
              <DosenQuestionsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dosen/packages/:id/questions/new"
          element={
            <ProtectedRoute allowedRole="dosen">
              <DosenQuestionFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dosen/packages/:id/questions/:questionId/edit"
          element={
            <ProtectedRoute allowedRole="dosen">
              <DosenQuestionFormPage />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}