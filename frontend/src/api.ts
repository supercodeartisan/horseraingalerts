const API = "/api";
const TOKEN_KEY = "horse-racing-token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(
  path: string,
  opts: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const { token = getToken(), ...rest } = opts;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(rest.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { ...rest, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) throw new Error(data?.error ?? `HTTP ${res.status}`);
  return data as T;
}

export const api = {
  async signup(email: string, password: string) {
    const r = await request<{ user: { id: number; email: string }; token: string }>(
      "/auth/signup",
      { method: "POST", body: JSON.stringify({ email, password }) }
    );
    setToken(r.token);
    return r;
  },

  async login(email: string, password: string) {
    const r = await request<{
      user: { id: number; email: string; telegram_chat_id?: string | null };
      token: string;
    }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    setToken(r.token);
    return r;
  },

  async me() {
    return request<{ user: { id: number; email: string; telegram_chat_id?: string | null } }>(
      "/users/me"
    );
  },

  async updateTelegram(telegram_chat_id: string) {
    return request<{ ok: boolean }>("/users/me/telegram", {
      method: "PATCH",
      body: JSON.stringify({ telegram_chat_id }),
    });
  },

  async getTrackedHorses() {
    return request<{ horses: { id: number; name: string; created_at: string }[] }>("/horses/tracked");
  },

  async trackHorse(name: string) {
    return request<{ horse: { id: number; name: string; created_at: string } }>("/horses/track", {
      method: "POST",
      body: JSON.stringify({ name }),
    });
  },

  async untrackHorse(horseId: number) {
    return request<{ ok: boolean }>(`/horses/track/${horseId}`, { method: "DELETE" });
  },

  async searchHorses(q: string) {
    return request<{ horses: { id: number; name: string }[] }>(`/horses/search?q=${encodeURIComponent(q)}`);
  },
};
