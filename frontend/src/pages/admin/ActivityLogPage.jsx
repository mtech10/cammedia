import { useEffect, useState } from "react";
import { api } from "../../services/api";
import Card from "../../ui/Card";

export default function ActivityLogPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api("/admin/activity")
      .then((result) => active && setItems(result.data || []))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div>
        <p className="text-xs uppercase tracking-widest text-brand-primary">
          Administration
        </p>
        <h1 className="mt-2 text-3xl font-bold">Activity Log</h1>
      </div>
      {error && (
        <p role="alert" className="mt-5 text-sm text-red-400">
          {error}
        </p>
      )}
      {loading ? (
        <p className="mt-8 text-brand-muted">Loading records...</p>
      ) : items.length === 0 ? (
        <Card className="mt-8">
          <p className="text-brand-muted">No records have been created yet.</p>
        </Card>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-brand-border">
          <table className="w-full min-w-160 text-left text-sm">
            <thead className="bg-brand-surface text-brand-muted">
              <tr>
                {["Action", "Resource", "Administrator", "Date"].map(
                  (label) => (
                    <th key={label} className="px-4 py-3 font-medium">
                      {label}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id} className="border-t border-brand-border">
                  <td className="px-4 py-4 font-semibold capitalize">
                    {item.action}
                  </td>
                  <td className="px-4 py-4 text-brand-muted capitalize">
                    {item.resource}
                    {item.resourceId ? ` · ${item.resourceId}` : ""}
                  </td>
                  <td className="px-4 py-4 text-brand-muted">
                    {item.admin?.name ||
                      item.admin?.email ||
                      "Unknown administrator"}
                  </td>
                  <td className="px-4 py-4 text-brand-muted">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleString()
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
