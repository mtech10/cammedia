import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AnnouncementAction from "../../components/announcements/AnnouncementAction";
import AnnouncementContent from "../../components/announcements/AnnouncementContent";
import { api } from "../../services/api";

export default function AnnouncementDetailsPage() {
  const { id } = useParams();
  const [announcement, setAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api(`/public/announcements/${id}`)
      .then(({ data }) => active && setAnnouncement(data))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <main className="mx-auto min-h-[60vh] max-w-4xl px-4 py-10 sm:px-6">
      <Link to="/" className="text-sm font-semibold text-brand-primary hover:underline">← Back to home</Link>
      {loading ? <p role="status" className="mt-6 text-brand-muted">Loading announcement...</p> : error ? (
        <p role="alert" className="mt-6 rounded-xl border border-brand-border p-5 text-brand-muted">{error}</p>
      ) : announcement ? (
        <div className="mt-6">
          <AnnouncementContent announcement={announcement} />
          {announcement.callToAction?.actionType !== "internal_details" && (
            <div className="mt-5">
              <AnnouncementAction announcement={announcement} />
            </div>
          )}
        </div>
      ) : null}
    </main>
  );
}
