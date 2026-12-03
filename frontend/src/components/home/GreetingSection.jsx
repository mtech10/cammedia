function getTimeGreeting(hour) {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 21) return "Good evening";
  return "Good night";
}

export default function GreetingSection() {
  const greeting = getTimeGreeting(new Date().getHours());

  return (
    <section className="mx-auto flex max-w-7xl items-center gap-3 px-4 pb-4 pt-5 sm:px-6">
      <img
        src="/images/people/pastor-john-babatunde.png"
        alt="Pastor John Babatunde"
        className="h-12 w-12 shrink-0 rounded-full border border-brand-border bg-brand-card object-cover object-top -scale-x-100"
      />
      <div>
        <p className="text-sm font-bold text-brand-muted">{greeting}, Champion!</p>
      </div>
    </section>
  );
}
