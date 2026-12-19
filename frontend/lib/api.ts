const RAW_API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").trim();
const API_BASE = !RAW_API_BASE
  ? ""
  : RAW_API_BASE.startsWith("http")
  ? RAW_API_BASE
  : `https://${RAW_API_BASE}`;

export function getApiBase(): string {
  return API_BASE.replace(/\/$/, "");
}

export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("/uploads/")) return `${getApiBase()}${url}`;
  return url;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${getApiBase()}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    let msg = `API Error ${res.status}`;
    try {
      const err = await res.json();
      if (err?.detail) msg = String(err.detail);
    } catch {
      // ignore parse failure
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}
