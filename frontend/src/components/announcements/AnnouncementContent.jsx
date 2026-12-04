import { CalendarDays, Clock3, MapPin, Megaphone } from "lucide-react";
import { mediaUrl } from "../../services/api";

function EventDetails({ announcement }) {
  const eventDate = announcement.eventDate && new Date(announcement.eventDate);
  const validEventDate = eventDate && !Number.isNaN(eventDate.getTime());
  if (!validEventDate && !announcement.eventTime && !announcement.venue) return null;

  return (
    <dl className="mt-4 grid gap-2 border-t border-brand-border pt-4 text-sm text-brand-muted sm:grid-cols-2">
      {validEventDate && (
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 shrink-0 text-brand-primary" />
          <dd>{eventDate.toLocaleDateString(undefined, { dateStyle: "long", timeZone: "UTC" })}</dd>
        </div>
      )}
      {announcement.eventTime && (
        <div className="flex items-center gap-2">
          <Clock3 className="h-4 w-4 shrink-0 text-brand-primary" />
          <dd>{announcement.eventTime}</dd>
        </div>
      )}
      {announcement.venue && (
        <div className="flex items-center gap-2 sm:col-span-2">
          <MapPin className="h-4 w-4 shrink-0 text-brand-primary" />
          <dd>{announcement.venue}</dd>
        </div>
      )}
    </dl>
  );
}

export default function AnnouncementContent({ announcement, layout = "popup", action }) {
  const isBanner = layout === "banner";

  return (
    <article className={isBanner
      ? "overflow-hidden rounded-2xl border border-brand-primary/30 bg-brand-surface shadow-lg sm:flex"
      : "w-full overflow-hidden rounded-2xl border border-brand-primary/30 bg-brand-surface shadow-2xl"}
    >
      {announcement.flyerImage ? (
        <img
          src={mediaUrl(announcement.flyerImage)}
          alt={`${announcement.title} flyer`}
          className={isBanner ? "h-40 w-full object-cover sm:h-auto sm:w-56 sm:shrink-0" : "max-h-[45vh] w-full object-contain"}
        />
      ) : (
        <div className={isBanner ? "flex h-24 items-center justify-center bg-brand-background text-brand-primary sm:h-auto sm:w-32 sm:shrink-0" : "flex h-28 items-center justify-center bg-brand-background text-brand-primary"}>
          <Megaphone className="h-10 w-10" />
        </div>
      )}
      <div className={isBanner ? "min-w-0 flex-1 p-4 sm:p-5" : "p-5"}>
        {announcement.category && <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">{announcement.category}</p>}
        <h2 className="mt-1 text-xl font-bold text-brand-white">{announcement.title}</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-brand-muted">{announcement.description}</p>
        <EventDetails announcement={announcement} />
        {action && <div className="mt-4">{action}</div>}
      </div>
    </article>
  );
}
