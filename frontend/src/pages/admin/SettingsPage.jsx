import { useCallback, useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { api } from "../../services/api";
import Button from "../../ui/Button";
import Card from "../../ui/Card";

export default function SettingsPage() {
  const [settings, setSettings] = useState([]);
  const [key, setKey] = useState("");
  const [value, setValue] = useState("");
  const [editingKey, setEditingKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSettings = useCallback(async () => {
    const result = await api("/admin/settings");
    return result.data || [];
  }, []);

  useEffect(() => {
    let active = true;
    fetchSettings()
      .then((data) => active && setSettings(data))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [fetchSettings]);

  const reset = () => {
    setKey("");
    setValue("");
    setEditingKey("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    const settingKey = key.trim();
    if (!settingKey) {
      setError("Enter a setting key.");
      setSaving(false);
      return;
    }

    let parsedValue;
    try {
      parsedValue = JSON.parse(value);
    } catch {
      setError("Enter a valid JSON value (strings must be quoted).");
      setSaving(false);
      return;
    }

    try {
      await api(`/admin/settings/${encodeURIComponent(settingKey)}`, {
        method: "PUT",
        body: JSON.stringify({ value: parsedValue }),
      });
      reset();
      setSettings(await fetchSettings());
      setSuccess("Website setting saved.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const edit = (setting) => {
    setKey(setting.key);
    setValue(JSON.stringify(setting.value, null, 2));
    setEditingKey(setting.key);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (setting) => {
    if (!window.confirm(`Delete the "${setting.key}" setting?`)) return;
    try {
      await api(`/admin/settings/${setting._id}`, { method: "DELETE" });
      setSettings((current) => current.filter((item) => item._id !== setting._id));
      if (editingKey === setting.key) reset();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">Website configuration</p>
      <h1 className="mt-2 text-3xl font-bold">Website Settings</h1>
      <p className="mt-2 text-sm text-brand-muted">Manage key/value settings used by the website. Admin accounts and roles are managed separately in Administrators.</p>
      <Card className="mt-6">
        <h2 className="text-lg font-bold">{editingKey ? `Edit ${editingKey}` : "Add a setting"}</h2>
        <form onSubmit={submit} className="mt-5 grid gap-4">
          <label className="text-sm font-semibold">Setting key
            <input required disabled={Boolean(editingKey)} value={key} onChange={(event) => setKey(event.target.value)} placeholder="e.g. homepageAnnouncement" className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary disabled:opacity-60" />
          </label>
          <label className="text-sm font-semibold">Value (JSON)
            <textarea required rows="5" value={value} onChange={(event) => setValue(event.target.value)} placeholder={'"Your website setting"'} className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-mono text-sm outline-none focus:border-brand-primary" />
          </label>
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          {success && <p role="status" className="text-sm text-green-500">{success}</p>}
          <div className="flex gap-3">
            <Button type="submit" loading={saving}>{editingKey ? "Save setting" : "Add setting"}</Button>
            {editingKey && <Button type="button" variant="secondary" onClick={reset}>Cancel</Button>}
          </div>
        </form>
      </Card>
      <section className="mt-8">
        <h2 className="text-xl font-bold">Configured settings</h2>
        {loading ? <p className="mt-4 text-brand-muted">Loading settings...</p> : settings.length ? (
          <div className="mt-4 space-y-3">
            {settings.map((setting) => (
              <Card key={setting._id} className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <h3 className="font-bold">{setting.key}</h3>
                  <pre className="mt-2 max-h-32 overflow-auto whitespace-pre-wrap break-words text-xs text-brand-muted">{JSON.stringify(setting.value, null, 2)}</pre>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button variant="secondary" size="sm" onClick={() => edit(setting)}><Pencil className="h-4 w-4" />Edit</Button>
                  <Button variant="secondary" size="sm" onClick={() => remove(setting)}><Trash2 className="h-4 w-4" />Delete</Button>
                </div>
              </Card>
            ))}
          </div>
        ) : <Card className="mt-4"><p className="text-sm text-brand-muted">No custom website settings have been added.</p></Card>}
      </section>
    </div>
  );
}
