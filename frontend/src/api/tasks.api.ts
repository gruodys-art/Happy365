import type {
  CompleteAssignmentRequest,
  CompleteAssignmentResponse,
  TodayResponse,
} from "../types/api";
import { request } from "./client";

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
