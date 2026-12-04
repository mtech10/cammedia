import { useState } from "react";
import { api } from "../../services/api";
import Button from "../../ui/Button";

const inputClass = "mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary";

export default function AnnouncementRegistrationForm({ announcement }) {
  const [answers, setAnswers] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fields = announcement.callToAction.registrationFields || [];

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const { message } = await api(`/public/announcements/${announcement._id}/registrations`, {
        method: "POST",
        body: JSON.stringify({ answers }),
      });
      setSuccess(message || "Your registration has been received.");
      setAnswers({});
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {fields.map((field) => (
        <label key={field.key} className="block text-sm font-semibold">
          {field.label}{field.required ? " *" : ""}
          {field.type === "textarea" ? (
            <textarea required={field.required} maxLength={2000} rows="3" value={answers[field.key] || ""} onChange={(event) => setAnswers((current) => ({ ...current, [field.key]: event.target.value }))} className={inputClass} />
          ) : (
            <input required={field.required} type={field.type === "tel" ? "tel" : field.type} maxLength={field.type === "email" ? 254 : 2000} value={answers[field.key] || ""} onChange={(event) => setAnswers((current) => ({ ...current, [field.key]: event.target.value }))} className={inputClass} />
          )}
        </label>
      ))}
      {error && <p role="alert" className="text-sm font-semibold text-red-400">{error}</p>}
      {success && <p role="status" className="text-sm font-semibold text-green-400">{success}</p>}
      {!success && <Button type="submit" loading={saving}>Submit registration</Button>}
    </form>
  );
}
