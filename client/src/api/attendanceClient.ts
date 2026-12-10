import type {
  AttendanceListResponse,
  AttendanceMutationResponse,
  AttendanceStatus,
  CheckInRequest,
  CheckOutRequest,
} from "@shared/types/attendance";

async function requestAttendance<T>(
  url: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  const body = await response.json().catch(() => null);
  if (!response.ok || !body || !body.success) {
    throw new Error(body?.error || "Attendance request failed");
  }

  return body as T;
}

export async function fetchAttendance(
  token: string,
  filters?: { date?: string; status?: AttendanceStatus | "ALL" }
): Promise<{ records: AttendanceListResponse["records"]; stats: AttendanceListResponse["stats"] }> {
  const params = new URLSearchParams();
  if (filters?.date) params.set("date", filters.date);
  if (filters?.status && filters.status !== "ALL") params.set("status", filters.status);
  const query = params.toString();
  const url = query ? `/api/attendance?${query}` : "/api/attendance";
  const res = await requestAttendance<AttendanceListResponse>(url, token);
  return { records: res.records, stats: res.stats };
}

export async function checkInMemberApi(
  token: string,
  payload: CheckInRequest
): Promise<{
  record: AttendanceMutationResponse["record"];
  stats: AttendanceMutationResponse["stats"];
}> {
  const res = await requestAttendance<AttendanceMutationResponse>(
    "/api/attendance/check-in",
    token,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
  return { record: res.record, stats: res.stats };
}

export async function checkOutMemberApi(
  token: string,
  id: string,
  payload: CheckOutRequest = {}
): Promise<{
  record: AttendanceMutationResponse["record"];
  stats: AttendanceMutationResponse["stats"];
}> {
  const res = await requestAttendance<AttendanceMutationResponse>(
    `/api/attendance/${id}/check-out`,
    token,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
  return { record: res.record, stats: res.stats };
}
