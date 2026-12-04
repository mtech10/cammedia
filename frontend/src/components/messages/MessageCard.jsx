import { useAudio } from "../../context/audio/useAudio";
import { Download, Pause, Play } from "lucide-react";

function MessageCard({
  id,
  title,
  preacher,
  flyer,
  audioUrl,
  downloadUrl,
  variant = "cover",
  className = "",
}) {
  const { currentMessage, isPlaying, playMessage, togglePlayback } = useAudio();

  const isCurrentMessage = currentMessage?.id === id;

  const handlePlay = () => {
    if (isCurrentMessage) {
      togglePlayback();
      return;
    }

    playMessage({
      id,
      title,
      preacher,
      flyer,
      audioUrl,
    });
  };

  const currentlyPlaying = isCurrentMessage && isPlaying;

  if (variant === "list") {
    return (
      <article
        className={`flex min-w-0 items-center gap-2 rounded-2xl border border-brand-border bg-brand-card p-2 shadow-sm sm:gap-2.5 ${className}`}
      >
        {flyer ? (
          <img
            src={flyer}
            alt={`${title} sermon flyer`}
            loading="lazy"
            className="h-14 w-14 shrink-0 rounded-xl object-cover sm:h-14 sm:w-14"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-surface text-[10px] text-brand-muted">No flyer</div>
        )}
        <div className="min-w-0 flex-1">
          <h2
            className="truncate text-sm font-bold uppercase text-brand-white"
            title={title}
          >
            {title}
          </h2>
          <p className="mt-1 truncate text-xs text-brand-muted">{preacher}</p>
          <div className="mt-2 flex flex-nowrap gap-3">
            <button
              type="button"
              onClick={handlePlay}
              disabled={!audioUrl}
              aria-label={`${currentlyPlaying ? "Pause" : "Play"} ${title}`}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-brand-primary px-1 py-1 text-[11px] font-semibold text-black transition hover:bg-brand-primary-light disabled:cursor-not-allowed disabled:opacity-50"
            >
              {currentlyPlaying ? (
                <Pause className="h-3 w-3 fill-current" />
              ) : (
                <Play className="h-3 w-3 fill-current" />
              )}
              {currentlyPlaying ? "Pause" : "Play"}
            </button>
            {downloadUrl && (
              <a
                href={downloadUrl}
                download
                aria-label={`Download ${title}`}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-brand-border px-2 py-1.5 text-[11px] font-semibold text-brand-white transition hover:bg-brand-surface"
              >
                <Download className="h-3 w-3" />
                Download
              </a>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={`group min-w-0 ${className}`}>
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-brand-card">
        {flyer ? (
          <img
            src={flyer}
            alt={`${title} sermon flyer`}
            loading="lazy"
            className="
            h-full w-full object-cover
            transition-transform duration-500 ease-out
            group-hover:scale-105
          "
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-brand-card text-sm text-brand-muted">No flyer image</div>
        )}

        {downloadUrl && (
          <a
            href={downloadUrl}
            download
            aria-label={`Download ${title}`}
            className="
              absolute right-3 top-3 z-10
              flex h-9 w-9 items-center justify-center
              rounded-full bg-black/75 text-white
              backdrop-blur-sm transition-all duration-200
              hover:bg-brand-primary hover:text-black
            "
          >
            <Download className="h-4 w-4" />
          </a>
        )}

        <button
          type="button"
          onClick={handlePlay}
          disabled={!audioUrl}
          aria-label={`${currentlyPlaying ? "Pause" : "Play"} ${title}`}
          className="
            absolute bottom-3 right-3 z-10
            flex h-10 w-10 items-center justify-center
            rounded-full bg-brand-primary text-black
            shadow-lg transition-all duration-300
            hover:scale-110
            disabled:cursor-not-allowed disabled:opacity-50
            sm:opacity-0 sm:group-hover:opacity-100
            sm:group-focus-within:opacity-100
          "
        >
          {currentlyPlaying ? (
            <Pause className="h-4 w-4 fill-current" />
          ) : (
            <Play className="h-4 w-4 fill-current" />
          )}
        </button>
      </div>

      <div className="mt-3">
        <h3
          className="
          line-clamp-2 text-sm font-semibold leading-5
          text-brand-white transition-colors duration-200
          group-hover:text-brand-primary
        "
        >
          {title}
        </h3>

        <p className="mt-1 line-clamp-1 text-xs text-brand-muted">{preacher}</p>
      </div>
    </article>
  );
}

export default MessageCard;
