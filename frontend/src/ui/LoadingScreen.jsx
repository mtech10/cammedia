import logo from "../../public/favicon.png";

export default function LoadingScreen() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Champions Arising Ministry"
      className="fixed inset-0 z-100 flex flex-col items-center justify-center bg-[#08090d] text-white"
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        <span
          className="loading-ring absolute inset-0 rounded-full"
          aria-hidden="true"
        />
        <span className="loading-core flex h-14 w-14 items-center justify-center rounded-full border border-brand-primary/50 bg-brand-surface">
          <span
            className="loading-ring absolute inset-100 rounded-full"
            aria-hidden="true"
          />
          <span className="loading-core flex h-10 w-10 items-center justify-center rounded-full border border-brand-primary/50 bg-brand-surface">
            <span
              className="loading-ring absolute inset-0 rounded-full"
              aria-hidden="true"
            />
            <img src={logo} alt="Champions Logo" width="150" />
          </span>
        </span>
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-brand-muted">
        Champions Arising Ministry
      </p>
      <span className="mt-4 h-1 w-20 overflow-hidden rounded-full bg-white/10">
        <span className="loading-progress block h-full rounded-full bg-brand-primary" />
      </span>
    </div>
  );
}
