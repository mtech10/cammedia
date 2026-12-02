import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { api } from "../../services/api";
import Button from "../../components/ui/Button";

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [status, setStatus] = useState({ loading: false, error: "" });
  if (localStorage.getItem("cam_token")) return <Navigate to="/admin" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setStatus({ loading: true, error: "" });
    try {
      const result = await api("/auth/login", { method: "POST", body: JSON.stringify(form) });
      localStorage.setItem("cam_token", result.data.token);
      navigate("/admin", { replace: true });
    } catch (error) {
      setStatus({ loading: false, error: error.message });
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-background px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-2xl">
        <p className="text-xs uppercase tracking-widest text-brand-primary">Champions Arising Ministry</p>
        <h1 className="mt-2 text-2xl font-bold">Administrator login</h1>
        <label className="mt-6 block text-sm">Email<input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-2 w-full rounded-lg border border-brand-border bg-brand-card px-4 py-3 outline-none focus:border-brand-primary" /></label>
        <label className="mt-4 block text-sm">Password<input type="password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="mt-2 w-full rounded-lg border border-brand-border bg-brand-card px-4 py-3 outline-none focus:border-brand-primary" /></label>
        {status.error && <p role="alert" className="mt-4 text-sm text-red-400">{status.error}</p>}
        <Button type="submit" loading={status.loading} className="mt-6 w-full">Sign in</Button>
      </form>
    </main>
  );
}
