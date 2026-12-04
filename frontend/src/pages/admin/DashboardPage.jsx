import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import Card from "../../ui/Card";

export default function DashboardPage() {
  const [admin, setAdmin] = useState(null);
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api("/auth/me"), api("/admin/overview")])
      .then(([adminResult, overviewResult]) => {
        setAdmin(adminResult.data);
        setOverview(overviewResult.data);
      })
      .catch((requestError) => setError(requestError.message));
  }, []);

  const cards = [
    ["Messages", overview?.messages, "/admin/messages"],
    ["Services", overview?.events, "/admin/events"],
    ["Locations", overview?.locations, "/admin/locations"],
    ["Giving details", overview?.giving, "/admin/giving"],
    ["Prayer requests", overview?.prayerRequests, "/admin/prayer-requests"],
    ["First-time visitors", overview?.visitors, "/admin/visitors"],
    ...(overview?.admins !== null && overview?.admins !== undefined ? [["Administrators", overview.admins, "/admin/admins"]] : []),
  ];
  const permissions = {
    media_admin: ["messages"],
    programme_admin: ["events"],
    content_editor: ["locations", "giving"],
    engagement_admin: ["prayer-requests", "visitors"],
  };
  const visibleCards = admin?.role === "super_admin"
    ? cards
    : admin
      ? cards.filter(([, , to]) => (permissions[admin.role] || []).includes(to.split("/").pop()))
      : [];

  return (
    <div>
      <p className="text-xs uppercase tracking-widest text-brand-primary">Administration</p>
      <h1 className="mt-2 text-3xl font-bold">Dashboard</h1>
      {error && <p role="alert" className="mt-4 text-red-400">{error}</p>}
      {admin && <p className="mt-2 text-brand-muted">Signed in as {admin.name} · {admin.role.replaceAll("_", " ")}</p>}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visibleCards.map(([label, count, to]) => (
          <Link key={label} to={to} className="rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary">
            <Card hoverable className="h-full">
              <p className="text-sm text-brand-muted">{label}</p>
              <p className="mt-2 text-2xl font-bold">{count ?? "—"}</p>
              <p className="mt-2 text-xs text-brand-muted">View and manage</p>
            </Card>
          </Link>
        ))}
      </div>
      <Card className="mt-6"><h2 className="font-bold">Getting started</h2><p className="mt-2 text-sm leading-6 text-brand-muted">Overview counts are live from MongoDB. Add and publish your messages, services, locations, and other ministry details to make them available on the public website.</p></Card>
    </div>
  );
}
