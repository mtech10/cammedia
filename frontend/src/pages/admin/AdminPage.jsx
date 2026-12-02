import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../../services/api";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

const headings = {
  messages: "Sermons",
  flyers: "Flyers & Events",
  locations: "Church Locations",
  engagement: "Prayer Requests & Visitors",
  settings: "Website Settings",
  admins: "Administrators",
  activity: "Activity Log",
};

export default function AdminPage() {
  const { section } = useParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api(`/admin/${section}`)
      .then((result) => active && setItems(result.data || []))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [section]);

  const remove = async (id) => {
    if (!window.confirm("Delete this record? This action cannot be undone.")) return;
    try {
      await api(`/admin/${section}/${id}`, { method: "DELETE" });
      setItems((current) => current.filter((item) => item._id !== id));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4"><div><p className="text-xs uppercase tracking-widest text-brand-primary">Content management</p><h1 className="mt-2 text-3xl font-bold">{headings[section] || "Administration"}</h1></div></div>
      {error && <p role="alert" className="mt-5 text-sm text-red-400">{error}</p>}
      {loading ? <p className="mt-8 text-brand-muted">Loading records...</p> : items.length === 0 ? (
        <Card className="mt-8"><p className="text-brand-muted">No records have been created yet.</p></Card>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-brand-border">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-brand-surface text-brand-muted"><tr>{["Name / Title", "Status", "Updated", "Action"].map((label) => <th key={label} className="px-4 py-3 font-medium">{label}</th>)}</tr></thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id} className="border-t border-brand-border">
                  <td className="px-4 py-4 font-semibold">{item.title || item.name || item.email || item.key || item.resource || "Record"}</td>
                  <td className="px-4 py-4 text-brand-muted">{item.status || item.role || (item.active === false ? "Inactive" : "Active")}</td>
                  <td className="px-4 py-4 text-brand-muted">{item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : "-"}</td>
                  <td className="px-4 py-4">{["activity", "engagement", "admins"].includes(section) ? <span className="text-brand-muted">View only</span> : <Button variant="secondary" size="sm" onClick={() => remove(item._id)}>Delete</Button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
