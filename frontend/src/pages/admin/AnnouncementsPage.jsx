import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Archive, CalendarDays, Eye, Megaphone, Pencil, Star, Trash2, Users, X } from "lucide-react";
import { api, mediaUrl } from "../../services/api";
import AnnouncementPreview from "../../components/announcements/AnnouncementPreview";
import Button from "../../ui/Button";
import Card from "../../ui/Card";
import Modal from "../../ui/Modal";

const statuses = ["all", "draft", "scheduled", "published", "expired", "archived"];
const inputClass = "mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary";

function registrationFields() {
  return [
    { key: "fullName", label: "Full name", type: "text", required: true },
    { key: "phone", label: "Phone number", type: "tel", required: true },
    { key: "email", label: "Email address", type: "email", required: false },
  ];
}

function emptyForm() {
  return {
    title: "",
    description: "",
    category: "General",
    flyerImage: "",
    displayType: "popup",
    eventDate: "",
    eventTime: "",
    venue: "",
    displayFrequency: "session",
    publicationStart: "",
    expiryDate: "",
    callToAction: {
      label: "",
      actionType: "none",
      url: "",
      whatsappNumber: "",
      whatsappMessage: "",
      registrationFields: [],
    },
  };
}

function toLocalDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

function toForm(announcement) {
  return {
    title: announcement.title || "",
    description: announcement.description || "",
    category: announcement.category || "General",
    flyerImage: announcement.flyerImage || "",
    displayType: announcement.displayType || "popup",
    eventDate: announcement.eventDate ? new Date(announcement.eventDate).toISOString().slice(0, 10) : "",
    eventTime: announcement.eventTime || "",
    venue: announcement.venue || "",
    displayFrequency: announcement.displayFrequency || "session",
    publicationStart: toLocalDateTime(announcement.publicationStart),
    expiryDate: toLocalDateTime(announcement.expiryDate),
    callToAction: {
      ...emptyForm().callToAction,
      ...announcement.callToAction,
      registrationFields: announcement.callToAction?.registrationFields || [],
    },
  };
}

function statusLabel(status) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function statusClass(status) {
  if (status === "published") return "border-green-500/30 bg-green-500/10 text-green-300";
  if (status === "scheduled") return "border-blue-500/30 bg-blue-500/10 text-blue-300";
  if (status === "expired" || status === "archived") return "border-brand-border bg-brand-card text-brand-muted";
  return "border-brand-primary/30 bg-brand-primary/10 text-brand-primary";
}

function toIsoDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [filter, setFilter] = useState("all");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [registrationView, setRegistrationView] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const formRef = useRef(null);

  const loadAnnouncements = useCallback(async () => {
    const { data } = await api("/admin/announcements");
    setAnnouncements(data || []);
  }, []);

  useEffect(() => {
    let active = true;
    api("/admin/announcements")
      .then(({ data }) => active && setAnnouncements(data || []))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const resetForm = () => {
    setForm(emptyForm());
    setEditingId("");
    setError("");
    setSuccess("");
  };

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const updateCallToAction = (event) => {
    const { name, value } = event.target;
    setForm((current) => {
      const callToAction = { ...current.callToAction, [name]: value };
      if (name === "actionType" && value === "internal_registration" && !callToAction.registrationFields.length) {
        callToAction.registrationFields = registrationFields();
      }
      return { ...current, callToAction };
    });
  };

  const updateRegistrationField = (index, key, value) => {
    setForm((current) => ({
      ...current,
      callToAction: {
        ...current.callToAction,
        registrationFields: current.callToAction.registrationFields.map((field, fieldIndex) =>
          fieldIndex === index ? { ...field, [key]: value } : field,
        ),
      },
    }));
  };

  const addQuestion = () => {
    setForm((current) => {
      if (current.callToAction.registrationFields.length >= 12) return current;
      let questionNumber = 1;
      while (current.callToAction.registrationFields.some((field) => field.key === `question_${questionNumber}`)) {
        questionNumber += 1;
      }
      const key = `question_${questionNumber}`;
      return {
        ...current,
        callToAction: {
          ...current.callToAction,
          registrationFields: [
            ...current.callToAction.registrationFields,
            { key, label: "", type: "text", required: false },
          ],
        },
      };
    });
  };

  const removeQuestion = (index) => {
    setForm((current) => ({
      ...current,
      callToAction: {
        ...current.callToAction,
        registrationFields: current.callToAction.registrationFields.filter((_, fieldIndex) => fieldIndex !== index),
      },
    }));
  };

  const uploadFlyer = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    const body = new FormData();
    body.append("file", file);
    try {
      const { data } = await api("/admin/media/site-flyer", { method: "POST", body });
      setForm((current) => ({ ...current, flyerImage: data.url }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUploading(false);
    }
  };

  const save = async (status) => {
    setError("");
    setSuccess("");
    if (!formRef.current?.reportValidity()) return;
    if (status === "scheduled" && !form.publicationStart) {
      setError("Choose a publication start date before scheduling.");
      return;
    }
    if (uploading) {
      setError("Wait for the flyer upload to finish before saving.");
      return;
    }

    const payload = {
      ...form,
      status,
      publicationStart: status === "published" ? null : toIsoDate(form.publicationStart),
      expiryDate: toIsoDate(form.expiryDate),
      eventDate: form.eventDate ? new Date(`${form.eventDate}T00:00:00.000Z`).toISOString() : null,
    };
    setSaving(true);
    try {
      await api(editingId ? `/admin/announcements/${editingId}` : "/admin/announcements", {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      resetForm();
      setSuccess(status === "draft" ? "Announcement saved as draft." : status === "scheduled" ? "Announcement scheduled." : "Announcement published.");
      await loadAnnouncements();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const editAnnouncement = (announcement) => {
    setForm(toForm(announcement));
    setEditingId(announcement._id);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const performAction = async (announcement, action, method = "PUT", body) => {
    setError("");
    setSuccess("");
    try {
      await api(`/admin/announcements/${announcement._id}/${action}`, {
        method,
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      await loadAnnouncements();
      setSuccess(action === "feature" ? (body.featured ? "Featured announcement updated." : "Announcement unfeatured.") : "Announcement updated.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const deleteAnnouncement = async (announcement) => {
    if (!window.confirm(`Delete "${announcement.title}" and all associated registrations? This cannot be undone.`)) return;
    setError("");
    try {
      await api(`/admin/announcements/${announcement._id}`, { method: "DELETE" });
      if (editingId === announcement._id) resetForm();
      await loadAnnouncements();
      setSuccess("Announcement and registrations deleted.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const viewRegistrations = async (announcement) => {
    setError("");
    try {
      const { data } = await api(`/admin/announcements/${announcement._id}/registrations`);
      setRegistrationView({ announcement, registrations: data || [] });
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const filteredAnnouncements = useMemo(
    () => filter === "all" ? announcements : announcements.filter((item) => item.status === filter),
    [announcements, filter],
  );
  const previewAnnouncement = {
    ...form,
    _id: editingId || "announcement-preview",
    featured: false,
    callToAction: form.callToAction,
  };

  return (
    <div className="mx-auto max-w-6xl">
      <p className="text-xs font-bold uppercase tracking-widest text-brand-primary">Content management</p>
      <h1 className="mt-2 text-3xl font-bold">Announcements</h1>
      <p className="mt-2 text-sm text-brand-muted">Create event pop-ups and banners, schedule publication, and review registrations.</p>
      {error && <p role="alert" className="mt-5 text-sm font-semibold text-red-400">{error}</p>}
      {success && <p role="status" className="mt-5 text-sm font-semibold text-green-400">{success}</p>}

      <Card className="mt-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold">{editingId ? "Edit announcement" : "Create announcement"}</h2>
            {editingId && <p className="mt-1 text-xs text-brand-muted">Choose Save as Draft, Publish Immediately or Schedule when you finish editing.</p>}
          </div>
          {editingId && <Button type="button" variant="secondary" size="sm" onClick={resetForm}><X className="h-4 w-4" />Cancel editing</Button>}
        </div>

        <form ref={formRef} onSubmit={(event) => { event.preventDefault(); save("draft"); }} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold sm:col-span-2">Announcement title *
            <input required maxLength={120} name="title" value={form.title} onChange={updateForm} className={inputClass} />
          </label>
          <label className="text-sm font-semibold">Category
            <input maxLength={80} name="category" value={form.category} onChange={updateForm} className={inputClass} />
          </label>
          <label className="text-sm font-semibold">Display type *
            <select name="displayType" value={form.displayType} onChange={updateForm} className={`${inputClass} capitalize`}>
              <option value="popup">Pop-up announcement</option>
              <option value="banner">Announcement banner</option>
            </select>
          </label>
          <label className="text-sm font-semibold sm:col-span-2">Description *
            <textarea required maxLength={5000} rows="4" name="description" value={form.description} onChange={updateForm} className={inputClass} />
          </label>
          <div className="sm:col-span-2">
            <label className="text-sm font-semibold">Flyer image
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={uploadFlyer} className={`${inputClass} text-sm file:mr-3 file:rounded-md file:border-0 file:bg-brand-primary file:px-3 file:py-2 file:font-semibold file:text-black`} />
              <span className="mt-1 block text-xs text-brand-muted">JPEG, PNG, WebP or GIF; maximum 8 MB.</span>
            </label>
            {uploading && <p role="status" className="mt-2 text-xs text-brand-muted">Uploading flyer...</p>}
            {form.flyerImage && <div className="mt-3 flex items-start gap-3"><img src={mediaUrl(form.flyerImage)} alt="Announcement flyer preview" className="max-h-44 max-w-full rounded-lg border border-brand-border object-contain" /><button type="button" aria-label="Remove flyer" onClick={() => setForm((current) => ({ ...current, flyerImage: "" }))} className="rounded-lg p-2 text-brand-muted hover:bg-brand-card hover:text-brand-white"><X className="h-4 w-4" /></button></div>}
          </div>
          <label className="text-sm font-semibold">Event date
            <input type="date" name="eventDate" value={form.eventDate} onChange={updateForm} className={inputClass} />
          </label>
          <label className="text-sm font-semibold">Event time
            <input maxLength={40} name="eventTime" value={form.eventTime} onChange={updateForm} placeholder="e.g. 10:00 AM" className={inputClass} />
          </label>
          <label className="text-sm font-semibold sm:col-span-2">Venue
            <input maxLength={200} name="venue" value={form.venue} onChange={updateForm} className={inputClass} />
          </label>
          {form.displayType === "popup" && (
            <label className="text-sm font-semibold sm:col-span-2">Pop-up frequency
              <select name="displayFrequency" value={form.displayFrequency} onChange={updateForm} className={inputClass}>
                <option value="session">Once per browsing session</option>
                <option value="24hours">Once every 24 hours</option>
                <option value="persistent">Once per visitor until dismissed</option>
                <option value="visit">Every new visit</option>
              </select>
            </label>
          )}

          <div className="sm:col-span-2">
            <h3 className="text-base font-bold">Call-to-action button</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold">Action type
                <select name="actionType" value={form.callToAction.actionType} onChange={updateCallToAction} className={inputClass}>
                  <option value="none">No button</option>
                  <option value="internal_registration">Internal registration form</option>
                  <option value="internal_details">Announcement details page</option>
                  <option value="external">External website</option>
                  <option value="whatsapp">WhatsApp conversation</option>
                </select>
              </label>
              {form.callToAction.actionType !== "none" && (
                <label className="text-sm font-semibold">Button label *
                  <input required maxLength={40} name="label" value={form.callToAction.label} onChange={updateCallToAction} placeholder="e.g. Register Now" className={inputClass} />
                </label>
              )}
              {form.callToAction.actionType === "external" && (
                <label className="text-sm font-semibold sm:col-span-2">Destination URL *
                  <input required type="url" name="url" value={form.callToAction.url} onChange={updateCallToAction} placeholder="https://" className={inputClass} />
                </label>
              )}
              {form.callToAction.actionType === "whatsapp" && (
                <>
                  <label className="text-sm font-semibold">WhatsApp number *
                    <input required type="tel" name="whatsappNumber" value={form.callToAction.whatsappNumber} onChange={updateCallToAction} placeholder="+2348012345678" className={inputClass} />
                  </label>
                  <label className="text-sm font-semibold sm:col-span-2">Pre-filled message
                    <textarea maxLength={500} rows="2" name="whatsappMessage" value={form.callToAction.whatsappMessage} onChange={updateCallToAction} className={inputClass} />
                  </label>
                </>
              )}
              {form.callToAction.actionType === "internal_registration" && (
                <div className="space-y-3 sm:col-span-2">
                  <p className="text-xs text-brand-muted">Full name and phone number are always included. Add event-specific questions as needed.</p>
                  {form.callToAction.registrationFields.map((field, index) => (
                    <div key={field.key} className="grid gap-3 rounded-xl border border-brand-border bg-brand-background p-3 sm:grid-cols-[1fr_150px_auto_auto] sm:items-end">
                      <label className="text-xs font-semibold">{["fullName", "phone", "email"].includes(field.key) ? "Field label" : "Question label"}
                        <input required maxLength={80} value={field.label} onChange={(event) => updateRegistrationField(index, "label", event.target.value)} className="mt-1 w-full rounded-lg border border-brand-border bg-brand-surface px-3 py-2" />
                      </label>
                      <label className="text-xs font-semibold">Answer type
                        <select disabled={["fullName", "phone", "email"].includes(field.key)} value={field.type} onChange={(event) => updateRegistrationField(index, "type", event.target.value)} className="mt-1 w-full rounded-lg border border-brand-border bg-brand-surface px-3 py-2 disabled:opacity-60">
                          <option value="text">Short text</option><option value="email">Email</option><option value="tel">Phone</option><option value="textarea">Long text</option>
                        </select>
                      </label>
                      <label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={field.required} onChange={(event) => updateRegistrationField(index, "required", event.target.checked)} />Required</label>
                      {!["fullName", "phone"].includes(field.key) && <button type="button" onClick={() => removeQuestion(index)} aria-label={`Remove ${field.label || "question"}`} className="rounded-lg p-2 text-brand-muted hover:bg-brand-card hover:text-red-400"><X className="h-4 w-4" /></button>}
                    </div>
                  ))}
                  <Button type="button" variant="secondary" size="sm" onClick={addQuestion} disabled={form.callToAction.registrationFields.length >= 12}>Add a question</Button>
                </div>
              )}
            </div>
          </div>

          <div className="sm:col-span-2">
            <h3 className="text-base font-bold">Publishing schedule</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold">Publication start date and time
                <input type="datetime-local" name="publicationStart" value={form.publicationStart} onChange={updateForm} className={inputClass} />
              </label>
              <label className="text-sm font-semibold">Expiry date and time
                <input type="datetime-local" name="expiryDate" value={form.expiryDate} onChange={updateForm} className={inputClass} />
              </label>
              <p className="text-xs text-brand-muted sm:col-span-2">Times use this browser’s local timezone. A scheduled announcement remains hidden until its start date and expires automatically.</p>
            </div>
          </div>

          {error && <p role="alert" className="text-sm font-semibold text-red-400 sm:col-span-2">{error}</p>}
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <Button type="button" variant="secondary" onClick={() => setPreviewOpen(true)} disabled={!form.title || !form.description}><Eye className="h-4 w-4" />Preview</Button>
            <Button type="button" variant="secondary" loading={saving} disabled={uploading} onClick={() => save("draft")}>Save as Draft</Button>
            <Button type="button" loading={saving} disabled={uploading} onClick={() => save("published")}>Publish Immediately</Button>
            <Button type="button" variant="outline" loading={saving} disabled={uploading} onClick={() => save("scheduled")}><CalendarDays className="h-4 w-4" />Schedule Publication</Button>
          </div>
        </form>
      </Card>

      <section className="mt-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-xl font-bold">Manage announcements</h2>
          <label className="text-sm font-semibold">Filter
            <select value={filter} onChange={(event) => setFilter(event.target.value)} className="ml-2 rounded-lg border border-brand-border bg-brand-surface px-3 py-2">
              {statuses.map((status) => <option key={status} value={status}>{status === "all" ? "All announcements" : statusLabel(status)}</option>)}
            </select>
          </label>
        </div>
        {loading ? <p className="mt-4 text-sm text-brand-muted">Loading announcements...</p> : filteredAnnouncements.length ? (
          <div className="mt-4 space-y-3">
            {filteredAnnouncements.map((announcement) => (
              <Card key={announcement._id} className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-start gap-3">
                  {announcement.flyerImage ? <img src={mediaUrl(announcement.flyerImage)} alt="" className="h-16 w-20 shrink-0 rounded-lg border border-brand-border object-cover" /> : <span className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-background text-brand-primary"><Megaphone className="h-6 w-6" /></span>}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold">{announcement.title}</h3>
                      {announcement.featured && <span className="inline-flex items-center gap-1 text-xs text-brand-primary"><Star className="h-3 w-3 fill-current" />Featured</span>}
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-brand-muted">{announcement.description}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <span className={`rounded-full border px-2 py-1 ${statusClass(announcement.status)}`}>{statusLabel(announcement.status)}</span>
                      <span className="rounded-full border border-brand-border px-2 py-1 capitalize text-brand-muted">{announcement.displayType}</span>
                      {announcement.publicationStart && <span className="text-brand-muted">{announcement.status === "scheduled" ? "Starts" : "Start"}: {new Date(announcement.publicationStart).toLocaleString()}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {(announcement.status === "draft" || announcement.status === "archived") && <Button type="button" size="sm" onClick={() => performAction(announcement, "publish")}>Publish</Button>}
                  {(announcement.status === "published" || announcement.status === "scheduled") && <Button type="button" size="sm" variant="secondary" onClick={() => performAction(announcement, "unpublish")}>Unpublish</Button>}
                  {["published", "scheduled"].includes(announcement.status) && <Button type="button" size="sm" variant="secondary" onClick={() => performAction(announcement, "feature", "PUT", { featured: !announcement.featured })}><Star className="h-4 w-4" />{announcement.featured ? "Unfeature" : "Feature"}</Button>}
                  {announcement.callToAction?.actionType === "internal_registration" && <Button type="button" size="sm" variant="secondary" onClick={() => viewRegistrations(announcement)}><Users className="h-4 w-4" />Registrations</Button>}
                  <Button type="button" size="sm" variant="secondary" onClick={() => editAnnouncement(announcement)}><Pencil className="h-4 w-4" />Edit</Button>
                  {announcement.status !== "archived" && <Button type="button" size="sm" variant="secondary" onClick={() => performAction(announcement, "archive")}><Archive className="h-4 w-4" />Archive</Button>}
                  <Button type="button" size="sm" variant="secondary" onClick={() => deleteAnnouncement(announcement)} aria-label={`Delete ${announcement.title}`}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </Card>
            ))}
          </div>
        ) : <Card className="mt-4"><p className="text-sm text-brand-muted">No announcements match this filter.</p></Card>}
      </section>

      <Modal isOpen={previewOpen} onClose={() => setPreviewOpen(false)} title="Announcement preview" size="xl">
        <div className="mb-4 flex justify-center gap-2">
          <Button type="button" size="sm" variant={previewDevice === "mobile" ? "primary" : "secondary"} onClick={() => setPreviewDevice("mobile")}>Mobile</Button>
          <Button type="button" size="sm" variant={previewDevice === "desktop" ? "primary" : "secondary"} onClick={() => setPreviewDevice("desktop")}>Desktop</Button>
        </div>
        <AnnouncementPreview announcement={previewAnnouncement} device={previewDevice} />
      </Modal>

      <Modal
        isOpen={Boolean(registrationView)}
        onClose={() => setRegistrationView(null)}
        title={`Registrations${registrationView ? ` — ${registrationView.announcement.title}` : ""}`}
        size="xl"
      >
        {registrationView && (
          <div>
            <p className="mb-4 text-sm text-brand-muted">{registrationView.registrations.length} registration(s)</p>
            {registrationView.registrations.length ? (
              <div className="space-y-3">
                {registrationView.registrations.map((registration) => (
                  <Card key={registration._id}>
                    <div className="flex flex-wrap justify-between gap-2">
                      <h3 className="font-bold">{registration.fullName || "Registration"}</h3>
                      <time className="text-xs text-brand-muted">{new Date(registration.createdAt).toLocaleString()}</time>
                    </div>
                    <p className="mt-1 text-sm text-brand-muted">{registration.phone}{registration.email ? ` · ${registration.email}` : ""}</p>
                    <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                      {Object.entries(registration.answers || {})
                        .filter(([key, value]) => !["fullName", "phone", "email"].includes(key) && value)
                        .map(([key, value]) => <div key={key}><dt className="text-xs font-semibold text-brand-muted">{registration.fieldLabels?.[key] || key}</dt><dd className="text-sm">{value}</dd></div>)}
                    </dl>
                  </Card>
                ))}
              </div>
            ) : <p className="rounded-xl border border-brand-border p-4 text-sm text-brand-muted">No registrations yet.</p>}
          </div>
        )}
      </Modal>
    </div>
  );
}
