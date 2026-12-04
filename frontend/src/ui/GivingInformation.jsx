import { useEffect, useState } from "react";
import { Building2, Check, Copy } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { api, mediaUrl } from "../services/api";

export default function GivingInformation() {
  const [giving, setGiving] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copyState, setCopyState] = useState({ copiedIndex: null, error: "" });

  useEffect(() => {
    let active = true;
    api("/public/giving")
      .then(({ data }) => {
        if (active) setGiving(data);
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

  const copyAccountNumber = async (accountNumber, index) => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopyState({ copiedIndex: index, error: "" });
      window.setTimeout(() => setCopyState({ copiedIndex: null, error: "" }), 2000);
    } catch (error) {
      console.error("Could not copy the bank account number:", error);
      setCopyState({
        copiedIndex: null,
        error: "Copy failed. Please select and copy the number.",
      });
    }
  };
  const accounts = giving?.accounts?.length ? giving.accounts : giving ? [giving] : [];

  return (
    <div className="overflow-hidden rounded-2xl border border-brand-border bg-brand-card">
      <div className="bg-gradient-to-r from-[#4a174f] to-[#672779] px-5 py-6 text-center text-white">
        <BrandLogo className="mx-auto h-14 w-[210px]" />
        <p className="mt-1 text-sm font-medium text-white/75">
          Bank Account Details
        </p>
      </div>
      {loading ? (
        <p
          role="status"
          className="p-6 text-center text-sm font-medium text-brand-muted"
        >
          Loading giving details...
        </p>
      ) : error ? (
        <p
          role="alert"
          className="p-6 text-center text-sm font-semibold text-red-500"
        >
          Giving details could not be loaded. Please try again later.
        </p>
      ) : (
        giving && (
          <div className="space-y-4 p-5">
            {accounts.map((account, index) => (
              <div key={`${account.bankName}-${account.accountNumber}-${index}`} className="flex items-center gap-4 rounded-xl border border-brand-border bg-brand-surface p-4">
                {account.logoUrl ? (
                  <img src={mediaUrl(account.logoUrl)} alt={`${account.bankName} logo`} className="h-10 w-10 shrink-0 rounded-full border border-brand-border bg-white p-1.5 object-contain" />
                ) : account.bankName?.trim().toLowerCase() === "access bank" ? (
                  <img src="/images/brand/access-bank.ico" alt="Access Bank logo" className="h-10 w-10 shrink-0 rounded-full bg-white p-1.5 object-contain" />
                ) : (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary">
                    <Building2 className="h-5 w-5" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-brand-white">{account.bankName}</p>
                  <p className="mt-1 wrap-break-word text-xs font-semibold text-brand-muted">{account.accountName}</p>
                  <p className="mt-1 break-all font-mono text-lg font-bold tracking-wider text-brand-white">{account.accountNumber}</p>
                  <p className="text-xs font-medium text-brand-muted">
                    {account.currency === "NGN" ? "Naira (NGN) Account" : `${account.currency} Account`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyAccountNumber(account.accountNumber, index)}
                  aria-label={copyState.copiedIndex === index ? "Account number copied" : `Copy ${account.bankName} account number`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-brand-muted transition hover:bg-brand-card hover:text-brand-white"
                >
                  {copyState.copiedIndex === index ? <Check className="h-5 w-5 text-green-500" /> : <Copy className="h-5 w-5" />}
                </button>
              </div>
            ))}
            {giving.instructions && (
              <p className="whitespace-pre-wrap rounded-xl border border-brand-border bg-brand-surface p-4 text-sm font-medium text-brand-muted">
                {giving.instructions}
              </p>
            )}
            {giving.approvedChannels?.length > 0 && (
              <div className="rounded-xl border border-brand-border bg-brand-surface p-4">
                <h4 className="text-sm font-bold text-brand-white">
                  Other approved ways to give
                </h4>
                <ul className="mt-2 list-inside list-disc space-y-1 text-sm font-medium text-brand-muted">
                  {giving.approvedChannels.map((channel) => (
                    <li key={channel}>{channel}</li>
                  ))}
                </ul>
              </div>
            )}
            <p
              role="status"
              className="text-center text-xs font-medium text-brand-muted"
            >
              {copyState.error ||
                (copyState.copiedIndex !== null
                  ? "Account number copied."
                  : "Tap a copy icon to copy an account number.")}
            </p>
          </div>
        )
      )}
    </div>
  );
}
