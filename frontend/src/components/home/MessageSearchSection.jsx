import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import Button from "../../ui/Button";

export default function MessageSearchSection() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const submit = (event) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/messages?q=${encodeURIComponent(query)}` : "/messages");
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <form onSubmit={submit} className="flex gap-2">
        <label className="relative block min-w-0 flex-1">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search for a sermon, topic or speaker..."
            className="h-14 w-full rounded-xl border border-transparent bg-brand-card pl-12 pr-4 text-sm outline-none focus:border-brand-primary"
          />
        </label>
        <Button type="submit" className="shrink-0">Search</Button>
      </form>
    </section>
  );
}
