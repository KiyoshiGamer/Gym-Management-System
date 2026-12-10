import { useCallback, useEffect, useState } from "react";
import type { ReportRange, ReportsSummary } from "@shared/types/reports";
import { fetchReportsSummary } from "../api/reportClient";
import "./ReportsPage.css";

interface ReportsPageProps {
  token: string;
}

const RANGES: { value: ReportRange; label: string }[] = [
  { value: "7D", label: "Last 7 Days" },
  { value: "30D", label: "Last 30 Days" },
  { value: "90D", label: "Last 90 Days" },
];

export function ReportsPage({ token }: ReportsPageProps) {
  const [range, setRange] = useState<ReportRange>("30D");
  const [summary, setSummary] = useState<ReportsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchReportsSummary(token, range);
      setSummary(data);
    } catch (err: any) {
      setError(err?.message || "Failed to load reports");
    } finally {
      setIsLoading(false);
    }
  }, [token, range]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  function handleExportCsv() {
    if (!summary) return;
    const rows = [
      ["Section", "Metric", "Value"],
      ["Summary", "Range", summary.range],
      ["Summary", "Total Revenue", String(summary.totalRevenue)],
      ["Summary", "Pending Dues", String(summary.pendingRevenue)],
      ["Summary", "Total Members", String(summary.totalMembers)],
      ["Summary", "Active Members", String(summary.activeMembers)],
      ["Summary", "Avg Class Utilization (%)", String(summary.avgClassUtilizationPct)],
      ...summary.revenueByPlan.map((item) => [
        "Revenue By Plan",
        item.plan,
        String(item.revenue),
      ]),
      ...summary.membershipBreakdown.map((item) => [
        "Membership Breakdown",
        item.status,
        String(item.count),
      ]),
      ...summary.classUtilization.map((cls) => [
        "Class Utilization",
        cls.name,
        `${cls.enrolled}/${cls.capacity} (${cls.utilizationPct}%)`,
      ]),
    ];

    const csv = rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ironpeak-report-${summary.range.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="rep-container" aria-label="Reports">
      <div className="rep-header">
        <div>
          <h2>Analytics &amp; Reports</h2>
          <p>Revenue breakdown, membership health, and class capacity utilization.</p>
        </div>
        <div className="rep-controls">
          <div className="rep-range-group" role="group" aria-label="Report date range">
            {RANGES.map((item) => (
              <button
                key={item.value}
                type="button"
                className={`rep-range-btn ${range === item.value ? "is-active" : ""}`}
                aria-pressed={range === item.value}
                onClick={() => setRange(item.value)}
              >
                {item.value}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="dash-btn-secondary"
            disabled={!summary}
            onClick={handleExportCsv}
          >
            Export CSV
          </button>
          <button type="button" className="dash-btn-primary" onClick={() => void loadReports()}>
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="dash-alert" role="alert">
          {error}
        </div>
      )}

      {isLoading && !summary ? (
        <div className="rep-empty">Loading reports summary...</div>
      ) : summary ? (
        <>
          <div className="rep-kpi-grid">
            <article className="rep-kpi-card">
              <span>Total Revenue</span>
              <strong>${summary.totalRevenue.toLocaleString("en-US")}</strong>
            </article>
            <article className="rep-kpi-card">
              <span>Pending Dues</span>
              <strong>${summary.pendingRevenue.toLocaleString("en-US")}</strong>
            </article>
            <article className="rep-kpi-card">
              <span>Active Members</span>
              <strong>
                {summary.activeMembers} / {summary.totalMembers}
              </strong>
            </article>
            <article className="rep-kpi-card">
              <span>Avg Class Fill</span>
              <strong>{summary.avgClassUtilizationPct}%</strong>
            </article>
          </div>

          <div className="rep-grid">
            <article className="rep-panel">
              <h3>Revenue by Membership Plan</h3>
              <div className="rep-bars">
                {summary.revenueByPlan.map((item) => {
                  const pct =
                    summary.totalRevenue > 0
                      ? Math.round((item.revenue / summary.totalRevenue) * 100)
                      : 0;
                  return (
                    <div key={item.plan} className="rep-bar-row">
                      <div className="rep-bar-label">
                        <strong>{item.plan}</strong>
                        <span>
                          ${item.revenue.toLocaleString("en-US")} ({item.transactions} tx)
                        </span>
                      </div>
                      <div className="rep-bar-track">
                        <div className="rep-bar-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>

            <article className="rep-panel">
              <h3>Membership Status Breakdown</h3>
              <ul className="rep-status-list">
                {summary.membershipBreakdown.map((item) => (
                  <li key={item.status} className="rep-status-row">
                    <span>{item.status}</span>
                    <strong>{item.count}</strong>
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <article className="rep-panel">
            <h3>Class Capacity Utilization</h3>
            <div className="rep-bars">
              {summary.classUtilization.map((cls) => (
                <div key={cls.id} className="rep-bar-row">
                  <div className="rep-bar-label">
                    <strong>
                      {cls.name} · {cls.trainer}
                    </strong>
                    <span>
                      {cls.enrolled}/{cls.capacity} ({cls.utilizationPct}%)
                    </span>
                  </div>
                  <div className="rep-bar-track">
                    <div className="rep-bar-fill" style={{ width: `${cls.utilizationPct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </article>
        </>
      ) : null}
    </section>
  );
}
