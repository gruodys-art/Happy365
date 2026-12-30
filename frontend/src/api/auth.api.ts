import type {
  AuthMeResponse,
  GoogleLoginRequest,
  GoogleLoginResponse,
  LogoutResponse,
} from "../types/api";
import { request } from "./client";

export function loginWithGoogle(
  body: GoogleLoginRequest,
): Promise<GoogleLoginResponse> {
  return request<GoogleLoginResponse>("/auth/google", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function fetchMe(): Promise<AuthMeResponse> {
  return request<AuthMeResponse>("/auth/me");
}

export function logout(): Promise<LogoutResponse> {
  return request<LogoutResponse>("/auth/logout", {
    method: "POST",
  });
}
