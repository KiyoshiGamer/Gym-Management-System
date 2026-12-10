import type { MembershipPlan, MemberStatus } from "../../shared/types/members";
import type { ReportRange, ReportsSummary } from "../../shared/types/reports";
import { listMembers } from "../models/memberStore";
import { listPayments } from "../models/paymentStore";
import { getDashboardOverview } from "./dashboardService";

const PLANS: MembershipPlan[] = ["BASIC", "PRO", "ELITE"];
const STATUSES: MemberStatus[] = ["ACTIVE", "PAUSED", "EXPIRED"];
const VALID_RANGES: ReportRange[] = ["7D", "30D", "90D"];

export function parseReportRange(raw: unknown): ReportRange {
  if (typeof raw === "string" && VALID_RANGES.includes(raw as ReportRange)) {
    return raw as ReportRange;
  }
  return "30D";
}

export function generateReportsSummary(range: ReportRange = "30D"): ReportsSummary {
  const payments = listPayments();
  const members = listMembers();
  const { classes } = getDashboardOverview();

  let totalRevenue = 0;
  let pendingRevenue = 0;

  const planTotals = new Map<MembershipPlan, { revenue: number; transactions: number }>(
    PLANS.map((plan) => [plan, { revenue: 0, transactions: 0 }])
  );

  for (const payment of payments) {
    if (payment.status === "PAID") {
      totalRevenue += payment.amount;
      const entry = planTotals.get(payment.plan);
      if (entry) {
        entry.revenue += payment.amount;
        entry.transactions += 1;
      }
    } else if (payment.status === "PENDING") {
      pendingRevenue += payment.amount;
    }
  }

  const statusCounts = new Map<MemberStatus, number>(STATUSES.map((s) => [s, 0]));
  for (const member of members) {
    statusCounts.set(member.status, (statusCounts.get(member.status) ?? 0) + 1);
  }

  const classUtilization = classes.map((cls) => {
    const utilizationPct =
      cls.capacity > 0 ? Math.round((cls.enrolled / cls.capacity) * 100) : 0;
    return {
      id: cls.id,
      name: cls.name,
      trainer: cls.trainer,
      enrolled: cls.enrolled,
      capacity: cls.capacity,
      utilizationPct,
    };
  });

  const avgClassUtilizationPct =
    classUtilization.length > 0
      ? Math.round(
          classUtilization.reduce((sum, item) => sum + item.utilizationPct, 0) /
            classUtilization.length
        )
      : 0;

  return {
    range,
    generatedAt: new Date().toISOString(),
    totalRevenue,
    pendingRevenue,
    totalMembers: members.length,
    activeMembers: statusCounts.get("ACTIVE") ?? 0,
    avgClassUtilizationPct,
    revenueByPlan: PLANS.map((plan) => {
      const stats = planTotals.get(plan)!;
      return { plan, revenue: stats.revenue, transactions: stats.transactions };
    }),
    membershipBreakdown: STATUSES.map((status) => ({
      status,
      count: statusCounts.get(status) ?? 0,
    })),
    classUtilization,
  };
}
