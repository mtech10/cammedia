import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter, Search } from "lucide-react";
import MessageCard from "../../components/messages/MessageCard";
import usePublicMessages from "../../hooks/usePublicMessages";

export default function MessagesPage() {
  const [page, setPage] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q") || "";
  const [showSearch, setShowSearch] = useState(Boolean(search));
  const { messages, loading, error } = usePublicMessages();
  const pageSize = 12;

  const filtered = useMemo(
    () => messages.filter((item) =>
      `${item.title} ${item.preacher} ${item.topic || ""}`.toLowerCase().includes(search.toLowerCase())),
    [messages, search],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const firstResult = filtered.length ? (currentPage - 1) * pageSize + 1 : 0;
  const lastResult = Math.min(currentPage * pageSize, filtered.length);

  const toggleSearch = () => {
    if (showSearch) {
      setSearchParams({}, { replace: true });
      setPage(1);
    }
    setShowSearch(!showSearch);
  };

  const updateSearch = (value) => {
    setSearchParams(value ? { q: value } : {}, { replace: true });
    setPage(1);
  };

  return (
    <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-8 pb-32 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-bold sm:text-2xl">All Messages</h1>
        <button
          type="button"
          onClick={toggleSearch}
          aria-label={showSearch ? "Close message search" : "Filter messages"}
          aria-expanded={showSearch}
          className={`flex h-10 w-10 items-center justify-center rounded-lg border transition ${showSearch ? "border-brand-primary text-brand-primary" : "border-transparent text-brand-muted hover:bg-brand-card hover:text-brand-white"}`}
        >
          <Filter className="h-5 w-5" />
        </button>
      </div>

      {showSearch && (
        <div className="relative mt-4 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
          <input
            autoFocus
            value={search}
            onChange={(event) => updateSearch(event.target.value)}
            placeholder="Search title or preacher"
            className="w-full rounded-xl border border-brand-border bg-brand-card py-3 pl-10 pr-4 outline-none focus:border-brand-primary"
          />
        </div>
      )}

      {loading ? (
        <p role="status" className="mt-5 text-brand-muted">Loading messages...</p>
      ) : error ? (
        <p role="alert" className="mt-5 text-red-400">Messages could not be loaded.</p>
      ) : pageItems.length ? (
        <>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {pageItems.map((message) => (
              <MessageCard key={message.id} {...message} variant="list" />
            ))}
          </div>
          <div className="mt-8 flex flex-col gap-4 text-sm text-brand-muted sm:flex-row sm:items-center sm:justify-between">
            <p>Showing {firstResult} to {lastResult} of {filtered.length} results</p>
            <nav aria-label="Message pages" className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                aria-label="Previous page"
                className="h-9 rounded-md border border-brand-border px-3 disabled:opacity-40"
              >
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                <button
                  type="button"
                  key={pageNumber}
                  onClick={() => setPage(pageNumber)}
                  aria-current={pageNumber === currentPage ? "page" : undefined}
                  className={`h-9 min-w-9 rounded-md border px-2 ${pageNumber === currentPage ? "border-brand-primary bg-brand-primary text-black" : "border-brand-border text-brand-muted hover:bg-brand-card"}`}
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                aria-label="Next page"
                className="h-9 rounded-md border border-brand-border px-3 disabled:opacity-40"
              >
                ›
              </button>
            </nav>
          </div>
        </>
      ) : (
        <p className="mt-5 rounded-xl border border-brand-border p-8 text-center text-brand-muted">
          No messages match your search.
        </p>
      )}
    </main>
  );
}
