import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { SiteProvider } from './context/SiteContext';
import PublicLayout from './components/public/PublicLayout';
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import ServicesPage from './pages/public/ServicesPage';
import GalleryPage from './pages/public/GalleryPage';
import TeamPage from './pages/public/TeamPage';
import BookingPage from './pages/public/BookingPage';
import ContactPage from './pages/public/ContactPage';

import AdminLayout from './components/admin/AdminLayout';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminPagesCMS from './pages/admin/AdminPagesCMS';
import AdminServicesPage from './pages/admin/AdminServicesPage';
import AdminGalleryPage from './pages/admin/AdminGalleryPage';
import AdminTeamPage from './pages/admin/AdminTeamPage';
import AdminTestimonialsPage from './pages/admin/AdminTestimonialsPage';
import AdminEnquiriesPage from './pages/admin/AdminEnquiriesPage';
import AdminMediaLibraryPage from './pages/admin/AdminMediaLibraryPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminProfileSecurityPage from './pages/admin/AdminProfileSecurityPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AdminApp() {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.admin) setAdmin(data.admin);
      })
      .finally(() => setChecking(false));
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAdmin(null);
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#111215] text-slate-300 flex items-center justify-center text-xs uppercase tracking-widest">
        Verifying Admin Session...
      </div>
    );
  }

  if (!admin) {
    return <AdminLoginPage onLoginSuccess={(u) => setAdmin(u)} />;
  }

  return (
    <AdminLayout admin={admin} onLogout={handleLogout}>
      <Routes>
        <Route path="/" element={<AdminDashboardPage />} />
        <Route path="/pages/home" element={<AdminPagesCMS pageSlug="home" />} />
        <Route path="/pages/about" element={<AdminPagesCMS pageSlug="about" />} />
        <Route path="/services" element={<AdminServicesPage />} />
        <Route path="/gallery" element={<AdminGalleryPage mediaTypeFilter="image" />} />
        <Route path="/videos" element={<AdminGalleryPage mediaTypeFilter="video" />} />
        <Route path="/team" element={<AdminTeamPage />} />
        <Route path="/testimonials" element={<AdminTestimonialsPage />} />
        <Route path="/enquiries" element={<AdminEnquiriesPage mode="enquiries" />} />
        <Route path="/bookings" element={<AdminEnquiriesPage mode="bookings" />} />
        <Route path="/media" element={<AdminMediaLibraryPage />} />
        <Route path="/settings/whatsapp" element={<AdminSettingsPage section="whatsapp" />} />
        <Route path="/settings/contact" element={<AdminSettingsPage section="contact" />} />
        <Route path="/settings/social" element={<AdminSettingsPage section="social" />} />
        <Route path="/settings/header" element={<AdminSettingsPage section="header" />} />
        <Route path="/settings/footer" element={<AdminSettingsPage section="footer" />} />
        <Route path="/settings/navigation" element={<AdminSettingsPage section="navigation" />} />
        <Route path="/settings/seo" element={<AdminSettingsPage section="seo" />} />
        <Route path="/settings/appearance" element={<AdminSettingsPage section="appearance" />} />
        <Route path="/profile" element={<AdminProfileSecurityPage mode="profile" onProfileUpdate={setAdmin} />} />
        <Route path="/security" element={<AdminProfileSecurityPage mode="security" />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminLayout>
  );
}

function PublicApp() {
  return (
    <SiteProvider>
      <PublicLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PublicLayout>
    </SiteProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        <Route path="/*" element={<PublicApp />} />
      </Routes>
    </BrowserRouter>
  );
}
