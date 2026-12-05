import { useEffect, useState } from "react";
import { Link, Navigate, NavLink, Outlet, useLocation } from "react-router-dom";
import { LayoutDashboard, BookOpen, Radio, Megaphone, MapPin, CreditCard, HeartHandshake, UserRound, Settings, Users, ScrollText, LogOut } from "lucide-react";
import BrandLogo from "../ui/BrandLogo";
import { api } from "../services/api";

const links = [
  ["Overview", "", LayoutDashboard],
  ["Messages", "messages", BookOpen],
  ["Services & Livestreams", "events", Radio],
  ["Announcements", "announcements", Megaphone],
  ["Giving Details", "giving", CreditCard],
  ["Church Locations", "locations", MapPin],
  ["Prayer Requests", "prayer-requests", HeartHandshake],
  ["First-Time Visitors", "visitors", UserRound],
  ["Website Settings", "settings", Settings],
  ["Administrators", "admins", Users],
  ["Activity Log", "activity", ScrollText],
];

export default function AdminLayout() {
  const token = localStorage.getItem("cam_token");
  const location = useLocation();
  const [role, setRole] = useState("");

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    api("/auth/me")
      .then(({ data }) => active && setRole(data.role))
      .catch(() => {
        localStorage.removeItem("cam_token");
        window.location.assign("/admin/login");
      });
    return () => {
      active = false;
    };
  }, [token]);

  if (!token) return <Navigate to="/admin/login" replace />;
  if (!role) return <p className="p-8 text-brand-muted">Loading administrator access...</p>;
  if (role === "media_admin" && ["/admin/prayer-requests", "/admin/admins"].some((path) => location.pathname.startsWith(path))) {
    return <Navigate to="/admin" replace />;
  }

  const visibleLinks = role === "super_admin"
    ? links
    : role === "media_admin"
      ? links.filter(([, section]) => !["prayer-requests", "admins"].includes(section))
      : [];

  const logout = () => {
    localStorage.removeItem("cam_token");
    window.location.assign("/admin/login");
  };

  return (
    <div className="min-h-screen bg-brand-background md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-brand-border bg-brand-surface px-4 py-5 md:sticky md:top-0 md:h-screen md:self-start md:overflow-y-auto md:border-b-0 md:border-r">
        <Link to="/" className="block"><BrandLogo className="h-12 w-48" /></Link>
        <nav className="mt-6 flex gap-2 overflow-x-auto md:flex-col">
          {visibleLinks.map(([label, section, Icon]) => (
            <NavLink key={section} to={section ? `/admin/${section}` : "/admin"} end={!section} className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${isActive ? "bg-brand-primary text-black" : "text-brand-muted hover:bg-brand-card hover:text-brand-white"}`}>
              <Icon className="h-4 w-4" />{label}
            </NavLink>
          ))}
        </nav>
        <button onClick={logout} className="mt-4 flex w-full items-center gap-3 px-3 py-2 text-sm text-brand-muted hover:text-brand-white"><LogOut className="h-4 w-4" />Sign out</button>
      </aside>
      <main className="min-w-0 p-4 md:p-8"><Outlet /></main>
    </div>
  );
}
