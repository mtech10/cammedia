import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import LoadingScreen from "./components/ui/LoadingScreen";
import PublicLayout from "./layouts/PublicLayout";
import AdminLayout from "./layouts/AdminLayout";
import HomePage from "./pages/public/HomePage";
import MessagesPage from "./pages/public/MessagesPage";
import LoginPage from "./pages/admin/LoginPage";
import DashboardPage from "./pages/admin/DashboardPage";
import AdminPage from "./pages/admin/AdminPage";
import EventsPage from "./pages/admin/EventsPage";
import GivingPage from "./pages/admin/GivingPage";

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
        </Route>
        <Route path="admin/login" element={<LoginPage />} />
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="giving" element={<GivingPage />} />
          <Route path=":section" element={<AdminPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {isLoading && <LoadingScreen />}
    </>
  );
}

export default App;
