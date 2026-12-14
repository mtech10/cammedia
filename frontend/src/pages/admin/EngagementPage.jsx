import { useCallback, useEffect, useState } from "react";
import { Download } from "lucide-react";
import { api } from "../../services/api";
import Button from "../../ui/Button";
import Card from "../../ui/Card";

function sentenceCase(value) {
  const text = String(value ?? "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

function csvCell(value) {
  const text = value == null ? "" : String(value);
  const safeText = /^[\t\r ]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

export default function EngagementPage({ type }) {
  const isPrayer = type === "prayer";
  const heading = isPrayer ? "Prayer Requests" : "First-Time Visitors";
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchItems = useCallback(async () => {
    const result = await api(`/admin/engagement?type=${type}`);
    return (result.data || []).sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime(),
    );
  }, [type]);

  useEffect(() => {
    let active = true;
    fetchItems()
      .then((data) => active && setItems(data))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [fetchItems]);

  const downloadCsv = () => {
    const headers = [
      "Name",
      "Email",
      "Phone",
      "Location",
      "Relationship status",
      "Gender",
      "Willing to join",
      "Received at",
    ];
    const rows = items.map((item) => {
      const details = item.visitorDetails || {};
      return [
        item.name,
        item.email,
        item.phone,
        details.location,
        sentenceCase(details.relationshipStatus),
        sentenceCase(details.gender),
        sentenceCase(details.willingToJoin),
        item.createdAt ? new Date(item.createdAt).toISOString() : "",
      ];
    });
    const csv = `\uFEFF${[headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `first-time-visitors-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="mt-2 text-3xl font-bold">{heading}</h1>
          <p className="mt-2 text-sm text-brand-muted">
            {isPrayer
              ? "Prayer requests, sorted newest first."
              : "First-time visitor submissions, sorted newest first."}
          </p>
        </div>
        {!isPrayer && (
          <Button
            type="button"
            variant="secondary"
            onClick={downloadCsv}
            disabled={loading || items.length === 0}
          >
            <Download className="h-4 w-4" />
            Download CSV
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-5 text-sm text-red-400">
          {error}
        </p>
      )}
      {loading ? (
        <p className="mt-6 text-brand-muted">Loading submissions...</p>
      ) : items.length ? (
        <div className="mt-6 space-y-4">
          {items.map((item) => (
            <Card key={item._id}>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <h2 className="font-bold">{item.name}</h2>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-brand-muted">
                    {item.phone && (
                      <a
                        href={`tel:${item.phone}`}
                        className="hover:text-brand-primary"
                      >
                        {item.phone}
                      </a>
                    )}
                    {item.email && (
                      <a
                        href={`mailto:${item.email}`}
                        className="hover:text-brand-primary"
                      >
                        {item.email}
                      </a>
                    )}
                  </div>
                  {isPrayer ? (
                    <p className="mt-4 whitespace-pre-wrap text-sm leading-6">
                      {item.message}
                    </p>
                  ) : (
                    <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                      {Object.entries(item.visitorDetails || {}).map(
                        ([key, value]) => (
                          <div key={key}>
                            <dt className="text-xs text-brand-muted">
                              {sentenceCase(key)}
                            </dt>
                            <dd className="font-medium">
                              {sentenceCase(value)}
                            </dd>
                          </div>
                        ),
                      )}
                    </dl>
                  )}
                  <p className="mt-4 text-xs text-brand-muted">
                    Received {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="mt-6">
          <p className="text-sm text-brand-muted">
            No {isPrayer ? "prayer requests" : "visitor submissions"} have been
            received yet.
          </p>
        </Card>
      )}
    </div>
  );
}
