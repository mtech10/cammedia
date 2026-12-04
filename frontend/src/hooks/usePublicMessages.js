import { useEffect, useState } from "react";
import { api, isTelegramUrl, mediaUrl } from "../services/api";

export default function usePublicMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api("/public/messages?limit=50")
      .then(({ data }) => {
        if (active) {
          setMessages((data || []).map((message) => ({
            ...message,
            id: message._id,
            flyer: mediaUrl(message.coverUrl),
            audioUrl: isTelegramUrl(message.audioUrl) ? "" : mediaUrl(message.audioUrl),
            downloadUrl: isTelegramUrl(message.audioUrl) ? "" : mediaUrl(message.audioUrl),
          })));
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { messages, loading, error };
}
