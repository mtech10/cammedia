import { useCallback, useEffect, useState } from "react";
import { api } from "../../services/api";
import Button from "../../ui/Button";
import Card from "../../ui/Card";

const roles = ["super_admin", "media_admin", "programme_admin", "content_editor", "engagement_admin"];
const emptyForm = { name: "", email: "", password: "", role: "content_editor" };

function roleLabel(role) {
  return role.replaceAll("_", " ");
}

export default function AdministratorsPage() {
  const [admins, setAdmins] = useState([]);
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    const [adminResult, currentResult] = await Promise.all([api("/admin/admins"), api("/auth/me")]);
    return {
      admins: adminResult.data || [],
      currentAdmin: currentResult.data,
    };
  }, []);

  useEffect(() => {
    let active = true;
    load()
      .then(({ admins: loadedAdmins, currentAdmin: loadedCurrentAdmin }) => {
        if (active) {
          setAdmins(loadedAdmins);
          setCurrentAdmin(loadedCurrentAdmin);
        }
      })
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [load]);

  const createAdmin = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await api("/admin/admins", { method: "POST", body: JSON.stringify(form) });
      setForm(emptyForm);
      const { admins: loadedAdmins, currentAdmin: loadedCurrentAdmin } = await load();
      setAdmins(loadedAdmins);
      setCurrentAdmin(loadedCurrentAdmin);
      setSuccess("Administrator added.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const updateAdmin = async (admin, updates) => {
    const id = admin._id || admin.id;
    setError("");
    try {
      const result = await api(`/admin/admins/${id}`, { method: "PUT", body: JSON.stringify(updates) });
      setAdmins((current) => current.map((item) => (item._id || item.id) === id ? { ...item, ...result.data, _id: item._id } : item));
      setSuccess(`${admin.name}'s administrator record updated.`);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">Super admin controls</p>
      <h1 className="mt-2 text-3xl font-bold">Administrators</h1>
      <p className="mt-2 text-sm text-brand-muted">Add administrators and assign or change their access roles. Passwords must be at least 12 characters.</p>
      {error && <p role="alert" className="mt-5 text-sm text-red-400">{error}</p>}
      {success && <p role="status" className="mt-5 text-sm text-green-500">{success}</p>}

      <Card className="mt-6">
        <h2 className="text-lg font-bold">Add an administrator</h2>
        <form onSubmit={createAdmin} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">Full name *
            <input required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary" />
          </label>
          <label className="text-sm font-semibold">Email *
            <input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary" />
          </label>
          <label className="text-sm font-semibold">Temporary password *
            <input required type="password" minLength={12} autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary" />
          </label>
          <label className="text-sm font-semibold">Role *
            <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 capitalize">
              {roles.map((role) => <option key={role} value={role}>{roleLabel(role)}</option>)}
            </select>
          </label>
          <div className="sm:col-span-2"><Button type="submit" loading={saving}>Add administrator</Button></div>
        </form>
      </Card>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Administrator accounts</h2>
        {loading ? <p className="mt-4 text-brand-muted">Loading administrators...</p> : admins.length ? (
          <div className="mt-4 space-y-3">
            {admins.map((admin) => {
              const id = admin._id || admin.id;
              const isCurrentAdmin = id === currentAdmin?.id;
              return (
                <Card key={id} className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <h3 className="font-bold">{admin.name}{isCurrentAdmin ? " (you)" : ""}</h3>
                    <p className="mt-1 text-sm text-brand-muted">{admin.email}</p>
                    <p className="mt-1 text-xs text-brand-muted">{admin.active ? "Active" : "Inactive"}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="text-xs font-semibold text-brand-muted">
                      Role
                      <select disabled={isCurrentAdmin} value={admin.role} onChange={(event) => updateAdmin(admin, { role: event.target.value })} className="mt-1 block rounded-lg border border-brand-border bg-brand-background px-3 py-2 capitalize disabled:opacity-60">
                        {roles.map((role) => <option key={role} value={role}>{roleLabel(role)}</option>)}
                      </select>
                    </label>
                    <Button type="button" variant="secondary" size="sm" disabled={isCurrentAdmin} onClick={() => updateAdmin(admin, { active: !admin.active })}>
                      {admin.active ? "Deactivate" : "Activate"}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : <Card className="mt-4"><p className="text-sm text-brand-muted">No administrator accounts found.</p></Card>}
      </section>
    </div>
  );
}
