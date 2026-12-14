import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Pencil, Radio, Trash2 } from "lucide-react";
import Card from "../../ui/Card";
import Button from "../../ui/Button";
import { api, mediaUrl } from "../../services/api";

const emptyForm = {
  title: "",
  startsAt: "",
  endsAt: "",
  location: "",
  description: "",
  livestreamUrl: "",
  telegramLiveUrl: "",
  thumbnailUrl: "",
};

function toLocalDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [thumbnailFilename, setThumbnailFilename] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchEvents = useCallback(async () => {
    const result = await api("/admin/events");
    return result.data || [];
  }, []);

  useEffect(() => {
    let active = true;
    fetchEvents()
      .then((data) => {
        if (active) {
          setEvents(data);
          setError("");
        }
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
  }, [fetchEvents]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setThumbnailFilename("");
    setSuccess("");
  };

  const uploadThumbnail = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadingThumbnail(true);
    setError("");
    setSuccess("");
    const body = new FormData();
    body.append("file", file);
    try {
      const { data } = await api("/admin/media/event-thumbnail", {
        method: "POST",
        body,
      });
      setForm((current) => ({ ...current, thumbnailUrl: data.url }));
      setThumbnailFilename(data.filename);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUploadingThumbnail(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    const payload = {
      ...form,
      startsAt: new Date(form.startsAt).toISOString(),
      endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null,
    };

    try {
      const endpoint = editingId
        ? `/admin/events/${editingId}`
        : "/admin/events";
      await api(endpoint, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      resetForm();
      setSuccess(editingId ? "Service updated." : "Service created.");
      setEvents(await fetchEvents());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const editEvent = (service) => {
    setForm({
      title: service.title || "",
      startsAt: toLocalDateTime(service.startsAt),
      endsAt: toLocalDateTime(service.endsAt),
      location: service.location || "",
      description: service.description || "",
      livestreamUrl: service.livestreamUrl || "",
      telegramLiveUrl: service.telegramLiveUrl || "",
      thumbnailUrl: service.thumbnailUrl || "",
    });
    setThumbnailFilename("");
    setEditingId(service._id);
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteEvent = async (service) => {
    if (
      !window.confirm(
        `Delete "${service.title}"? This will remove its service and livestream link.`,
      )
    )
      return;
    setError("");
    try {
      await api(`/admin/events/${service._id}`, { method: "DELETE" });
      setEvents((current) =>
        current.filter((item) => item._id !== service._id),
      );
      if (editingId === service._id) resetForm();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mt-2 text-3xl font-bold">Services &amp; Livestreams</h1>
      <p className="mt-2 text-sm font-medium text-brand-muted">
        Add a YouTube video stream and/or a Telegram audio link.
      </p>

      <Card className="mt-6">
        <h2 className="text-lg font-bold">
          {editingId ? "Edit service" : "Add a service"}
        </h2>
        <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold sm:col-span-2">
            Service name *
            <input
              required
              maxLength={120}
              value={form.title}
              onChange={(event) =>
                setForm({ ...form, title: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
            />
          </label>
          <label className="block text-sm font-semibold">
            Date and time *
            <input
              required
              type="datetime-local"
              value={form.startsAt}
              onChange={(event) =>
                setForm({ ...form, startsAt: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
            />
          </label>
          <label className="block text-sm font-semibold">
            Ends at
            <input
              type="datetime-local"
              value={form.endsAt}
              onChange={(event) =>
                setForm({ ...form, endsAt: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
            />
          </label>
          <label className="block text-sm font-semibold">
            Location
            <input
              value={form.location}
              onChange={(event) =>
                setForm({ ...form, location: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
            />
          </label>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold">
              Service thumbnail
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={uploadThumbnail}
                className="mt-2 block w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-brand-primary file:px-3 file:py-2 file:font-semibold file:text-black"
              />
              <span className="mt-1 block text-xs font-medium text-brand-muted">
                JPEG, PNG, WebP or GIF; maximum 8 MB.
              </span>
            </label>
            {uploadingThumbnail && (
              <p role="status" className="mt-2 text-xs text-brand-muted">
                Uploading thumbnail...
              </p>
            )}
            {thumbnailFilename && (
              <p className="mt-2 text-xs text-brand-muted">
                Uploaded: {thumbnailFilename}
              </p>
            )}
            {form.thumbnailUrl && (
              <img
                src={mediaUrl(form.thumbnailUrl)}
                alt="Service thumbnail preview"
                className="mt-3 aspect-video max-h-48 rounded-lg border border-brand-border object-cover"
              />
            )}
          </div>
          <label className="block text-sm font-semibold sm:col-span-2">
            YouTube livestream or video URL
            <input
              type="url"
              placeholder="https://www.youtube.com/live/VIDEO_ID"
              value={form.livestreamUrl}
              onChange={(event) =>
                setForm({ ...form, livestreamUrl: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
            />
            <span className="mt-1 block text-xs font-medium text-brand-muted">
              Paste a YouTube watch, live, or youtu.be video link for in-page
              playback.
            </span>
          </label>
          <label className="block text-sm font-semibold sm:col-span-2">
            Telegram live audio link
            <input
              type="url"
              placeholder="https://t.me/yourchannel"
              value={form.telegramLiveUrl}
              onChange={(event) =>
                setForm({ ...form, telegramLiveUrl: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 font-medium outline-none focus:border-brand-primary"
            />
            <span className="mt-1 block text-xs font-medium text-brand-muted">
              Add a public Telegram channel or group link. Visitors can open it
              in Telegram to listen.
            </span>
          </label>
          <label className="block text-sm font-semibold sm:col-span-2">
            Description
            <textarea
              rows="3"
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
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
          <div className="flex gap-3 sm:col-span-2">
            <Button
              type="submit"
              loading={saving}
              disabled={uploadingThumbnail}
            >
              {editingId ? "Save changes" : "Add service"}
            </Button>
            {editingId && (
              <Button type="button" variant="secondary" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </Card>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Services</h2>
        {loading ? (
          <p className="mt-4 text-sm font-medium text-brand-muted">
            Loading services...
          </p>
        ) : events.length ? (
          <div className="mt-4 space-y-3">
            {events.map((service) => (
              <Card
                key={service._id}
                className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <h3 className="truncate font-bold">{service.title}</h3>
                  <p className="mt-1 flex items-center gap-2 text-sm font-medium text-brand-muted">
                    <CalendarDays className="h-4 w-4 shrink-0" />
                    {new Date(service.startsAt).toLocaleString()}
                  </p>
                  {service.livestreamUrl && (
                    <p className="mt-1 flex items-center gap-2 truncate text-xs font-medium text-brand-muted">
                      <Radio className="h-4 w-4 shrink-0" />
                      YouTube: {service.livestreamUrl}
                    </p>
                  )}
                  {service.telegramLiveUrl && (
                    <p className="mt-1 flex items-center gap-2 truncate text-xs font-medium text-brand-muted">
                      <Radio className="h-4 w-4 shrink-0" />
                      Telegram: {service.telegramLiveUrl}
                    </p>
                  )}
                  {!service.livestreamUrl && !service.telegramLiveUrl && (
                    <p className="mt-1 text-xs font-medium text-brand-muted">
                      No livestream link added
                    </p>
                  )}
                </div>
                {service.thumbnailUrl && (
                  <img
                    src={mediaUrl(service.thumbnailUrl)}
                    alt={`${service.title} thumbnail`}
                    className="order-first aspect-video w-full rounded-lg object-cover sm:order-none sm:w-36"
                  />
                )}
                <div className="flex shrink-0 gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => editEvent(service)}
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => deleteEvent(service)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="mt-4">
            <p className="text-sm font-medium text-brand-muted">
              No services have been added yet.
            </p>
          </Card>
        )}
      </section>
    </div>
  );
}
