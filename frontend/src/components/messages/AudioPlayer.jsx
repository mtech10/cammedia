import { useAudio } from "../../context/audio/useAudio";

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function AudioPlayer() {
  const {
    currentMessage,
    isPlayerVisible,
    isPlaying,
    isLoading,
    currentTime,
    duration,
    volume,
    error,
    togglePlayback,
    skipBackward,
    skipForward,
    closePlayer,
    seek,
    changeVolume,
  } = useAudio();

  if (!currentMessage || !isPlayerVisible) return null;

  return (
    <div
      className="
      fixed bottom-0 left-0 z-40 w-full
      border-t border-brand-border
      bg-brand-surface/95 backdrop-blur-xl
      shadow-2xl
    "
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center">
        {/* Sermon Information */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <img
            src={currentMessage.flyer}
            alt=""
            className="h-12 w-12 shrink-0 rounded-lg object-cover"
          />

          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-brand-white">
              {currentMessage.title}
            </h3>

            <p className="truncate text-xs text-brand-muted">
              {currentMessage.preacher}
            </p>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center justify-center gap-4">
          {/* Backward 10 Seconds */}
          <button
            type="button"
            onClick={skipBackward}
            disabled={!duration}
            aria-label="Go backward 10 seconds"
            title="Back 10 seconds"
            className="text-brand-muted transition-colors hover:text-brand-primary disabled:opacity-40"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
            >
              <path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" />
              <path d="M3 3v5h5" />
              <text
                x="12"
                y="15"
                fontSize="6"
                textAnchor="middle"
                fill="currentColor"
                stroke="none"
              >
                10
              </text>
            </svg>
          </button>

          {/* Play / Pause */}
          <button
            type="button"
            onClick={togglePlayback}
            disabled={isLoading}
            aria-label={isPlaying ? "Pause sermon" : "Play sermon"}
            className="
              flex h-11 w-11 items-center justify-center
              rounded-full bg-brand-primary text-black
              transition-transform hover:scale-105
              disabled:opacity-60
            "
          >
            {isLoading ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-black/30 border-t-black" />
            ) : isPlaying ? (
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                <path d="M7 5h4v14H7zM15 5h4v14h-4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          {/* Forward 10 Seconds */}
          <button
            type="button"
            onClick={skipForward}
            disabled={!duration}
            aria-label="Go forward 10 seconds"
            title="Forward 10 seconds"
            className="text-brand-muted transition-colors hover:text-brand-primary disabled:opacity-40"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
            >
              <path d="M21 12a9 9 0 1 1-2.6-6.4L21 8" />
              <path d="M21 3v5h-5" />
              <text
                x="12"
                y="15"
                fontSize="6"
                textAnchor="middle"
                fill="currentColor"
                stroke="none"
              >
                10
              </text>
            </svg>
          </button>
        </div>

        {/* Progress and Time */}
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="text-[10px] tabular-nums text-brand-muted">
            {formatTime(currentTime)}
          </span>

          <input
            type="range"
            min="0"
            max={duration || 0}
            step="1"
            value={Math.min(currentTime, duration || 0)}
            onChange={(event) => seek(Number(event.target.value))}
            disabled={!duration}
            aria-label="Audio progress"
            className="h-1 min-w-0 flex-1 cursor-pointer accent-brand-primary"
          />

          <span className="text-[10px] tabular-nums text-brand-muted">
            {formatTime(duration)}
          </span>
        </div>

        {/* Volume, Download and Close */}
        <div className="flex items-center justify-end gap-3">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-4 w-4 text-brand-muted"
          >
            <path d="M11 5 6 9H3v6h3l5 4V5z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          </svg>

          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(event) => changeVolume(Number(event.target.value))}
            aria-label="Volume"
            className="w-16 cursor-pointer accent-brand-primary"
          />

          {/* Download */}
          <a
            href={currentMessage.audioUrl}
            download
            aria-label="Download sermon audio"
            title="Download sermon"
            className="text-brand-muted transition-colors hover:text-brand-primary"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <path d="m7 10 5 5 5-5" />
              <path d="M12 15V3" />
            </svg>
          </a>

          {/* Close Player */}
          <button
            type="button"
            onClick={closePlayer}
            aria-label="Close audio player"
            title="Close player"
            className="
              flex h-8 w-8 items-center justify-center
              rounded-full text-brand-muted
              transition-colors
              hover:bg-red-500/15 hover:text-red-400
            "
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="m18 6-12 12M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="px-4 pb-2 text-center text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export default AudioPlayer;
