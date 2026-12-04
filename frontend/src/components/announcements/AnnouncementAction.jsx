import { useState } from "react";
import { Link } from "react-router-dom";
import { hasValidCallToAction } from "./announcementUtils";
import AnnouncementRegistrationForm from "./AnnouncementRegistrationForm";
import Modal from "../../ui/Modal";

export default function AnnouncementAction({ announcement, onAction }) {
  const [registrationOpen, setRegistrationOpen] = useState(false);
  if (!hasValidCallToAction(announcement)) return null;

  const action = announcement.callToAction;
  const className = "inline-flex items-center justify-center rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-bold text-black transition-colors hover:bg-brand-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary";
  let button;

  if (action.actionType === "internal_registration") {
    button = <button type="button" onClick={() => setRegistrationOpen(true)} className={className}>{action.label}</button>;
  } else if (action.actionType === "internal_details") {
    button = <Link onClick={onAction} to={`/announcements/${announcement._id}`} className={className}>{action.label}</Link>;
  } else if (action.actionType === "external") {
    button = <a onClick={onAction} href={action.url} className={className}>{action.label}</a>;
  } else if (action.actionType === "whatsapp") {
    const number = action.whatsappNumber.replace(/[\s()+-]/g, "");
    const query = action.whatsappMessage ? `?text=${encodeURIComponent(action.whatsappMessage)}` : "";
    button = <a onClick={onAction} href={`https://wa.me/${number}${query}`} target="_blank" rel="noreferrer" className={className}>{action.label}</a>;
  }

  return (
    <>
      {button}
      {action.actionType === "internal_registration" && (
        <Modal isOpen={registrationOpen} onClose={() => setRegistrationOpen(false)} title={`Register — ${announcement.title}`} size="md">
          <AnnouncementRegistrationForm announcement={announcement} />
        </Modal>
      )}
    </>
  );
}
