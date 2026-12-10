import type { MembershipPlan, MemberStatus } from "./members";

export type ReportRange = "7D" | "30D" | "90D";

export interface RevenueByPlanItem {
  plan: MembershipPlan;
  revenue: number;
  transactions: number;
}

export interface MembershipBreakdownItem {
  status: MemberStatus;
  count: number;
}

export interface ClassUtilizationItem {
  id: string;
  name: string;
  trainer: string;
  enrolled: number;
  capacity: number;
  utilizationPct: number;
}

export interface ReportsSummary {
  range: ReportRange;
  generatedAt: string;
  totalRevenue: number;
  pendingRevenue: number;
  totalMembers: number;
  activeMembers: number;
  avgClassUtilizationPct: number;
  revenueByPlan: RevenueByPlanItem[];
  membershipBreakdown: MembershipBreakdownItem[];
  classUtilization: ClassUtilizationItem[];
}

export interface ReportsResponse {
  success: true;
  data: ReportsSummary;
}
