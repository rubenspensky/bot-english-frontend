import type { ApiError } from "../types/api";

// In dev, requests go through Vite's proxy (relative paths).
// In production, use VITE_API_BASE_URL to point at the real backend.
const BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") || "";

export class ApiRequestError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body: ApiError = await res.json().catch(() => ({
      error: `Request failed with status ${res.status}`,
    }));
    throw new ApiRequestError(res.status, body.error);
  }
  return res.json() as Promise<T>;
}

export function get<T>(path: string): Promise<T> {
  return fetch(`${BASE_URL}${path}`).then((r) => handleResponse<T>(r));
}

export function post<T>(path: string, body: unknown): Promise<T> {
  return fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then((r) => handleResponse<T>(r));
}

export async function postForBlob(path: string, body: unknown): Promise<Blob> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({
      error: `Request failed with status ${res.status}`,
    }));
    throw new ApiRequestError(res.status, errBody.error);
  }

  return res.blob();
}
