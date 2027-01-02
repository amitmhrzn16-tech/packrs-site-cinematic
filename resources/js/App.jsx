import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';

// The admin. The public website is plain HTML from Laravel (resources/views/pages).
const AdminLayout = lazy(() => import('./admin/AdminLayout.jsx'));
const AdminLogin = lazy(() => import('./admin/AdminLogin.jsx'));
const AdminRegister = lazy(() => import('./admin/AdminRegister.jsx'));
const AdminForgotPassword = lazy(() => import('./admin/AdminForgotPassword.jsx'));
const AdminResetPassword = lazy(() => import('./admin/AdminResetPassword.jsx'));
const AdminVerifyEmail = lazy(() => import('./admin/AdminVerifyEmail.jsx'));
const AdminDashboard = lazy(() => import('./admin/AdminDashboard.jsx'));
const AdminBookings = lazy(() => import('./admin/AdminBookings.jsx'));
const AdminRates = lazy(() => import('./admin/AdminRates.jsx'));
const AdminSlack = lazy(() => import('./admin/AdminSlack.jsx'));
const AdminChat = lazy(() => import('./admin/AdminChat.jsx'));
const AdminTracking = lazy(() => import('./admin/AdminTracking.jsx'));
const AdminContent = lazy(() => import('./admin/AdminContent.jsx'));
const AdminSeo = lazy(() => import('./admin/AdminSeo.jsx'));
const AdminUsers = lazy(() => import('./admin/AdminUsers.jsx'));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/register" element={<AdminRegister />} />
          <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />
          <Route path="/admin/reset-password" element={<AdminResetPassword />} />
          <Route path="/admin/verify-email" element={<AdminVerifyEmail />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="rates" element={<AdminRates />} />
            <Route path="slack" element={<AdminSlack />} />
            <Route path="chat" element={<AdminChat />} />
            <Route path="tracking" element={<AdminTracking />} />
            <Route path="content" element={<AdminContent />} />
            <Route path="seo" element={<AdminSeo />} />
            <Route path="users" element={<AdminUsers />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
