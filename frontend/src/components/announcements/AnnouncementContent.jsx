import { CalendarDays, Clock3, MapPin } from "lucide-react";
import { mediaUrl } from "../../services/api";
import { hasAnnouncementDetails } from "./announcementUtils";

function EventDetails({ announcement }) {
  const eventDate = announcement.eventDate && new Date(announcement.eventDate);
  const validEventDate = eventDate && !Number.isNaN(eventDate.getTime());
  if (!validEventDate && !announcement.eventTime && !announcement.venue)
    return null;

  return (
    <dl className="mt-4 grid gap-2 border-t border-brand-border pt-4 text-sm text-brand-muted sm:grid-cols-2">
      {validEventDate && (
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 shrink-0 text-brand-primary" />
          <dd>
            {eventDate.toLocaleDateString(undefined, {
              dateStyle: "long",
              timeZone: "UTC",
            })}
          </dd>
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

export default function AnnouncementContent({
  announcement,
  layout = "popup",
}) {
  const isBanner = layout === "banner";
  const hasDetails = hasAnnouncementDetails(announcement);
  const hasText = Boolean(
    announcement.description ||
    (announcement.eventDate &&
      !Number.isNaN(new Date(announcement.eventDate).getTime())) ||
    announcement.eventTime ||
    announcement.venue,
  );
  const title = announcement.title && (
    <h2 className="text-xl font-bold text-brand-white text-center">
      {announcement.title}
    </h2>
  );
  const textContent = hasText && (
    <>
      {announcement.description && (
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-brand-muted">
          {announcement.description}
        </p>
      )}
      <EventDetails announcement={announcement} />
    </>
  );

  if (announcement.flyerImage && !hasDetails) {
    return (
      <img
        src={mediaUrl(announcement.flyerImage)}
        alt={
          announcement.title
            ? `${announcement.title} flyer`
            : "Announcement flyer"
        }
        className={
          isBanner
            ? "max-h-[32rem] w-full object-contain"
            : "max-h-[80vh] max-w-full object-contain"
        }
      />
    );
  }

  if (announcement.flyerImage) {
    return (
      <div className="w-full">
        {!hasText && title}
        <img
          src={mediaUrl(announcement.flyerImage)}
          alt={
            announcement.title
              ? `${announcement.title} flyer`
              : "Announcement flyer"
          }
          className={
            isBanner
              ? "max-h-[32rem] w-full object-contain"
              : "max-h-[80vh] w-full object-contain"
          }
        />
        {hasText && (
          <div className="pt-4">
            {title}
            {textContent}
          </div>
        )}
      </div>
    );
  }

  if (!hasDetails) return null;

  return (
    <article
      className={
        isBanner
          ? "rounded-2xl border border-brand-primary/30 bg-brand-surface p-4 shadow-lg sm:p-5"
          : "w-full rounded-2xl border border-brand-primary/30 bg-brand-surface p-5 shadow-2xl"
      }
    >
      {title}
      {textContent}
    </article>
  );
}
