import { Play } from "lucide-react";
import Button from "../../ui/Button";
import { useAudio } from "../../context/audio/useAudio";
import usePublicMessages from "../../hooks/usePublicMessages";
import Card from "../../ui/Card";

export default function FeaturedMessageSection() {
  const { playMessage } = useAudio();
  const { messages, loading, error } = usePublicMessages();
  const message = messages.find((item) => item.featured) || messages[0];

  if (loading) {
    return <p role="status" className="mx-auto max-w-7xl px-4 py-8 text-sm text-brand-muted sm:px-6">Loading featured message...</p>;
  }
  if (error) {
    return <p role="alert" className="mx-auto max-w-7xl px-4 py-8 text-sm text-red-400 sm:px-6">Messages could not be loaded.</p>;
  }
  if (!message) {
    return (
      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        <Card className="p-8 text-center text-brand-muted">Featured messages will appear here when published.</Card>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
      <div
        className="relative overflow-hidden rounded-2xl border border-brand-border/40 bg-cover bg-center"
        style={{
          backgroundImage:
            `linear-gradient(90deg, rgba(11,11,11,.95), rgba(11,11,11,.15))${message.flyer ? `, url("${message.flyer}")` : ""}`,
        }}
      >
        <div className="flex min-h-[230px] items-end px-5 pb-6 md:min-h-[320px] md:px-10 md:pb-9">
          <div>
            <h1 className="max-w-xl text-2xl font-bold text-white md:text-4xl">
              {message.title}
            </h1>
            <p className="mt-2 text-sm text-white/70">{message.preacher}</p>
            <div className="mt-5 flex gap-3">
              <Button onClick={() => playMessage(message)} disabled={!message.audioUrl}>
                <Play className="h-4 w-4 fill-current" /> Play
              </Button>
              {message.downloadUrl && <a href={message.downloadUrl} download><Button variant="secondary">Download</Button></a>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
