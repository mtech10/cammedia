import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { Heart, BookOpen, MapPin, UserPlus, Zap, Search, Play, Pause, Download, Radio, ExternalLink } from "lucide-react";
import MessageCard from "../../features/messages/components/MessageCard";
import { useAudio } from "../../features/messages/context/useAudio";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { api } from "../../services/api";
import { messages } from "../../features/messages/messages";

const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@championsconnected";

const quickAccess = [
  { label: "Worship With Us", description: "Our location", icon: MapPin, color: "blue", location: "locations" },
  { label: "New Dawn Prayers", description: "Join Telegram →", icon: Zap, color: "green", external: "https://t.me/championsarisingministryCAM" },
  { label: "Giving", description: "Tithes and Seeds", icon: Heart, color: "purple", modal: "giving" },
  { label: "About Us", description: "Who we are?", icon: BookOpen, color: "teal", modal: "about" },
  { label: "Prayer Requests", description: "Share a request privately", icon: Heart, color: "pink", modal: "prayer" },
  { label: "First-Time Visitor", description: "Drop your details for follow-up", icon: UserPlus, color: "orange", modal: "visitor" },
];

function getYouTubeEmbedUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    const hostname = url.hostname.replace(/^www\./, "");
    let videoId = "";
    if (hostname === "youtu.be") {
      videoId = url.pathname.slice(1).split("/")[0];
    } else if (hostname === "youtube.com" || hostname.endsWith(".youtube.com")) {
      videoId = url.searchParams.get("v") || url.pathname.match(/^\/(?:embed|live|shorts)\/([^/?]+)/)?.[1] || "";
    }
    return videoId ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}` : null;
  } catch {
    return null;
  }
}

export default function HomePage() {
  const { setModal } = useOutletContext();
  const { currentMessage, isPlayerVisible, isPlaying, isLoading, togglePlayback, playMessage } = useAudio();
  const [serviceEvents, setServiceEvents] = useState([]);
  const [eventsError, setEventsError] = useState("");
  const [showLivePlayer, setShowLivePlayer] = useState(false);
  const greeting = getTimeGreeting(new Date().getHours());
  const liveEvent = serviceEvents.find((event) => event.livestreamUrl);
  const embedUrl = getYouTubeEmbedUrl(liveEvent?.livestreamUrl);
  const youtubeUrl = liveEvent?.livestreamUrl || YOUTUBE_CHANNEL_URL;

  useEffect(() => {
    let active = true;
    api("/public/events")
      .then((result) => {
        if (active) setServiceEvents(result.data || []);
      })
      .catch((error) => {
        if (active) setEventsError(error.message);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="pb-24">
      <section className="mx-auto flex max-w-7xl items-center gap-3 px-4 pb-4 pt-5 sm:px-6">
        <img
          src="/images/people/pastor-john-babatunde.png"
          alt="Pastor John Babatunde"
          className="h-12 w-12 shrink-0 rounded-full border border-brand-border bg-brand-card object-cover object-top"
        />
        <div>
          <p className="text-xs text-brand-muted">{greeting},</p>
          <p className="text-sm font-bold">CHAMPION</p>
        </div>
      </section>

      {currentMessage && !isPlayerVisible && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-brand-muted">Continue Listening</div>
          <div className="flex items-center gap-3 rounded-2xl border border-brand-border bg-brand-card p-3 sm:gap-4 sm:px-4">
            <img
              src={currentMessage.flyer}
              alt=""
              className="h-12 w-12 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{currentMessage.title}</p>
              <p className="mt-1 truncate text-xs text-brand-muted">{currentMessage.preacher}</p>
            </div>
            <button
              type="button"
              onClick={togglePlayback}
              disabled={isLoading}
              aria-label={isPlaying ? "Pause current message" : "Continue listening"}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary transition hover:bg-brand-primary hover:text-black disabled:opacity-50"
            >
              {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
            </button>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl border border-brand-border/40 bg-cover bg-center" style={{ backgroundImage: "linear-gradient(90deg, rgba(11,11,11,.95), rgba(11,11,11,.15)), url('/images/messages/message-1.jpg')" }}>
          <div className="flex min-h-[230px] items-end px-5 pb-6 md:min-h-[320px] md:px-10 md:pb-9">
            <div>
              <h1 className="max-w-xl text-2xl font-bold md:text-4xl">{messages[0].title}</h1>
              <p className="mt-2 text-sm text-brand-muted">{messages[0].preacher}</p>
              <div className="mt-5 flex gap-3">
                <Button onClick={() => playMessage(messages[0])}><Play className="h-4 w-4 fill-current" /> Play</Button>
                <a href="/audio/messages/message-1.mp3" download><Button variant="secondary"><Download className="h-4 w-4" /> Download</Button></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <label className="relative block">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-muted" />
          <input placeholder="Search for a sermon, topic or speaker..." className="h-14 w-full rounded-xl border border-transparent bg-brand-card pl-12 pr-4 text-sm outline-none focus:border-brand-primary" />
        </label>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-5 flex items-end justify-between">
          <div><p className="text-xs uppercase tracking-widest text-brand-primary">Listen</p><h2 className="mt-2 text-2xl font-bold">Latest Messages</h2></div>
          <Link to="/messages" className="text-sm text-brand-primary">All messages</Link>
        </div>
        <div className="hide-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {messages.map((message) => (
            <div key={message.id} className="w-[150px] shrink-0 sm:w-[170px]">
              <MessageCard {...message} />
            </div>
          ))}
        </div>
      </section>

      <section id="live-ministry" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-6 sm:px-6">
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">Live ministry</p>
          <h2 className="mt-1 text-xl font-bold">Join the Ministry Online</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <Link to="/#watch-live" className="flex min-h-28 items-center gap-4 rounded-2xl border border-brand-border bg-gradient-to-r from-[#35204a] to-[#17105f] p-5 transition hover:brightness-110">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-primary text-black"><Play className="h-5 w-5 fill-current" /></span>
            <span>
              <span className="block font-bold">Join Our Monthly Meetings</span>
              <span className="mt-1 block text-sm font-medium text-white/75">Every Last Thursday of the Month</span>
            </span>
          </Link>
          <Card className="flex min-h-28 items-center gap-4">
            <span className="quick-icon quick-icon-orange"><Zap className="h-5 w-5" /></span>
            <span>
              <span className="block font-bold">New Dawn Prayers</span>
              <span className="mt-1 block text-sm font-medium text-brand-muted">First Day of every month by 06:00</span>
            </span>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <h2 className="mb-4 text-xl font-bold">Quick Access</h2>
        <div className="grid grid-cols-2 gap-3">
          {quickAccess.map(({ label, description, icon: Icon, color, to, modal, location, external }) => location ? (
            <button key={label} onClick={() => document.getElementById(location)?.scrollIntoView({ behavior: "smooth", block: "start" })} className="flex min-h-32 flex-col items-start rounded-2xl border border-brand-border/50 bg-brand-card p-4 text-left shadow-sm transition hover:border-brand-primary">
              <span className={`quick-icon quick-icon-${color}`}><Icon className="h-5 w-5" /></span>
              <span className="mt-3 text-sm font-semibold">{label}</span>
              <span className="mt-1 text-xs text-brand-muted">{description}</span>
            </button>
          ) : external ? (
            <a key={label} href={external} target="_blank" rel="noreferrer" className="flex min-h-32 flex-col items-start rounded-2xl border border-brand-border/50 bg-brand-card p-4 shadow-sm transition hover:border-brand-primary">
              <span className={`quick-icon quick-icon-${color}`}><Icon className="h-5 w-5" /></span>
              <span className="mt-3 text-sm font-semibold">{label}</span>
              <span className="mt-1 text-xs text-brand-muted">{description}</span>
            </a>
          ) : modal ? (
            <button key={label} onClick={() => setModal(modal)} className="flex min-h-32 flex-col items-start rounded-2xl border border-brand-border/50 bg-brand-card p-4 text-left shadow-sm transition hover:border-brand-primary">
              <span className={`quick-icon quick-icon-${color}`}><Icon className="h-5 w-5" /></span>
              <span className="mt-3 text-sm font-semibold">{label}</span>
              <span className="mt-1 text-xs text-brand-muted">{description}</span>
            </button>
          ) : (
            <Link key={label} to={to} className="flex min-h-32 flex-col items-start rounded-2xl border border-brand-border/50 bg-brand-card p-4 shadow-sm transition hover:border-brand-primary">
              <span className={`quick-icon quick-icon-${color}`}><Icon className="h-5 w-5" /></span>
              <span className="mt-3 text-sm font-semibold">{label}</span>
              <span className="mt-1 text-xs text-brand-muted">{description}</span>
            </Link>
          ))}
        </div>
      </section>

      <section id="watch-live" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-6 sm:px-6">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">Watch</p>
            <h2 className="mt-1 text-xl font-bold">Watch Live</h2>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-brand-border bg-brand-card">
          {showLivePlayer ? (
            embedUrl ? <div>
              <iframe
                title={`${liveEvent.title} — Champions Arising Ministry`}
                src={embedUrl}
                className="aspect-video w-full border-0"
                allow="autoplay; encrypted-media; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
              <p className="px-4 py-3 text-xs font-medium text-brand-muted">
                If the stream does not load here, open YouTube directly.
              </p>
            </div> : (
              <div className="flex min-h-56 flex-col items-center justify-center p-6 text-center md:min-h-72">
                <Radio className="h-9 w-9 text-brand-primary" />
                <p className="mt-4 font-bold">No service livestream is configured yet</p>
                <p className="mt-2 text-sm font-medium text-brand-muted">An administrator can add a YouTube video link for each service.</p>
                <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noreferrer" className="mt-4 text-sm font-semibold text-brand-primary hover:underline">Visit our YouTube channel</a>
              </div>
            )
          ) : (
            <div className="flex min-h-56 flex-col items-center justify-center p-6 text-center md:min-h-72">
              <Radio className="h-9 w-9 text-brand-primary" />
              <p className="mt-4 font-bold">{liveEvent ? liveEvent.title : "We’re not live right now"}</p>
              <p className="mt-2 text-sm font-medium text-brand-muted">
                {liveEvent ? new Date(liveEvent.startsAt).toLocaleString() : "The livestream will appear here when the ministry is broadcasting."}
              </p>
              {eventsError && <p role="status" className="mt-3 text-xs font-semibold text-red-400">Upcoming live services could not be loaded.</p>}
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-3 border-t border-brand-border p-4">
            <Button onClick={() => setShowLivePlayer((visible) => !visible)} disabled={!embedUrl}>
              <Play className="h-4 w-4 fill-current" />
              {showLivePlayer ? "Close Player" : "Watch Live"}
            </Button>
            <a href={youtubeUrl} target="_blank" rel="noreferrer">
              <Button variant="secondary">
                <ExternalLink className="h-4 w-4" />
                Open YouTube
              </Button>
            </a>
          </div>
        </div>
      </section>

      <section id="locations" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-8 sm:px-6">
        <h2 className="text-center text-xl font-bold">Our Location</h2>
        <div className="mt-5">
          <Card>
            <p className="flex items-center gap-2 font-bold"><MapPin className="h-4 w-4 text-brand-primary" />Champions Arising Ministry</p>
            <p className="mt-3 text-sm font-medium text-brand-muted">Institute Of Church And Society, Samonda, Ibadan, Oyo State.</p>
            <a href="https://maps.app.goo.gl/Bn84ArpPxNEehpci6" target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:underline">
              Get directions <ExternalLink className="h-4 w-4" />
            </a>
          </Card>
        </div>
        <div className="mt-5 overflow-hidden rounded-2xl border border-brand-border bg-brand-card">
          <iframe
            title="Champions Arising Ministry location map"
            src="https://www.google.com/maps?q=Institute%20Of%20Church%20And%20Society%2C%20Samonda%2C%20Ibadan%2C%20Oyo%20State&output=embed"
            className="h-72 w-full border-0 md:h-96"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <p className="px-4 py-3 text-xs font-medium text-brand-muted">Champions Arising Ministry — Institute Of Church And Society, Samonda, Ibadan, Oyo State.</p>
        </div>
      </section>
    </main>
  );
}

function getTimeGreeting(hour) {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 21) return "Good evening";
  return "Good night";
}

