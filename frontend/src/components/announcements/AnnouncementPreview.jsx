import AnnouncementContent from "./AnnouncementContent";
import { hasValidCallToAction } from "./announcementUtils";
import { X } from "lucide-react";

export default function AnnouncementPreview({
  announcement,
  device = "desktop",
}) {
  const mobile = device === "mobile";
  const action = hasValidCallToAction(announcement) ? (
    <button
      type="button"
      className="inline-flex items-center justify-center rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-bold text-black"
    >
      {announcement.callToAction.label}
    </button>
  ) : null;

  return (
    <div
      className={`mx-auto overflow-hidden border border-brand-border bg-brand-background shadow-xl ${mobile ? "max-w-90 rounded-[2rem] p-3" : "w-full rounded-2xl p-4"}`}
    >
      <div className="flex h-10 items-center justify-between border-b border-brand-border px-2">
        <span className="text-xs font-bold text-brand-white">
          Champions Arising Ministry
        </span>
        <span className="h-2 w-2 rounded-full bg-brand-primary" />
      </div>
      <div className={`mt-3 ${mobile ? "min-h-130" : "min-h-105"}`}>
        {announcement.displayType === "banner" ? (
          <div className="space-y-4">
            <AnnouncementContent
              announcement={announcement}
              layout="banner"
              action={action}
            />
            <div className="space-y-2 opacity-40">
              <div className="h-4 w-2/3 rounded bg-brand-card" />
              <div className="h-3 w-full rounded bg-brand-card" />
              <div className="h-3 w-5/6 rounded bg-brand-card" />
            </div>
          </div>
        ) : (
          <div className="relative flex min-h-[inherit] items-center justify-center bg-black/50 p-3">
            <button
              type="button"
              aria-label="Close pop-up preview"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-brand-border bg-brand-background text-brand-white"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="w-full max-w-xl">
              <AnnouncementContent
                announcement={announcement}
                action={action}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
