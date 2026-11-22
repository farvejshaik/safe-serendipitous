/**
 * Ready for the future RaaVe NestJS API: attaches the Clerk session token as a Bearer token.
 * The backend must verify it with Clerk's official server-side verification before trusting it.
 * Usage: const { getToken } = useAuth(); const api = createRaaveApi(getToken); await api("/me");
 */
export function createRaaveApi(getToken: () => Promise<string | null>, baseUrl = import.meta.env['VITE_RAAVE_API_URL'] as string | undefined) {
  return async function raaveFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
    if (!baseUrl) throw new Error("RaaVe API is not configured yet.");
    const token = await getToken();
    const headers = new Headers(init.headers);
    if (token) headers.set("Authorization", `Bearer ${token}`);
    headers.set("Accept", "application/json");
    const res = await fetch(`${baseUrl}${path}`, { ...init, headers });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return (await res.json()) as T;
  };
}
