import { Download, Play } from "lucide-react";
import Button from "../../ui/Button";
import { useAudio } from "../../context/audio/useAudio";
import { messages } from "../messages/messages";

export default function FeaturedMessageSection() {
  const { playMessage } = useAudio();
  const message = messages[0];

  return (
    <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
      <div
        className="relative overflow-hidden rounded-2xl border border-brand-border/40 bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(11,11,11,.95), rgba(11,11,11,.15)), url('/images/messages/message-1.jpg')",
        }}
      >
        <div className="flex min-h-[230px] items-end px-5 pb-6 md:min-h-[320px] md:px-10 md:pb-9">
          <div>
            <h1 className="max-w-xl text-2xl font-bold text-white md:text-4xl">
              {message.title}
            </h1>
            <p className="mt-2 text-sm text-white/70">{message.preacher}</p>
            <div className="mt-5 flex gap-3">
              <Button onClick={() => playMessage(message)}>
                <Play className="h-4 w-4 fill-current" /> Play
              </Button>
              <a href="/audio/messages/message-1.mp3" download>
                <Button variant="secondary">
                  <Download className="h-4 w-4" /> Download
                </Button>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
