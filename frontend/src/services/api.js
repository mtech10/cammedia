const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function mediaUrl(value) {
  if (typeof value !== "string" || !value.startsWith("/uploads/")) return value || "";
  const apiBase = new URL(API_URL, window.location.origin);
  return new URL(value, apiBase).toString();
}

export function isTelegramUrl(value) {
  if (typeof value !== "string") return false;
  try {
    const hostname = new URL(value).hostname.replace(/^www\./, "").toLowerCase();
    return hostname === "t.me" || hostname === "telegram.me";
  } catch {
    return false;
  }
}

function getToken() {
  return localStorage.getItem("cam_token");
}

export async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`;

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const body = await response.json().catch(() => ({ success: false, message: "Unable to process the server response" }));
  if (!response.ok) throw new Error(body.message || "Request failed");
  return body;
}
