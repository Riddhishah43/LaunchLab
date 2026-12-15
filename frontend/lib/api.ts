export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://startuplauch-production.up.railway.app";

const TOKEN_STORAGE_KEY = "startup_validator_token_v1";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage errors
  }
}

export function clearAuthToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function formatNetworkError(err: unknown): string {
  const rawMsg = err instanceof Error ? err.message : "";
  const isLocalApi = API_URL.includes("localhost") || API_URL.includes("127.0.0.1");
  if (!rawMsg || rawMsg === "Failed to fetch") {
    return isLocalApi
      ? `Backend unreachable at ${API_URL}. Ensure the API server is running on port 8000.`
      : `Unable to reach the validation API (${API_URL}). Please try again in a moment.`;
  }
  return rawMsg;
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const detail =
      typeof body?.detail === "string"
        ? body.detail
        : Array.isArray(body?.detail)
        ? body.detail.map((d: { msg?: string }) => d.msg).filter(Boolean).join(", ")
        : null;
    throw new Error(detail || `Request failed (${res.status})`);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}
