import { Link, Navigate, NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Image, CalendarDays, Radio, MapPin, CreditCard, HeartHandshake, Settings, Users, ScrollText, LogOut } from "lucide-react";
import BrandLogo from "../components/ui/BrandLogo";

const links = [
  ["Overview", "", LayoutDashboard],
  ["Messages", "messages", Image],
  ["Programme Flyers", "flyers", CalendarDays],
  ["Services & Livestreams", "events", Radio],
  ["Giving Details", "giving", CreditCard],
  ["Church Locations", "locations", MapPin],
  ["Prayer & Visitors", "engagement", HeartHandshake],
  ["Website Settings", "settings", Settings],
  ["Administrators", "admins", Users],
  ["Activity Log", "activity", ScrollText],
];

export default function AdminLayout() {
  const token = localStorage.getItem("cam_token");
  if (!token) return <Navigate to="/admin/login" replace />;

  const logout = () => {
    localStorage.removeItem("cam_token");
    window.location.assign("/admin/login");
  };

  return (
    <div className="min-h-screen bg-brand-background md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-brand-border bg-brand-surface px-4 py-5 md:min-h-screen md:border-b-0 md:border-r">
        <Link to="/" className="block"><BrandLogo className="h-12 w-48" /></Link>
        <nav className="mt-6 flex gap-2 overflow-x-auto md:flex-col">
          {links.map(([label, section, Icon]) => (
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
