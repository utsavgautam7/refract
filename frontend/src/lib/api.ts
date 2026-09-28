import type { Generation, Meta, PlanTier, User, VideoJob } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const TOKEN_KEY = "contentforge_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  register: (name: string, email: string, password: string) =>
    request<{ token: string; user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    request<{ token: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  google: (credential: string) =>
    request<{ token: string; user: User }>("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential }),
    }),

  me: () => request<{ user: User }>("/api/auth/me"),

  meta: () => request<Meta>("/api/meta"),

  generate: (source: string, channel: string, tone: string, variations = 1) =>
    request<{ generations: Generation[]; generation: Generation | null; user: User }>(
      "/api/generate",
      {
        method: "POST",
        body: JSON.stringify({ source, channel, tone, variations }),
      }
    ),

  history: (favoritesOnly = false) =>
    request<{ history: Generation[] }>(
      `/api/generate/history${favoritesOnly ? "?favorites=true" : ""}`
    ),

  setFavorite: (id: string, favorite: boolean) =>
    request<{ generation: Generation }>(`/api/generate/${id}/favorite`, {
      method: "PATCH",
      body: JSON.stringify({ favorite }),
    }),

  deleteGeneration: (id: string) =>
    request<{ ok: true }>(`/api/generate/${id}`, { method: "DELETE" }),

  plans: () => request<{ plans: PlanTier[] }>("/api/plans"),

  contact: (body: { name: string; email: string; topic: string; message: string; website?: string }) =>
    request<{ ok: true }>("/api/contact", { method: "POST", body: JSON.stringify(body) }),

  videoPrompt: (idea: string, aspectRatio: string) =>
    request<{ prompt: string }>("/api/video/prompt", {
      method: "POST",
      body: JSON.stringify({ idea, aspectRatio }),
    }),

  createVideo: (prompt: string, aspectRatio: string, duration: number) =>
    request<{ video: VideoJob; user: User }>("/api/video", {
      method: "POST",
      body: JSON.stringify({ prompt, aspectRatio, duration }),
    }),

  videos: () => request<{ videos: VideoJob[] }>("/api/video"),

  video: (id: string) => request<{ video: VideoJob; user?: User }>(`/api/video/${id}`),

  deleteVideo: (id: string) => request<{ ok: true }>(`/api/video/${id}`, { method: "DELETE" }),

  upgrade: (plan: string) =>
    request<{ user: User }>("/api/plans/upgrade", {
      method: "POST",
      body: JSON.stringify({ plan }),
    }),
};
