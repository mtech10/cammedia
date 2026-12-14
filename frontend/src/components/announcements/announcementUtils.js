export function hasAnnouncementDetails(announcement) {
  const eventDate = announcement?.eventDate && new Date(announcement.eventDate);
  const hasEventDate = eventDate && !Number.isNaN(eventDate.getTime());
  return Boolean(
    announcement?.title?.trim() ||
      announcement?.description?.trim() ||
      hasEventDate ||
      announcement?.eventTime?.trim() ||
      announcement?.venue?.trim(),
  );
}
