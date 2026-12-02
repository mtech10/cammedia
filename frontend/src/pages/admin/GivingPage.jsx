import { useEffect, useState } from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { api } from "../../services/api";

const emptyForm = {
  bankName: "",
  accountName: "",
  accountNumber: "",
  currency: "NGN",
  instructions: "",
  approvedChannels: "",
};

function toForm(data) {
  return {
    bankName: data.bankName || "",
    accountName: data.accountName || "",
    accountNumber: data.accountNumber || "",
    currency: data.currency || "NGN",
    instructions: data.instructions || "",
    approvedChannels: (data.approvedChannels || []).join("\n"),
  };
}

export default function GivingPage() {
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    api("/admin/giving-settings")
      .then(({ data }) => {
        if (active) setForm(toForm(data));
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const result = await api("/admin/giving-settings", {
        method: "PUT",
        body: JSON.stringify({
          ...form,
          approvedChannels: form.approvedChannels
            .split(/\r?\n/)
            .map((channel) => channel.trim())
            .filter(Boolean),
        }),
      });
      setForm(toForm(result.data));
      setSuccess("Giving details updated.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p role="status" className="text-sm font-medium text-brand-muted">Loading giving details...</p>;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">Content management</p>
      <h1 className="mt-2 text-3xl font-bold">Giving Modal Details</h1>
      <p className="mt-2 text-sm font-medium text-brand-muted">
        Update the account information, instructions, and other approved ways to give shown on the public website.
      </p>

      <Card className="mt-6">
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            Bank name *
            <input
              required
              maxLength={120}
              name="bankName"
              value={form.bankName}
              onChange={update}
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
            />
          </label>
          <label className="block text-sm font-semibold">
            Currency code *
            <input
              required
              pattern="[A-Za-z]{3}"
              maxLength={3}
              name="currency"
              value={form.currency}
              onChange={update}
              placeholder="NGN"
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
            />
          </label>
          <label className="block text-sm font-semibold sm:col-span-2">
            Account name *
            <input
              required
              maxLength={120}
              name="accountName"
              value={form.accountName}
              onChange={update}
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
            />
          </label>
          <label className="block text-sm font-semibold sm:col-span-2">
            Account number *
            <input
              required
              maxLength={50}
              name="accountNumber"
              value={form.accountNumber}
              onChange={update}
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
            />
          </label>
          <label className="block text-sm font-semibold sm:col-span-2">
            Giving instructions
            <textarea
              rows="3"
              maxLength={1000}
              name="instructions"
              value={form.instructions}
              onChange={update}
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
            />
          </label>
          <label className="block text-sm font-semibold sm:col-span-2">
            Other approved payment channels
            <textarea
              rows="3"
              maxLength={1209}
              name="approvedChannels"
              value={form.approvedChannels}
              onChange={update}
              placeholder={"One channel per line"}
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
            />
            <span className="mt-1 block text-xs font-medium text-brand-muted">
              Enter up to 10 approved channels, one per line.
            </span>
          </label>
          {error && <p role="alert" className="text-sm font-semibold text-red-500 sm:col-span-2">{error}</p>}
          {success && <p role="status" className="text-sm font-semibold text-green-500 sm:col-span-2">{success}</p>}
          <div className="sm:col-span-2">
            <Button type="submit" loading={saving}>Save giving details</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
