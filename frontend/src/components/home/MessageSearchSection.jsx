import { Search } from "lucide-react";

export default function MessageSearchSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <label className="relative block">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-muted" />
        <input
          placeholder="Search for a sermon, topic or speaker..."
          className="h-14 w-full rounded-xl border border-transparent bg-brand-card pl-12 pr-4 text-sm outline-none focus:border-brand-primary"
        />
      </label>
    </section>
  );
}
