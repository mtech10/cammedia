import { useState } from "react";
import { api } from "../../../services/api";
import Button from "../../../components/ui/Button";
import BrandLogo from "../../../components/ui/BrandLogo";

export default function EngagementForm({ type }) {
  const prayer = type === "prayer";
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    location: "",
    relationshipStatus: "",
    gender: "",
    willingToJoin: "",
  });
  const [status, setStatus] = useState({ loading: false, error: "", success: "" });

  const update = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setStatus({ loading: true, error: "", success: "" });
    const requiredValues = prayer
      ? [form.name, form.phone, form.message]
      : [
          form.name,
          form.email,
          form.phone,
          form.location,
          form.relationshipStatus,
          form.gender,
          form.willingToJoin,
        ];
    if (requiredValues.some((value) => !value.trim())) {
      setStatus({ loading: false, error: "Please complete all required fields.", success: "" });
      return;
    }

    try {
      const result = await api("/public/engagement", {
        method: "POST",
        body: JSON.stringify({
          type,
          name: form.name,
          email: form.email,
          phone: form.phone,
          message: prayer ? form.message : "",
          visitorDetails: prayer
            ? undefined
            : {
                location: form.location,
                relationshipStatus: form.relationshipStatus,
                gender: form.gender,
                willingToJoin: form.willingToJoin,
              },
        }),
      });
      setStatus({ loading: false, error: "", success: result.message });
      setForm({
        name: "",
        email: "",
        phone: "",
        message: "",
        location: "",
        relationshipStatus: "",
        gender: "",
        willingToJoin: "",
      });
    } catch (error) {
      setStatus({ loading: false, error: error.message, success: "" });
    }
  };

  return (
    <div>
      <BrandLogo className="mx-auto mb-4 h-14 w-48" />
      <p className="text-sm text-brand-muted">
        {prayer
          ? "Share your request privately with authorized ministry personnel."
          : "Let us know you joined us."}
      </p>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <label className="block text-sm">
          Name *
          <input
            required
            autoComplete="name"
            name="name"
            value={form.name}
            onChange={update}
            className="mt-2 w-full rounded-xl border border-brand-border bg-brand-card px-4 py-3 outline-none focus:border-brand-primary"
          />
        </label>
        <label className="block text-sm">
          Email{!prayer && " *"}
          <input
            type="email"
            required={!prayer}
            autoComplete="email"
            name="email"
            value={form.email}
            onChange={update}
            className="mt-2 w-full rounded-xl border border-brand-border bg-brand-card px-4 py-3 outline-none focus:border-brand-primary"
          />
        </label>
        <label className="block text-sm">
          Phone *
          <input
            type="tel"
            required
            autoComplete="tel"
            inputMode="tel"
            name="phone"
            value={form.phone}
            onChange={update}
            className="mt-2 w-full rounded-xl border border-brand-border bg-brand-card px-4 py-3 outline-none focus:border-brand-primary"
          />
        </label>
        {!prayer && (
          <>
            <label className="block text-sm">
              Location *
              <input
                required
                name="location"
                value={form.location}
                onChange={update}
                placeholder="Your area or current address"
                autoComplete="address-level2"
                className="mt-2 w-full rounded-xl border border-brand-border bg-brand-card px-4 py-3 outline-none focus:border-brand-primary"
              />
            </label>
            <label className="block text-sm">
              Relationship status *
              <select
                required
                name="relationshipStatus"
                value={form.relationshipStatus}
                onChange={update}
                className="mt-2 w-full rounded-xl border border-brand-border bg-brand-card px-4 py-3 outline-none focus:border-brand-primary"
              >
                <option value="">Select relationship status</option>
                <option value="single">Single</option>
                <option value="married">Married</option>
                <option value="engaged">Engaged</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </label>
            <label className="block text-sm">
              Gender *
              <select
                required
                name="gender"
                value={form.gender}
                onChange={update}
                className="mt-2 w-full rounded-xl border border-brand-border bg-brand-card px-4 py-3 outline-none focus:border-brand-primary"
              >
                <option value="">Select gender</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </label>
            <label className="block text-sm">
              Are you willing to join us? *
              <select
                required
                name="willingToJoin"
                value={form.willingToJoin}
                onChange={update}
                className="mt-2 w-full rounded-xl border border-brand-border bg-brand-card px-4 py-3 outline-none focus:border-brand-primary"
              >
                <option value="">Please select</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </label>
          </>
        )}
        {prayer && (
          <label className="block text-sm">
            Prayer request *
            <textarea
              required
              name="message"
              value={form.message}
              onChange={update}
              rows="5"
              className="mt-2 w-full resize-y rounded-xl border border-brand-border bg-brand-card px-4 py-3 outline-none focus:border-brand-primary"
            />
          </label>
        )}
        {status.error && <p role="alert" className="text-sm text-red-400">{status.error}</p>}
        {status.success && <p role="status" className="text-sm text-green-400">{status.success}</p>}
        <Button type="submit" loading={status.loading} className="w-full">
          {prayer ? "Submit prayer request" : "Register visit"}
        </Button>
      </form>
    </div>
  );
}
