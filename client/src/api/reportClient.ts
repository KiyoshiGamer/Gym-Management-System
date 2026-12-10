import type { ReportRange, ReportsResponse, ReportsSummary } from "@shared/types/reports";

export async function fetchReportsSummary(
  token: string,
  range: ReportRange = "30D"
): Promise<ReportsSummary> {
  const response = await fetch(`/api/reports/summary?range=${encodeURIComponent(range)}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const body = (await response.json().catch(() => null)) as
    | ReportsResponse
    | { success: false; error?: string }
    | null;

  if (!response.ok || !body || !body.success) {
    const message = body && "error" in body && body.error ? body.error : "Failed to load reports";
    throw new Error(message);
  }

  return body.data;
}
