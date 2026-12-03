import { useContext } from "react";
import { AudioContext } from "./AudioContext.js";

export function useAudio() {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error("useAudio must be used inside an AudioProvider");
  }
  return context;
}
