import {
  BookOpen,
  Heart,
  MapPin,
  UserPlus,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

const quickAccess = [
  {
    label: "Worship With Us",
    description: "Our location",
    icon: MapPin,
    color: "blue",
    location: "locations",
  },
  {
    label: "New Dawn Prayers",
    description: "Join Telegram →",
    icon: Zap,
    color: "green",
    social: "telegram",
  },
  {
    label: "Giving",
    description: "Tithes and Seeds",
    icon: Heart,
    color: "purple",
    modal: "giving",
  },
  {
    label: "About Us",
    description: "Who we are?",
    icon: BookOpen,
    color: "teal",
    modal: "about",
  },
  {
    label: "Prayer Requests",
    description: "Share a request privately",
    icon: Heart,
    color: "pink",
    modal: "prayer",
  },
  {
    label: "First-Time Visitor",
    description: "Drop your details for follow-up",
    icon: UserPlus,
    color: "orange",
    modal: "visitor",
  },
];

function QuickAccessCard({ item, setModal }) {
  const { label, description, icon: Icon, color, to, modal, location, external } = item;
  const className =
    "flex min-h-32 flex-col items-start rounded-2xl border border-brand-border/50 bg-brand-card p-4 shadow-sm transition hover:border-brand-primary";
  const content = (
    <>
      <span className={`quick-icon quick-icon-${color}`}>
        <Icon className="h-5 w-5" />
      </span>
      <span className="mt-3 text-sm font-semibold">{label}</span>
      <span className="mt-1 text-xs text-brand-muted">{description}</span>
    </>
  );

  if (location) {
    return (
      <button
        type="button"
        key={label}
        onClick={() =>
          document
            .getElementById(location)
            ?.scrollIntoView({ behavior: "smooth", block: "start" })
        }
        className={`${className} text-left`}
      >
        {content}
      </button>
    );
  }

  if (external) {
    return (
      <a
        key={label}
        href={external}
        target="_blank"
        rel="noreferrer"
        className={className}
      >
        {content}
      </a>
    );
  }

  if (modal) {
    return (
      <button
        type="button"
        key={label}
        onClick={() => setModal(modal)}
        className={`${className} text-left`}
      >
        {content}
      </button>
    );
  }

  return (
    <Link key={label} to={to} className={className}>
      {content}
    </Link>
  );
}

export default function QuickAccessSection({ setModal, telegramUrl }) {
  const items = quickAccess
    .filter((item) => item.social !== "telegram" || telegramUrl)
    .map((item) => item.social === "telegram" ? { ...item, external: telegramUrl } : item);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <h2 className="mb-4 text-xl font-bold">Quick Access</h2>
      <div className="grid grid-cols-2 gap-3">
        {items.map((item) => (
          <QuickAccessCard key={item.label} item={item} setModal={setModal} />
        ))}
      </div>
    </section>
  );
}
