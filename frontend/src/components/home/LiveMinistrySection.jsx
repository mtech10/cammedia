import { Link } from "react-router-dom";
import { Play, Zap } from "lucide-react";
import Card from "../../ui/Card";

export default function LiveMinistrySection() {
  return (
    <section
      id="live-ministry"
      className="mx-auto max-w-7xl scroll-mt-24 px-4 py-6 sm:px-6"
    >
      <div className="mb-4">
        <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">
          Live ministry
        </p>
        <h2 className="mt-1 text-xl font-bold">Join the Ministry Online</h2>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Link
          to="/#watch-live"
          className="flex min-h-28 items-center gap-4 rounded-2xl border border-brand-border bg-gradient-to-r from-[#35204a] to-[#17105f] p-5 transition hover:brightness-110"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-primary text-black">
            <Play className="h-5 w-5 fill-current" />
          </span>
          <span>
            <span className="block font-bold text-brand-primary">
              Join Our Monthly Meetings
            </span>
            <span className="mt-1 block text-sm font-medium text-white/75">
              Every Last Thursday of the Month
            </span>
          </span>
        </Link>
        <Card className="flex min-h-28 items-center gap-4">
          <span className="quick-icon quick-icon-orange">
            <Zap className="h-5 w-5" />
          </span>
          <span>
            <span className="block font-bold">New Dawn Prayers</span>
            <span className="mt-1 block text-sm font-medium text-brand-muted">
              First Day of every month by 06:00
            </span>
          </span>
        </Card>
      </div>
    </section>
  );
}
