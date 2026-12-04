import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { AudioContext } from "./AudioContext.js";
import { isTelegramUrl } from "../../services/api";

const STORAGE_KEY = "cam_continue_listening";

function readSavedPlayback() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    const message = saved?.message;

    if (
      !message ||
      !["string", "number"].includes(typeof message.id) ||
      typeof message.title !== "string" ||
      typeof message.preacher !== "string" ||
      typeof message.audioUrl !== "string" ||
      isTelegramUrl(message.audioUrl)
    ) {
      return null;
    }

    return {
      message,
      currentTime: Number.isFinite(saved.currentTime) && saved.currentTime > 0
        ? saved.currentTime
        : 0,
    };
  } catch (error) {
    console.error("Unable to restore the saved sermon:", error);
    return null;
  }
}

function savePlayback(message, currentTime) {
  if (!message) return;

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ message, currentTime }),
    );
  } catch (error) {
    console.error("Unable to save the current sermon:", error);
  }
}

export function AudioProvider({ children }) {
  const audioRef = useRef(null);
  const [savedPlayback] = useState(readSavedPlayback);
  const currentMessageRef = useRef(savedPlayback?.message || null);
  const currentTimeRef = useRef(savedPlayback?.currentTime || 0);
  const lastSavedTimeRef = useRef(savedPlayback?.currentTime || 0);

  const [currentMessage, setCurrentMessage] = useState(
    savedPlayback?.message || null,
  );
  const [isPlayerVisible, setIsPlayerVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(
    savedPlayback?.currentTime || 0,
  );
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [error, setError] = useState(null);

  useEffect(() => {
    const audio = new Audio();

    audioRef.current = audio;
    audio.volume = 1;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => {
      setIsPlaying(false);
      savePlayback(currentMessageRef.current, audio.currentTime);
    };
    const handleLoadStart = () => setIsLoading(true);

    const handleCanPlay = () => {
      setIsLoading(false);
      setError(null);
    };

    const handleTimeUpdate = () => {
      currentTimeRef.current = audio.currentTime;
      setCurrentTime(audio.currentTime);
      if (audio.currentTime - lastSavedTimeRef.current >= 5) {
        savePlayback(currentMessageRef.current, audio.currentTime);
        lastSavedTimeRef.current = audio.currentTime;
      }
    };

    const handleLoadedMetadata = () => {
      const resumeAt = Math.min(
        currentTimeRef.current,
        Number.isFinite(audio.duration) ? audio.duration : 0,
      );
      audio.currentTime = resumeAt;
      currentTimeRef.current = resumeAt;
      setCurrentTime(resumeAt);
    };

    const handleDurationChange = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      currentTimeRef.current = 0;
      setCurrentTime(0);
      audio.currentTime = 0;
      savePlayback(currentMessageRef.current, 0);
    };

    const handleError = () => {
      setIsPlaying(false);
      setIsLoading(false);
      setError("Unable to load this sermon. Please try again.");
    };

    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("loadstart", handleLoadStart);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("durationchange", handleDurationChange);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);

    if (currentMessageRef.current?.audioUrl) {
      audio.src = currentMessageRef.current.audioUrl;
      audio.load();
    }

    const handlePageHide = () => {
      savePlayback(currentMessageRef.current, audio.currentTime);
    };
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      audio.pause();

      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("loadstart", handleLoadStart);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("durationchange", handleDurationChange);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);

      audioRef.current = null;
    };
  }, []);

  const playMessage = useCallback(
    async (message) => {
      const audio = audioRef.current;

      if (!audio || !message?.audioUrl) return;
      if (isTelegramUrl(message.audioUrl)) {
        setError("Telegram links cannot be played as audio here. Upload an audio file or use a direct audio URL.");
        return;
      }

      try {
        setError(null);
        setIsPlayerVisible(true);

        if (currentMessage?.id !== message.id) {
          audio.pause();
          currentMessageRef.current = message;
          currentTimeRef.current = 0;
          lastSavedTimeRef.current = 0;
          audio.src = message.audioUrl;
          audio.load();

          setCurrentMessage(message);
          setCurrentTime(0);
          setDuration(0);
          savePlayback(message, 0);
        }

        setIsLoading(true);
        await audio.play();
      } catch (err) {
        setIsLoading(false);
        setIsPlaying(false);
        setError("Playback could not start. Please check the audio file.");

        console.error("Audio playback error:", err);
      }
    },
    [currentMessage],
  );

  const togglePlayback = useCallback(async () => {
    const audio = audioRef.current;

    if (!audio || !currentMessage) return;

    setIsPlayerVisible(true);

    if (audio.paused) {
      try {
        await audio.play();
        setError(null);
      } catch (err) {
        setError("Unable to resume playback.");
        console.error(err);
      }
    } else {
      audio.pause();
    }
  }, [currentMessage]);

  // Skip backwards by 10 seconds
  const skipBackward = useCallback(() => {
    const audio = audioRef.current;

    if (!audio || !Number.isFinite(audio.duration)) return;

    audio.currentTime = Math.max(0, audio.currentTime - 10);
    currentTimeRef.current = audio.currentTime;
    setCurrentTime(audio.currentTime);
  }, []);

  // Skip forward by 10 seconds
  const skipForward = useCallback(() => {
    const audio = audioRef.current;

    if (!audio || !Number.isFinite(audio.duration)) return;

    audio.currentTime = Math.min(audio.duration, audio.currentTime + 10);

    currentTimeRef.current = audio.currentTime;
    setCurrentTime(audio.currentTime);
  }, []);

  // Close player and clear the selected sermon
  const closePlayer = useCallback(() => {
    const audio = audioRef.current;

    if (!audio) return;

    audio.pause();
    setIsPlayerVisible(false);
  }, []);

  const seek = useCallback((time) => {
    const audio = audioRef.current;

    if (!audio || !Number.isFinite(audio.duration)) return;

    const nextTime = Math.max(0, Math.min(time, audio.duration));

    audio.currentTime = nextTime;
    currentTimeRef.current = nextTime;
    setCurrentTime(nextTime);
  }, []);

  useEffect(() => {
    currentMessageRef.current = currentMessage;
    currentTimeRef.current = currentTime;
  }, [currentMessage, currentTime]);

  const changeVolume = useCallback((nextVolume) => {
    const audio = audioRef.current;

    const safeVolume = Math.max(0, Math.min(1, nextVolume));

    if (audio) {
      audio.volume = safeVolume;
    }

    setVolume(safeVolume);
  }, []);

  const value = {
    currentMessage,
    isPlayerVisible,
    isPlaying,
    isLoading,
    currentTime,
    duration,
    volume,
    error,
    playMessage,
    togglePlayback,
    skipBackward,
    skipForward,
    closePlayer,
    seek,
    changeVolume,
  };

  return (
    <AudioContext.Provider value={value}>{children}</AudioContext.Provider>
  );
}

