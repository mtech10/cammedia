import { Pause, Play } from "lucide-react";
import { useAudio } from "../../context/audio/useAudio";

export default function ContinueListeningSection() {
  const {
    currentMessage,
    isPlayerVisible,
    isPlaying,
    isLoading,
    togglePlayback,
  } = useAudio();

  if (!currentMessage || isPlayerVisible) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="mb-2 text-xs font-semibold uppercase tracking-widest text-brand-muted">
        Continue Listening
      </div>
      <div className="flex items-center gap-3 rounded-2xl border border-brand-border bg-brand-card p-3 sm:gap-4 sm:px-4">
        <img
          src={currentMessage.flyer}
          alt=""
          className="h-12 w-12 shrink-0 rounded-xl object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{currentMessage.title}</p>
          <p className="mt-1 truncate text-xs text-brand-muted">
            {currentMessage.preacher}
          </p>
        </div>
        <button
          type="button"
          onClick={togglePlayback}
          disabled={isLoading}
          aria-label={isPlaying ? "Pause current message" : "Continue listening"}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary transition hover:bg-brand-primary hover:text-black disabled:opacity-50"
        >
          {isPlaying ? (
            <Pause className="h-4 w-4 fill-current" />
          ) : (
            <Play className="ml-0.5 h-4 w-4 fill-current" />
          )}
        </button>
      </div>
    </section>
  );
}
