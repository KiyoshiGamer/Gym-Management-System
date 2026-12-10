export type MembershipTier = "STANDARD" | "PRO" | "ELITE";
export type ClassStatus = "UPCOMING" | "IN_PROGRESS" | "COMPLETED";

export interface DashboardMetrics {
  activeMembers: number;
  checkedInToday: number;
  floorCapacity: number;
  monthlyRevenue: number;
  activeClassesToday: number;
}

export interface GymClassSession {
  id: string;
  name: string;
  trainer: string;
  startTime: string;
  room: string;
  enrolled: number;
  capacity: number;
  status: ClassStatus;
}

export interface MemberCheckIn {
  id: string;
  memberName: string;
  membershipTier: MembershipTier;
  checkedInAt: string;
  status: "ACTIVE" | "EXPIRED";
}

export interface DashboardOverview {
  metrics: DashboardMetrics;
  classes: GymClassSession[];
  recentCheckIns: MemberCheckIn[];
}
