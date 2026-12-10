import type { DashboardOverview, MembershipTier } from "@shared/types/dashboard";

async function requestDashboard<T>(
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
    throw new Error(body?.error || "Dashboard request failed");
  }

  return body.data as T;
}

export function fetchDashboardOverview(token: string): Promise<DashboardOverview> {
  return requestDashboard<DashboardOverview>("/api/dashboard/overview", token);
}

export function createCheckIn(
  token: string,
  memberName: string,
  membershipTier: MembershipTier
): Promise<DashboardOverview> {
  return requestDashboard<DashboardOverview>("/api/dashboard/check-ins", token, {
    method: "POST",
    body: JSON.stringify({ memberName, membershipTier }),
  });
}

export function bookClassSession(
  token: string,
  classId: string,
  action: "enroll" | "cancel"
): Promise<DashboardOverview> {
  return requestDashboard<DashboardOverview>(`/api/dashboard/classes/${classId}/booking`, token, {
    method: "POST",
    body: JSON.stringify({ action }),
  });
}
