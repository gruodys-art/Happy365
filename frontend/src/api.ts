import Constants from "expo-constants";
import type {
  CompleteAssignmentRequest,
  CompleteAssignmentResponse,
  TodayResponse,
} from "./types";

const extra = Constants.expoConfig?.extra as { apiUrl?: string } | undefined;
const API_URL = extra?.apiUrl ?? "http://localhost:8787";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed (${response.status})`);
  }

  return (await response.json()) as T;
}

export function fetchToday(): Promise<TodayResponse> {
  return request<TodayResponse>("/today");
}

export function completeToday(
  body: CompleteAssignmentRequest = {},
): Promise<CompleteAssignmentResponse> {
  return request<CompleteAssignmentResponse>("/today/complete", {
    method: "POST",
    body: JSON.stringify(body),
  });
}
