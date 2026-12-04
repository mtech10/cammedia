import { useEffect, useState } from "react";
import { ExternalLink, MapPin } from "lucide-react";
import Card from "../../ui/Card";
import { api } from "../../services/api";

export default function LocationSection() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api("/public/locations")
      .then(({ data }) => active && setLocations(data || []))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="locations"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-8 sm:px-6"
    >
      <h2 className="text-center text-xl font-bold">Our Locations</h2>
      {loading ? (
        <p role="status" className="mt-5 text-center text-sm text-brand-muted">Loading locations...</p>
      ) : error ? (
        <p role="alert" className="mt-5 text-center text-sm text-red-400">Church locations could not be loaded.</p>
      ) : locations.length ? (
        <div
          className="mt-5 grid gap-5"
          style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 24rem), 1fr))" }}
        >
          {locations.map((location) => {
            const mapQuery = encodeURIComponent(location.address);
            const directionsUrl = location.mapUrl || `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
            return (
              <article key={location._id} className="overflow-hidden rounded-2xl border border-brand-border bg-brand-card">
                <div className="p-5">
                  <h3 className="flex items-center gap-2 font-bold">
                    <MapPin className="h-4 w-4 shrink-0 text-brand-primary" />
                    {location.name}
                  </h3>
                  <p className="mt-3 text-sm font-medium text-brand-muted">{location.address}</p>
                  {location.schedule && <p className="mt-2 text-sm font-medium text-brand-muted">{location.schedule}</p>}
                  {location.phone && <a href={`tel:${location.phone}`} className="mt-2 block text-sm text-brand-primary hover:underline">{location.phone}</a>}
                  {location.email && <a href={`mailto:${location.email}`} className="mt-1 block text-sm text-brand-primary hover:underline">{location.email}</a>}
                  <a href={directionsUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:underline">
                    Get directions <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
                <iframe
                  title={`${location.name} map`}
                  src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                  className="h-64 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </article>
            );
          })}
        </div>
      ) : (
        <Card className="mt-5 text-center"><p className="text-sm text-brand-muted">Church locations will appear here when published.</p></Card>
      )}
    </section>
  );
}
