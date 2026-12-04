import { useCallback, useEffect, useState } from "react";
import { api } from "../../services/api";
import Card from "../../ui/Card";

const statuses = ["new", "in_progress", "completed"];

export default function EngagementPage({ type }) {
  const isPrayer = type === "prayer";
  const heading = isPrayer ? "Prayer Requests" : "First-Time Visitors";
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState("");

  const fetchItems = useCallback(async () => {
    const result = await api(`/admin/engagement?type=${type}`);
    return result.data || [];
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

  const updateStatus = async (item, status) => {
    setSavingId(item._id);
    setError("");
    try {
      const { data } = await api(`/admin/engagement/${item._id}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      setItems((current) => current.map((entry) => entry._id === data._id ? data : entry));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingId("");
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">Church engagement</p>
      <h1 className="mt-2 text-3xl font-bold">{heading}</h1>
      <p className="mt-2 text-sm text-brand-muted">{isPrayer ? "Review and follow up on submitted prayer requests." : "Review first-time visitor submissions and follow up with guests."}</p>
      {error && <p role="alert" className="mt-5 text-sm text-red-400">{error}</p>}
      {loading ? <p className="mt-6 text-brand-muted">Loading submissions...</p> : items.length ? (
        <div className="mt-6 space-y-4">
          {items.map((item) => (
            <Card key={item._id}>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <h2 className="font-bold">{item.name}</h2>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-brand-muted">
                    {item.phone && <a href={`tel:${item.phone}`} className="hover:text-brand-primary">{item.phone}</a>}
                    {item.email && <a href={`mailto:${item.email}`} className="hover:text-brand-primary">{item.email}</a>}
                  </div>
                  {isPrayer ? (
                    <p className="mt-4 whitespace-pre-wrap text-sm leading-6">{item.message}</p>
                  ) : (
                    <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                      {Object.entries(item.visitorDetails || {}).map(([key, value]) => (
                        <div key={key}>
                          <dt className="text-xs capitalize text-brand-muted">{key.replace(/([A-Z])/g, " $1")}</dt>
                          <dd className="font-medium">{String(value)}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <p className="mt-4 text-xs text-brand-muted">Received {new Date(item.createdAt).toLocaleString()}</p>
                </div>
                <label className="shrink-0 text-sm font-semibold">
                  Follow-up status
                  <select value={item.status} disabled={savingId === item._id} onChange={(event) => updateStatus(item, event.target.value)} className="mt-2 block rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 capitalize">
                    {statuses.map((status) => <option key={status} value={status}>{status.replace("_", " ")}</option>)}
                  </select>
                </label>
              </div>
            </Card>
          ))}
        </div>
      ) : <Card className="mt-6"><p className="text-sm text-brand-muted">No {isPrayer ? "prayer requests" : "visitor submissions"} have been received yet.</p></Card>}
    </div>
  );
}
