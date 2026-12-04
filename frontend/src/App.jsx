import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import LoadingScreen from "./ui/LoadingScreen";
import PublicLayout from "./layouts/PublicLayout";
import AdminLayout from "./layouts/AdminLayout";
import HomePage from "./pages/public/HomePage";
import MessagesPage from "./pages/public/MessagesPage";
import AnnouncementDetailsPage from "./pages/public/AnnouncementDetailsPage";
import LoginPage from "./pages/admin/LoginPage";
import DashboardPage from "./pages/admin/DashboardPage";
import ActivityLogPage from "./pages/admin/ActivityLogPage";
import EventsPage from "./pages/admin/EventsPage";
import GivingPage from "./pages/admin/GivingPage";
import MessagesAdminPage from "./pages/admin/MessagesAdminPage";
import LocationsAdminPage from "./pages/admin/LocationsAdminPage";
import EngagementPage from "./pages/admin/EngagementPage";
import AdministratorsPage from "./pages/admin/AdministratorsPage";
import SettingsPage from "./pages/admin/SettingsPage";
import AnnouncementsPage from "./pages/admin/AnnouncementsPage";

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 1400);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="announcements/:id" element={<AnnouncementDetailsPage />} />
        </Route>
        <Route path="admin/login" element={<LoginPage />} />
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="messages" element={<MessagesAdminPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="announcements" element={<AnnouncementsPage />} />
          <Route path="giving" element={<GivingPage />} />
          <Route path="locations" element={<LocationsAdminPage />} />
          <Route path="prayer-requests" element={<EngagementPage type="prayer" />} />
          <Route path="visitors" element={<EngagementPage type="visitor" />} />
          <Route path="admins" element={<AdministratorsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="activity" element={<ActivityLogPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {isLoading && <LoadingScreen />}
    </>
  );
}

export default App;
