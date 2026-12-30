import Constants from "expo-constants";
import { identityHeaders } from "../features/auth/identityStorage";

const extra = Constants.expoConfig?.extra as
  | { apiUrl?: string; googleClientId?: string; e2e?: boolean }
  | undefined;

export const API_URL = extra?.apiUrl ?? "http://localhost:8787";
export const GOOGLE_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID?.trim() ||
  extra?.googleClientId?.trim() ||
  "";
export const IS_E2E =
  process.env.EXPO_PUBLIC_HAPPY365_E2E === "1" || extra?.e2e === true;

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...identityHeaders(),
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(readErrorMessage(text, response.status));
  }

  return (await response.json()) as T;
}

export function readErrorMessage(text: string, status: number): string {
  if (!text) {
    return `Request failed (${status})`;
  }

  try {
    const parsed = JSON.parse(text) as { message?: string | string[] };
    if (Array.isArray(parsed.message)) {
      return parsed.message.join(" ");
    }
    if (typeof parsed.message === "string" && parsed.message.trim()) {
      return parsed.message;
    }
  } catch {
    return text;
  }

  return text;
}
