export function hasValidCallToAction(announcement) {
  const action = announcement?.callToAction;
  if (!action?.label?.trim()) return false;
  if (action.actionType === "internal_registration") return true;
  if (action.actionType === "internal_details") return Boolean(announcement._id);
  if (action.actionType === "external") {
    try {
      return ["http:", "https:"].includes(new URL(action.url).protocol);
    } catch {
      return false;
    }
  }
  if (action.actionType === "whatsapp") {
    return /^\+?[1-9]\d{7,14}$/.test((action.whatsappNumber || "").replace(/[\s()-]/g, ""));
  }
  return false;
}
