import { useEffect, useState } from "react";
import { api } from "../services/api";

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
            flyer: message.coverUrl,
            downloadUrl: message.audioUrl,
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
