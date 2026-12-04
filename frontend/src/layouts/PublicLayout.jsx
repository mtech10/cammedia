import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Mail, Menu, Moon, Phone, Send, Sun, X } from "lucide-react";
import AudioPlayer from "../components/messages/AudioPlayer";
import Modal from "../ui/Modal";
import { useTheme } from "../context/useTheme";
import EngagementForm from "../components/engagement/EngagementForm";
import BrandLogo from "../ui/BrandLogo";
import GivingInformation from "../ui/GivingInformation";
import AboutMinistry from "../ui/AboutMinistry";
import SiteAnnouncement from "../components/SiteAnnouncement";
import { api } from "../services/api";
import { DEFAULT_SITE_CONFIG } from "../constants/siteConfig";

const links = [
  ["Home", "/"],
  ["Messages", "/messages"],
];

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5H17V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.5v3h2.8v8h3.2z" />
    </svg>
  );
}

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [siteConfig, setSiteConfig] = useState(DEFAULT_SITE_CONFIG);
  const [announcements, setAnnouncements] = useState([]);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    let active = true;
    api("/public/site-config")
      .then(({ data }) => active && data && setSiteConfig(data))
      .catch((error) =>
        console.error("Could not load website configuration:", error),
      );
    api("/public/announcements")
      .then(({ data }) => active && setAnnouncements(data || []))
      .catch((error) =>
        console.error("Could not load public announcements:", error),
      );
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="public-page-shell relative isolate min-h-screen bg-brand-background text-brand-white">
      <header className="sticky top-0 z-30 border-b border-brand-border bg-brand-background/95 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <BrandLogo className="-ml-2 h-14 w-45 object-left sm:w-[190px]" />
          </Link>
          <nav className="hidden items-center gap-5 md:flex">
            {links.map(([label, path]) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `primary-nav-link relative rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${isActive ? "text-brand-primary" : "text-brand-muted hover:bg-brand-card hover:text-brand-white"}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <button
              aria-label="Install application"
              className="hidden rounded-md bg-brand-primary px-3 py-2 text-xs font-bold text-black sm:block"
            >
              Install App
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-brand-muted transition-colors hover:bg-brand-card hover:text-brand-white"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>
            <button
              onClick={() => setOpen(!open)}
              className="md:hidden"
              aria-label="Toggle navigation"
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {open && (
          <nav className="border-t border-brand-border px-4 py-3 md:hidden">
            {links.map(([label, path]) => (
              <NavLink
                key={path}
                to={path}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `block rounded-lg px-3 py-3 text-sm font-semibold transition-colors hover:bg-brand-card ${isActive ? "text-brand-primary" : "text-brand-muted hover:text-brand-white"}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <SiteAnnouncement announcements={announcements} />
      <Outlet context={{ setModal, siteConfig }} />
      <footer className="border-t border-brand-border bg-brand-surface/70 py-8 text-sm text-brand-muted">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 sm:px-6">
          <div>
            <BrandLogo className="-ml-[11px] h-16 w-60 object-left" />
            <p className="mt-4 font-semibold text-brand-white">
              Champions Arising Ministry
            </p>
            <p className="mt-2 font-medium">
              Find our locations and service times on the homepage.
            </p>
          </div>
          <div>
            <h2 className="font-bold text-brand-white">Connect with us</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {siteConfig.contact.email && (
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  aria-label="Email Champions Arising Ministry"
                  className="social-link"
                >
                  <Mail />
                </a>
              )}
              {siteConfig.social.instagram && (
                <a
                  href={siteConfig.social.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="social-link"
                >
                  <InstagramIcon />
                </a>
              )}
              {siteConfig.social.facebook && (
                <a
                  href={siteConfig.social.facebook}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="social-link"
                >
                  <FacebookIcon />
                </a>
              )}
              {siteConfig.social.telegram && (
                <a
                  href={siteConfig.social.telegram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Telegram"
                  className="social-link"
                >
                  <Send />
                </a>
              )}
            </div>
            <div className="mt-4 grid gap-2">
              {siteConfig.contact.email && (
                <a
                  className="flex items-center gap-2 font-medium hover:text-brand-primary"
                  href={`mailto:${siteConfig.contact.email}`}
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span>{siteConfig.contact.email}</span>
                </a>
              )}
              {siteConfig.contact.phoneNumbers.map((phone) => (
                <a
                  key={phone}
                  className="flex items-center gap-2 font-medium hover:text-brand-primary"
                  href={`tel:${phone}`}
                >
                  <Phone className="h-4 w-4 shrink-0" />
                  <span>{phone}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
        <p className="mx-auto mt-8 max-w-7xl border-t border-brand-border px-4 pt-5 text-center text-xs font-medium sm:px-6">
          © {new Date().getFullYear()} Champions Arising Ministry. All rights
          reserved.
        </p>
      </footer>
      <Modal
        isOpen={Boolean(modal)}
        onClose={() => setModal(null)}
        title={
          modal === "giving"
            ? "Giving"
            : modal === "prayer"
              ? "Prayer Request"
              : modal === "visitor"
                ? "First-Time Visitor"
                : "About Champions Arising Ministry"
        }
        size="lg"
        hideScrollbar={modal === "giving"}
      >
        {modal === "giving" ? (
          <GivingInformation />
        ) : modal === "prayer" || modal === "visitor" ? (
          <EngagementForm type={modal} />
        ) : (
          <AboutMinistry />
        )}
      </Modal>
      <AudioPlayer />
    </div>
  );
}
