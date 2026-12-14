import { useEffect, useState } from "react";
import AnnouncementContent from "./announcements/AnnouncementContent";
import Modal from "../ui/Modal";

const DAY = 24 * 60 * 60 * 1000;

function isWithinSchedule(announcement, now) {
  const startsAt = announcement.publicationStart ? new Date(announcement.publicationStart).getTime() : null;
  const expiresAt = announcement.expiryDate ? new Date(announcement.expiryDate).getTime() : null;
  return (!startsAt || now >= startsAt) && (!expiresAt || now < expiresAt);
}

function readDismissal(announcement, now) {
  const key = `cam-announcement-${announcement._id}`;
  if (announcement.displayFrequency === "visit") return false;
  try {
    if (announcement.displayFrequency === "session") return Boolean(window.sessionStorage.getItem(key));
    const stored = window.localStorage.getItem(key);
    if (!stored) return false;
    if (announcement.displayFrequency === "persistent") return true;
    const dismissedAt = Number(stored);
    if (Number.isFinite(dismissedAt) && now - dismissedAt < DAY) return true;
    window.localStorage.removeItem(key);
    return false;
  } catch (error) {
    console.error("Could not read announcement dismissal state:", error);
    return false;
  }
}

function saveDismissal(announcement) {
  const key = `cam-announcement-${announcement._id}`;
  try {
    if (announcement.displayFrequency === "session") {
      window.sessionStorage.setItem(key, "dismissed");
    } else if (announcement.displayFrequency === "persistent") {
      window.localStorage.setItem(key, "dismissed");
    } else if (announcement.displayFrequency === "24hours") {
      window.localStorage.setItem(key, String(Date.now()));
    }
  } catch (error) {
    console.error("Could not save announcement dismissal state:", error);
  }
}

export default function SiteAnnouncement({ announcements = [] }) {
  const [now, setNow] = useState(0);
  const [readyKey, setReadyKey] = useState(null);
  const [dismissedIds, setDismissedIds] = useState([]);
  const announcementKey = announcements.map((item) => item._id).join(",");

  useEffect(() => {
    const readyTimer = window.setTimeout(() => {
      const currentTime = Date.now();
      setNow(currentTime);
      setDismissedIds(
        announcements
          .filter((item) => item.displayType === "popup" && readDismissal(item, currentTime))
          .map((item) => item._id),
      );
      setReadyKey(announcementKey);
    }, 0);
    const clockTimer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => {
      window.clearTimeout(readyTimer);
      window.clearInterval(clockTimer);
    };
  }, [announcementKey, announcements]);

  const activeAnnouncements = announcements.filter((item) => isWithinSchedule(item, now));
  const banners = activeAnnouncements.filter((item) => item.displayType === "banner");
  const popup = readyKey === announcementKey
    ? activeAnnouncements.find((item) => item.displayType === "popup" && !dismissedIds.includes(item._id))
    : null;

  const dismiss = (announcement) => {
    setDismissedIds((current) => current.includes(announcement._id) ? current : [...current, announcement._id]);
    saveDismissal(announcement);
  };

  return (
    <>
      {banners.length > 0 && (
        <section aria-label="Announcements" className="mx-auto max-w-7xl space-y-3 px-4 py-4 sm:px-6">
          {banners.map((announcement) => (
            <AnnouncementContent
              key={announcement._id}
              announcement={announcement}
              layout="banner"
            />
          ))}
        </section>
      )}
      {popup?.flyerImage ? (
        <Modal
          isOpen
          bare
          onClose={() => dismiss(popup)}
          title="Announcement flyer"
          size="full"
        >
          <AnnouncementContent announcement={popup} />
        </Modal>
      ) : popup ? (
        <Modal
          isOpen
          onClose={() => dismiss(popup)}
          title="Announcement"
          size="xl"
        >
          <AnnouncementContent announcement={popup} />
        </Modal>
      ) : null}
    </>
  );
}
