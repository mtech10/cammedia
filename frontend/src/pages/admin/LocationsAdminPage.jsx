import { useCallback, useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { api } from "../../services/api";
import Button from "../../ui/Button";
import Card from "../../ui/Card";

const emptyForm = {
  name: "",
  address: "",
  schedule: "",
  phone: "",
  email: "",
  mapUrl: "",
  published: true,
};

export default function LocationsAdminPage() {
  const [locations, setLocations] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchLocations = useCallback(async () => {
    const result = await api("/admin/locations");
    return result.data || [];
  }, []);

  useEffect(() => {
    let active = true;
    fetchLocations()
      .then((data) => active && setLocations(data))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [fetchLocations]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setSuccess("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await api(
        editingId ? `/admin/locations/${editingId}` : "/admin/locations",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify(form),
        },
      );
      resetForm();
      setLocations(await fetchLocations());
      setSuccess(editingId ? "Location updated." : "Location added.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const editLocation = (location) => {
    setForm({
      name: location.name || "",
      address: location.address || "",
      schedule: location.schedule || "",
      phone: location.phone || "",
      email: location.email || "",
      mapUrl: location.mapUrl || "",
      published: location.published !== false,
    });
    setEditingId(location._id);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteLocation = async (location) => {
    if (!window.confirm(`Delete "${location.name}"? This cannot be undone.`))
      return;
    try {
      await api(`/admin/locations/${location._id}`, { method: "DELETE" });
      setLocations((current) =>
        current.filter((item) => item._id !== location._id),
      );
      if (editingId === location._id) resetForm();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mt-2 text-3xl font-bold">Church Locations</h1>
      <p className="mt-2 text-sm text-brand-muted">
        Published locations appear on the public homepage. Add a location at a
        time.
      </p>
      <Card className="mt-6">
        <h2 className="text-lg font-bold">
          {editingId ? "Edit location" : "Add a location"}
        </h2>
        <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">
            Location name *
            <input
              required
              maxLength={120}
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary"
            />
          </label>
          <label className="text-sm font-semibold">
            Phone
            <input
              type="tel"
              maxLength={50}
              value={form.phone}
              onChange={(event) =>
                setForm({ ...form, phone: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary"
            />
          </label>
          <label className="text-sm font-semibold sm:col-span-2">
            Address *
            <textarea
              required
              maxLength={500}
              rows="2"
              value={form.address}
              onChange={(event) =>
                setForm({ ...form, address: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary"
            />
          </label>
          <label className="text-sm font-semibold">
            Service schedule
            <input
              maxLength={300}
              value={form.schedule}
              onChange={(event) =>
                setForm({ ...form, schedule: event.target.value })
              }
              placeholder="Sunday service, 10:00 AM"
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary"
            />
          </label>
          <label className="text-sm font-semibold">
            Email
            <input
              type="email"
              maxLength={120}
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary"
            />
          </label>
          <label className="text-sm font-semibold sm:col-span-2">
            Directions URL
            <input
              type="url"
              value={form.mapUrl}
              onChange={(event) =>
                setForm({ ...form, mapUrl: event.target.value })
              }
              placeholder="https://maps.google.com/..."
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary"
            />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(event) =>
                setForm({ ...form, published: event.target.checked })
              }
            />
            Published on website
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-400 sm:col-span-2">
              {error}
            </p>
          )}
          {success && (
            <p role="status" className="text-sm text-green-500 sm:col-span-2">
              {success}
            </p>
          )}
          <div className="flex gap-3 sm:col-span-2">
            <Button type="submit" loading={saving}>
              {editingId ? "Save changes" : "Add location"}
            </Button>
            {editingId && (
              <Button type="button" variant="secondary" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </Card>
      <section className="mt-8">
        <h2 className="text-xl font-bold">Locations</h2>
        {loading ? (
          <p className="mt-4 text-brand-muted">Loading locations...</p>
        ) : locations.length ? (
          <div className="mt-4 space-y-3">
            {locations.map((location) => (
              <Card
                key={location._id}
                className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <h3 className="font-bold">{location.name}</h3>
                  <p className="mt-1 text-sm text-brand-muted">
                    {location.address}
                  </p>
                  <p className="mt-1 text-xs text-brand-muted">
                    {location.published ? "Published" : "Hidden"}
                    {location.schedule ? ` · ${location.schedule}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => editLocation(location)}
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => deleteLocation(location)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="mt-4">
            <p className="text-sm text-brand-muted">
              No locations have been added yet.
            </p>
          </Card>
        )}
      </section>
    </div>
  );
}
