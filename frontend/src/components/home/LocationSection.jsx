import { ExternalLink, MapPin } from "lucide-react";
import Card from "../../ui/Card";

export default function LocationSection() {
  return (
    <section
      id="locations"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-8 sm:px-6"
    >
      <h2 className="text-center text-xl font-bold">Our Location</h2>
      <div className="mt-5">
        <Card>
          <p className="flex items-center gap-2 font-bold">
            <MapPin className="h-4 w-4 text-brand-primary" />
            Champions Arising Ministry
          </p>
          <p className="mt-3 text-sm font-medium text-brand-muted">
            Institute Of Church And Society, Samonda, Ibadan, Oyo State.
          </p>
          <a
            href="https://maps.app.goo.gl/Bn84ArpPxNEehpci6"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:underline"
          >
            Get directions <ExternalLink className="h-4 w-4" />
          </a>
        </Card>
      </div>
      <div className="mt-5 overflow-hidden rounded-2xl border border-brand-border bg-brand-card">
        <iframe
          title="Champions Arising Ministry location map"
          src="https://www.google.com/maps?q=Institute%20Of%20Church%20And%20Society%2C%20Samonda%2C%20Ibadan%2C%20Oyo%20State&output=embed"
          className="h-72 w-full border-0 md:h-96"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        <p className="px-4 py-3 text-xs font-medium text-brand-muted">
          Champions Arising Ministry — Institute Of Church And Society,
          Samonda, Ibadan, Oyo State.
        </p>
      </div>
    </section>
  );
}
