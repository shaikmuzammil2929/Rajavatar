export async function safeFetchJson<T = any>(
  url: string,
  onUnauthorized: () => void
): Promise<{ data: T | null; error: string | null }> {
  try {
    const res = await fetch(url, { credentials: "include", cache: "no-store" });
    if (res.status === 401) {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" }).catch(() => {});
      onUnauthorized();
      return { data: null, error: null };
    }
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { data: null, error: json?.error || `Request failed (${res.status})` };
    }
    return { data: json as T, error: null };
  } catch {
    return { data: null, error: "Network error. Please retry." };
  }
}
