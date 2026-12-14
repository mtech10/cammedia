import { useEffect, useState } from "react";
import { api } from "../../services/api";
import Button from "../../ui/Button";
import Card from "../../ui/Card";

const emptyConfig = {
  contact: {
    email: "",
    phoneNumbers: "",
  },
  social: {
    instagram: "",
    facebook: "",
    telegram: "",
  },
};

function toForm(config) {
  return {
    contact: {
      email: config.contact.email || "",
      phoneNumbers: (config.contact.phoneNumbers || []).join("\n"),
    },
    social: {
      instagram: config.social.instagram || "",
      facebook: config.social.facebook || "",
      telegram: config.social.telegram || "",
    },
  };
}

export default function SettingsPage() {
  const [form, setForm] = useState(emptyConfig);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    api("/admin/site-config")
      .then(({ data }) => active && setForm(toForm(data)))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const updateContact = (event) => {
    setForm((current) => ({
      ...current,
      contact: { ...current.contact, [event.target.name]: event.target.value },
    }));
  };

  const updateSocial = (event) => {
    setForm((current) => ({
      ...current,
      social: { ...current.social, [event.target.name]: event.target.value },
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      contact: {
        email: form.contact.email.trim(),
        phoneNumbers: form.contact.phoneNumbers
          .split(/\r?\n/)
          .map((phone) => phone.trim())
          .filter(Boolean),
      },
      social: Object.fromEntries(
        Object.entries(form.social).map(([key, value]) => [key, value.trim()]),
      ),
    };

    try {
      const { data } = await api("/admin/site-config", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      setForm(toForm(data));
      setSuccess("Contact and social settings saved.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <p role="status" className="text-sm font-medium text-brand-muted">
        Loading website settings...
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mt-2 text-3xl font-bold">Website Settings</h1>
      <p className="mt-2 text-sm text-brand-muted">
        Update the public contact details and social links shown on the website.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-6">
        <Card>
          <h2 className="text-lg font-bold">Contact details</h2>
          <p className="mt-1 text-sm text-brand-muted">
            These details appear in the website footer.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold sm:col-span-2">
              Public email *
              <input
                required
                type="email"
                name="email"
                maxLength={254}
                value={form.contact.email}
                onChange={updateContact}
                className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary"
              />
            </label>
            <label className="text-sm font-semibold sm:col-span-2">
              Phone numbers
              <textarea
                rows="3"
                maxLength={204}
                value={form.contact.phoneNumbers}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    contact: {
                      ...current.contact,
                      phoneNumbers: event.target.value,
                    },
                  }))
                }
                placeholder="One phone number per line (up to 5)"
                className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary"
              />
              <span className="mt-1 block text-xs font-normal text-brand-muted">
                Enter up to 5 phone numbers, one per line.
              </span>
            </label>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-bold">Social media links</h2>
          <p className="mt-1 text-sm text-brand-muted">
            Leave a field blank to hide its link on the public website.
          </p>
          <div className="mt-5 grid gap-4">
            {[
              ["instagram", "Instagram URL"],
              ["facebook", "Facebook URL"],
              ["telegram", "Telegram URL"],
            ].map(([name, label]) => (
              <label key={name} className="text-sm font-semibold">
                {label}
                <input
                  type="url"
                  name={name}
                  value={form.social[name]}
                  onChange={updateSocial}
                  placeholder="https://"
                  className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary"
                />
              </label>
            ))}
          </div>
        </Card>

        {error && (
          <p role="alert" className="text-sm font-semibold text-red-400">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="text-sm font-semibold text-green-500">
            {success}
          </p>
        )}
        <Button type="submit" loading={saving}>
          Save website settings
        </Button>
      </form>
    </div>
  );
}
