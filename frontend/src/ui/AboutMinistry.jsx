import { Eye, Gem, Rocket } from "lucide-react";

const sections = [
  { title: "Our Values", icon: Gem, description: "Our ministry values will be shared here." },
  { title: "Our Vision", icon: Eye, description: "Our vision will be shared here." },
  {
    title: "Our Mission",
    icon: Rocket,
    description: "Raising Champions through the Instrumentality of the Word and Prophetic Prayers.",
  },
];

export default function AboutMinistry() {
  return (
    <div className="space-y-5">
      {sections.map(({ title, icon: Icon, description }) => (
        <section key={title} className="rounded-xl border border-brand-border bg-brand-card p-5">
          <Icon className="h-7 w-7 text-brand-primary" aria-hidden="true" />
          <h3 className="mt-3 text-lg font-bold text-brand-white">{title}</h3>
          <p className="mt-2 text-sm font-medium leading-6 text-brand-muted">{description}</p>
        </section>
      ))}
    </div>
  );
}
