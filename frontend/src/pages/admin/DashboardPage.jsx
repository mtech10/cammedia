import { useEffect, useState } from "react";
import { api } from "../../services/api";
import Card from "../../components/ui/Card";

export default function DashboardPage() {
  const [admin, setAdmin] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/auth/me").then((result) => setAdmin(result.data)).catch((error) => setError(error.message));
  }, []);

  return (
    <div>
      <p className="text-xs uppercase tracking-widest text-brand-primary">Administration</p>
      <h1 className="mt-2 text-3xl font-bold">Dashboard</h1>
      {error && <p role="alert" className="mt-4 text-red-400">{error}</p>}
      {admin && <p className="mt-2 text-brand-muted">Signed in as {admin.name} · {admin.role.replaceAll("_", " ")}</p>}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {["Messages", "Flyers", "Engagement", "Website"].map((label) => (
          <Card key={label}><p className="text-sm text-brand-muted">{label}</p><p className="mt-2 text-2xl font-bold">Manage</p></Card>
        ))}
      </div>
      <Card className="mt-6"><h2 className="font-bold">Getting started</h2><p className="mt-2 text-sm leading-6 text-brand-muted">Use the section navigation to manage approved ministry content. Publicly visible details remain placeholders until verified by ministry administration.</p></Card>
    </div>
  );
}
