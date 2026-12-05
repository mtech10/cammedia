import { useEffect, useState } from "react";
import { ExternalLink, Play, Radio } from "lucide-react";
import Button from "../../ui/Button";
import { api, mediaUrl } from "../../services/api";

function getYouTubeEmbedUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    const hostname = url.hostname.replace(/^www\./, "");
    let videoId = "";
    if (hostname === "youtu.be") {
      videoId = url.pathname.slice(1).split("/")[0];
    } else if (
      hostname === "youtube.com" ||
      hostname.endsWith(".youtube.com")
    ) {
      videoId =
        url.searchParams.get("v") ||
        url.pathname.match(/^\/(?:embed|live|shorts)\/([^/?]+)/)?.[1] ||
        "";
    }
    return videoId
      ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`
      : null;
  } catch {
    return null;
  }
}

export default function WatchLiveSection() {
  const [serviceEvents, setServiceEvents] = useState([]);
  const [eventsError, setEventsError] = useState("");
  const [showLivePlayer, setShowLivePlayer] = useState(false);
  const liveEvent = serviceEvents[0];
  const embedUrl = getYouTubeEmbedUrl(liveEvent?.livestreamUrl);
  const youtubeUrl = liveEvent?.livestreamUrl;
  const telegramUrl = liveEvent?.telegramLiveUrl;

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
    <section
      id="watch-live"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-6 sm:px-6"
    >
      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">
            Livestream
          </p>
          <h2 className="mt-1 text-xl font-bold">Watch Live</h2>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-brand-border bg-brand-card">
        {showLivePlayer && embedUrl ? (
          <div>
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
          </div>
        ) : liveEvent?.thumbnailUrl ? (
          <div className="relative">
            <img
              src={mediaUrl(liveEvent.thumbnailUrl)}
              alt={`${liveEvent.title} service thumbnail`}
              className="aspect-video max-h-130 w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-5 pb-5 pt-16 text-white sm:px-8 sm:pb-7">
              <p className="font-bold sm:text-lg">{liveEvent.title}</p>
              <p className="mt-1 text-sm text-white/80">
                {new Date(liveEvent.startsAt).toLocaleString()}
              </p>
            </div>
            {eventsError && (
              <p
                role="status"
                className="p-3 text-center text-xs font-semibold text-red-400"
              >
                Upcoming services could not be loaded.
              </p>
            )}
          </div>
        ) : (
          <div className="flex min-h-56 flex-col items-center justify-center p-6 text-center md:min-h-72">
            <Radio className="h-9 w-9 text-brand-primary" />
            <p className="mt-4 font-bold">
              {liveEvent ? liveEvent.title : "We’re not live right now"}
            </p>
            <p className="mt-2 text-sm font-medium text-brand-muted">
              {liveEvent
                ? new Date(liveEvent.startsAt).toLocaleString()
                : "The livestream will appear here when the ministry is broadcasting."}
            </p>
            {eventsError && (
              <p
                role="status"
                className="mt-3 text-xs font-semibold text-red-400"
              >
                Upcoming live services could not be loaded.
              </p>
            )}
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-3 border-t border-brand-border p-4">
          {embedUrl && (
            <Button onClick={() => setShowLivePlayer((visible) => !visible)}>
              <Play className="h-4 w-4 fill-current" />
              {showLivePlayer ? "Close YouTube Player" : "Watch on YouTube"}
            </Button>
          )}
          {youtubeUrl ? (
            <a href={youtubeUrl} target="_blank" rel="noreferrer">
              <Button variant="secondary">
                <ExternalLink className="h-4 w-4" />
                Open YouTube
              </Button>
            </a>
          ) : null}
          {telegramUrl && (
            <a href={telegramUrl} target="_blank" rel="noreferrer">
              <Button variant="secondary">
                <ExternalLink className="h-4 w-4" />
                Listen on Telegram
              </Button>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
