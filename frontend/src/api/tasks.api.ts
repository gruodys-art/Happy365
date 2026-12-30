import type {
  CompleteAssignmentRequest,
  CompleteAssignmentResponse,
  DayDetailResponse,
  SaveMoodRequest,
  SaveMoodResponse,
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

export function saveTodayMood(body: SaveMoodRequest): Promise<SaveMoodResponse> {
  return request<SaveMoodResponse>("/today/mood", {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function fetchDay(date: string): Promise<DayDetailResponse> {
  return request<DayDetailResponse>(`/days/${date}`);
}
