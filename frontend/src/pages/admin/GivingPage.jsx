import { useEffect, useState } from "react";
import Card from "../../ui/Card";
import Button from "../../ui/Button";
import { api, mediaUrl } from "../../services/api";

const emptyAccount = {
  bankName: "",
  accountName: "",
  accountNumber: "",
  currency: "NGN",
  logoUrl: "",
};

const emptyForm = {
  accounts: [{ ...emptyAccount }],
  instructions: "",
};

function toForm(data) {
  return {
    accounts: data.accounts?.length
      ? data.accounts.map((account) => ({ ...account }))
      : [
          {
            bankName: data.bankName || "",
            accountName: data.accountName || "",
            accountNumber: data.accountNumber || "",
            currency: data.currency || "NGN",
            logoUrl: data.logoUrl || "",
          },
        ],
    instructions: data.instructions || "",
  };
}

export default function GivingPage() {
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAccount, setUploadingAccount] = useState(null);
  const [logoFilenames, setLogoFilenames] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    api("/admin/giving-settings")
      .then(({ data }) => {
        if (active) setForm(toForm(data));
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

  const update = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const updateAccount = (index, field, value) => {
    setForm((current) => ({
      ...current,
      accounts: current.accounts.map((account, accountIndex) =>
        accountIndex === index ? { ...account, [field]: value } : account,
      ),
    }));
  };

  const uploadLogo = async (index, event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadingAccount(index);
    setError("");
    setSuccess("");
    const body = new FormData();
    body.append("file", file);
    try {
      const { data } = await api("/admin/media/giving-logo", {
        method: "POST",
        body,
      });
      updateAccount(index, "logoUrl", data.url);
      setLogoFilenames((current) => ({ ...current, [index]: data.filename }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUploadingAccount(null);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const result = await api("/admin/giving-settings", {
        method: "PUT",
        body: JSON.stringify({
          ...form,
          accounts: form.accounts,
        }),
      });
      setForm(toForm(result.data));
      setSuccess("Giving details updated.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <p role="status" className="text-sm font-medium text-brand-muted">
        Loading giving details...
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mt-2 text-3xl font-bold">Giving Modal Details</h1>
      <p className="mt-2 text-sm font-medium text-brand-muted">
        Update the account information and instructions shown on the public
        website.
      </p>

      <Card className="mt-6">
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-4 sm:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-bold">Bank accounts</h2>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={form.accounts.length >= 10}
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    accounts: [...current.accounts, { ...emptyAccount }],
                  }))
                }
              >
                Add account
              </Button>
            </div>
            {form.accounts.map((account, index) => (
              <Card key={index} className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-3 sm:col-span-2">
                  <h3 className="text-sm font-bold">Account {index + 1}</h3>
                  {form.accounts.length > 1 && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={uploadingAccount !== null}
                      onClick={() => {
                        setForm((current) => ({
                          ...current,
                          accounts: current.accounts.filter(
                            (_, accountIndex) => accountIndex !== index,
                          ),
                        }));
                        setLogoFilenames((current) => {
                          const filenames = {};
                          Object.entries(current).forEach(
                            ([accountIndex, filename]) => {
                              const numericIndex = Number(accountIndex);
                              if (numericIndex < index)
                                filenames[numericIndex] = filename;
                              if (numericIndex > index)
                                filenames[numericIndex - 1] = filename;
                            },
                          );
                          return filenames;
                        });
                      }}
                    >
                      Remove
                    </Button>
                  )}
                </div>
                <label className="block text-sm font-semibold">
                  Bank name *
                  <input
                    required
                    maxLength={120}
                    value={account.bankName}
                    onChange={(event) =>
                      updateAccount(index, "bankName", event.target.value)
                    }
                    className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
                  />
                </label>
                <label className="block text-sm font-semibold">
                  Currency code *
                  <input
                    required
                    pattern="[A-Za-z]{3}"
                    maxLength={3}
                    value={account.currency}
                    onChange={(event) =>
                      updateAccount(index, "currency", event.target.value)
                    }
                    placeholder="NGN"
                    className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
                  />
                </label>
                <label className="block text-sm font-semibold sm:col-span-2">
                  Account name *
                  <input
                    required
                    maxLength={120}
                    value={account.accountName}
                    onChange={(event) =>
                      updateAccount(index, "accountName", event.target.value)
                    }
                    className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
                  />
                </label>
                <label className="block text-sm font-semibold sm:col-span-2">
                  Account number *
                  <input
                    required
                    maxLength={50}
                    value={account.accountNumber}
                    onChange={(event) =>
                      updateAccount(index, "accountNumber", event.target.value)
                    }
                    className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
                  />
                </label>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold">
                    Bank logo (optional)
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(event) => uploadLogo(index, event)}
                      className="mt-2 block w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-brand-primary file:px-3 file:py-2 file:font-semibold file:text-black"
                    />
                    <span className="mt-1 block text-xs font-normal text-brand-muted">
                      JPEG, PNG, WebP or GIF; maximum 8 MB. If omitted, the
                      website uses the default bank icon.
                    </span>
                  </label>
                  {uploadingAccount === index && (
                    <p role="status" className="mt-2 text-xs text-brand-muted">
                      Uploading bank logo...
                    </p>
                  )}
                  {logoFilenames[index] && (
                    <p className="mt-2 text-xs text-brand-muted">
                      Uploaded: {logoFilenames[index]}
                    </p>
                  )}
                  {account.logoUrl && (
                    <div className="mt-3 flex items-center gap-3">
                      <img
                        src={mediaUrl(account.logoUrl)}
                        alt={`${account.bankName || "Bank"} logo preview`}
                        className="h-12 w-12 rounded-full border border-brand-border bg-white object-contain p-1"
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          updateAccount(index, "logoUrl", "");
                          setLogoFilenames((current) => ({
                            ...current,
                            [index]: "",
                          }));
                        }}
                      >
                        Remove logo
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
            <p className="text-xs text-brand-muted">
              Add up to 10 accounts. Each published account will be shown on the
              giving page.
            </p>
          </div>
          <label className="block text-sm font-semibold sm:col-span-2">
            Giving instructions
            <textarea
              rows="3"
              maxLength={1000}
              name="instructions"
              value={form.instructions}
              onChange={update}
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
            />
          </label>
          {error && (
            <p
              role="alert"
              className="text-sm font-semibold text-red-500 sm:col-span-2"
            >
              {error}
            </p>
          )}
          {success && (
            <p
              role="status"
              className="text-sm font-semibold text-green-500 sm:col-span-2"
            >
              {success}
            </p>
          )}
          <div className="sm:col-span-2">
            <Button
              type="submit"
              loading={saving}
              disabled={uploadingAccount !== null}
            >
              Save giving details
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
