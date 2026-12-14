import { useCallback, useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { api, isTelegramUrl, mediaUrl } from "../../services/api";
import Button from "../../ui/Button";
import Card from "../../ui/Card";

const emptyForm = {
  title: "",
  preacher: "",
  topic: "",
  description: "",
  preachedAt: "",
  coverUrl: "",
  audioUrl: "",
  featured: false,
  published: true,
};

function toLocalDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export default function MessagesAdminPage() {
  const [messages, setMessages] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState({
    coverUrl: "",
    audioUrl: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchMessages = useCallback(async () => {
    const result = await api("/admin/messages");
    return result.data || [];
  }, []);

  useEffect(() => {
    let active = true;
    fetchMessages()
      .then((data) => active && setMessages(data))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [fetchMessages]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setUploadedFiles({ coverUrl: "", audioUrl: "" });
    setSuccess("");
  };

  const uploadFile = async (field, kind, event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(field);
    setError("");
    setSuccess("");
    const body = new FormData();
    body.append("file", file);
    try {
      const { data } = await api(`/admin/media/${kind}`, {
        method: "POST",
        body,
      });
      setForm((current) => ({ ...current, [field]: data.url }));
      setUploadedFiles((current) => ({ ...current, [field]: data.filename }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUploading("");
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      ...form,
      preachedAt: form.preachedAt
        ? new Date(form.preachedAt).toISOString()
        : null,
    };
    try {
      await api(
        editingId ? `/admin/messages/${editingId}` : "/admin/messages",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify(payload),
        },
      );
      resetForm();
      setMessages(await fetchMessages());
      setSuccess(editingId ? "Message updated." : "Message added.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const editMessage = (message) => {
    const existingAudioUrl = isTelegramUrl(message.audioUrl)
      ? ""
      : message.audioUrl || "";
    setForm({
      title: message.title || "",
      preacher: message.preacher || "",
      topic: message.topic || "",
      description: message.description || "",
      preachedAt: toLocalDateTime(message.preachedAt),
      coverUrl: message.coverUrl || "",
      audioUrl: existingAudioUrl,
      featured: Boolean(message.featured),
      published: Boolean(message.published),
    });
    setUploadedFiles({ coverUrl: "", audioUrl: "" });
    setEditingId(message._id);
    setError("");
    setSuccess(
      isTelegramUrl(message.audioUrl)
        ? "Telegram links cannot be played as sermon audio. Upload an audio file to replace the old link."
        : "",
    );
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteMessage = async (message) => {
    if (!window.confirm(`Delete "${message.title}"? This cannot be undone.`))
      return;
    setError("");
    try {
      await api(`/admin/messages/${message._id}`, { method: "DELETE" });
      setMessages((current) =>
        current.filter((item) => item._id !== message._id),
      );
      if (editingId === message._id) resetForm();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mt-2 text-3xl font-bold">Messages</h1>
      <p className="mt-2 text-sm text-brand-muted">
        Upload a flyer image and sermon audio file from your device. Telegram
        post links are not direct audio sources.
      </p>

      <Card className="mt-6">
        <h2 className="text-lg font-bold">
          {editingId ? "Edit message" : "Add a message"}
        </h2>
        <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">
            Title *
            <input
              required
              maxLength={200}
              value={form.title}
              onChange={(event) =>
                setForm({ ...form, title: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary"
            />
          </label>
          <label className="text-sm font-semibold">
            Preacher *
            <input
              required
              maxLength={120}
              value={form.preacher}
              onChange={(event) =>
                setForm({ ...form, preacher: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary"
            />
          </label>
          <label className="text-sm font-semibold">
            Topic
            <input
              maxLength={120}
              value={form.topic}
              onChange={(event) =>
                setForm({ ...form, topic: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary"
            />
          </label>
          <label className="text-sm font-semibold">
            Preached on
            <input
              type="datetime-local"
              value={form.preachedAt}
              onChange={(event) =>
                setForm({ ...form, preachedAt: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary"
            />
          </label>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold">
              Flyer image
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(event) => uploadFile("coverUrl", "image", event)}
                className="mt-2 block w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-brand-primary file:px-3 file:py-2 file:font-semibold file:text-black"
              />
              <span className="mt-1 block text-xs font-normal text-brand-muted">
                JPEG, PNG, WebP or GIF; maximum 8 MB.
              </span>
            </label>
            {uploading === "coverUrl" && (
              <p role="status" className="mt-2 text-xs text-brand-muted">
                Uploading flyer...
              </p>
            )}
            {uploadedFiles.coverUrl && (
              <p className="mt-2 text-xs text-brand-muted">
                Uploaded: {uploadedFiles.coverUrl}
              </p>
            )}
            {form.coverUrl && (
              <img
                src={mediaUrl(form.coverUrl)}
                alt="Message flyer preview"
                className="mt-3 h-32 w-32 rounded-lg border border-brand-border object-cover"
              />
            )}
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold">
              Sermon audio
              <input
                type="file"
                accept="audio/mpeg,audio/mp4,audio/wav,audio/x-wav,audio/ogg,.mp3,.m4a,.wav,.ogg"
                onChange={(event) => uploadFile("audioUrl", "audio", event)}
                className="mt-2 block w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-brand-primary file:px-3 file:py-2 file:font-semibold file:text-black"
              />
              <span className="mt-1 block text-xs font-normal text-brand-muted">
                MP3, M4A, WAV or OGG; maximum 100 MB. Select the actual audio
                file, not a Telegram channel/post link.
              </span>
            </label>
            {uploading === "audioUrl" && (
              <p role="status" className="mt-2 text-xs text-brand-muted">
                Uploading audio...
              </p>
            )}
            {uploadedFiles.audioUrl && (
              <p className="mt-2 text-xs text-brand-muted">
                Uploaded: {uploadedFiles.audioUrl}
              </p>
            )}
            {form.audioUrl && (
              <audio
                controls
                preload="metadata"
                src={mediaUrl(form.audioUrl)}
                className="mt-3 w-full"
              />
            )}
          </div>
          <label className="text-sm font-semibold sm:col-span-2">
            Description
            <textarea
              rows="3"
              maxLength={2000}
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              className="mt-2 w-full rounded-lg border border-brand-border bg-brand-background px-3 py-2.5 outline-none focus:border-brand-primary"
            />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) =>
                setForm({ ...form, featured: event.target.checked })
              }
            />
            Feature on homepage
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(event) =>
                setForm({ ...form, published: event.target.checked })
              }
            />
            Published
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-400 sm:col-span-2">
              {error}
            </p>
          )}
          {success && (
            <p role="status" className="text-sm text-green-500 sm:col-span-2">
              {success}
            </p>
          )}
          <div className="flex gap-3 sm:col-span-2">
            <Button
              type="submit"
              loading={saving}
              disabled={Boolean(uploading)}
            >
              {editingId ? "Save changes" : "Add message"}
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
        <h2 className="text-xl font-bold">Messages</h2>
        {loading ? (
          <p className="mt-4 text-brand-muted">Loading messages...</p>
        ) : messages.length ? (
          <div className="mt-4 space-y-3">
            {messages.map((message) => (
              <Card
                key={message._id}
                className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <h3 className="font-bold">{message.title}</h3>
                  <p className="mt-1 text-sm text-brand-muted">
                    {message.preacher}
                    {message.topic ? ` · ${message.topic}` : ""}
                  </p>
                  <p className="mt-1 text-xs text-brand-muted">
                    {message.published ? "Published" : "Draft"}
                    {message.featured ? " · Featured" : ""}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => editMessage(message)}
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => deleteMessage(message)}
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
            <p className="text-sm text-brand-muted">
              No messages have been added yet.
            </p>
          </Card>
        )}
      </section>
    </div>
  );
}
