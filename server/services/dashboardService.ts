import type {
  DashboardOverview,
  GymClassSession,
  MemberCheckIn,
  MembershipTier,
} from "../../shared/types/dashboard";

const VALID_TIERS: MembershipTier[] = ["STANDARD", "PRO", "ELITE"];

const initialClasses: GymClassSession[] = [
  {
    id: "cls_hiit_01",
    name: "HIIT Metabolic Burn",
    trainer: "Jordan Lee",
    startTime: "09:00 AM",
    room: "Studio A",
    enrolled: 18,
    capacity: 20,
    status: "IN_PROGRESS",
  },
  {
    id: "cls_strength_02",
    name: "Olympic Barbell Foundations",
    trainer: "Marcus Vance",
    startTime: "11:30 AM",
    room: "Strength Turf",
    enrolled: 11,
    capacity: 14,
    status: "UPCOMING",
  },
  {
    id: "cls_mobility_03",
    name: "Recovery & Mobility Flow",
    trainer: "Elena Rostova",
    startTime: "02:00 PM",
    room: "Studio B",
    enrolled: 9,
    capacity: 16,
    status: "UPCOMING",
  },
  {
    id: "cls_spin_04",
    name: "Peak Endurance Cycling",
    trainer: "Jordan Lee",
    startTime: "05:30 PM",
    room: "Cycle Lab",
    enrolled: 22,
    capacity: 24,
    status: "UPCOMING",
  },
];

const initialCheckIns: MemberCheckIn[] = [
  {
    id: "chk_101",
    memberName: "Maya Lin",
    membershipTier: "ELITE",
    checkedInAt: "08:42 AM",
    status: "ACTIVE",
  },
  {
    id: "chk_102",
    memberName: "Devon Brooks",
    membershipTier: "PRO",
    checkedInAt: "08:55 AM",
    status: "ACTIVE",
  },
  {
    id: "chk_103",
    memberName: "Sofia Alvarez",
    membershipTier: "STANDARD",
    checkedInAt: "09:10 AM",
    status: "ACTIVE",
  },
  {
    id: "chk_104",
    memberName: "Liam O'Connor",
    membershipTier: "PRO",
    checkedInAt: "09:24 AM",
    status: "ACTIVE",
  },
];

let classesState: GymClassSession[] = initialClasses.map((c) => ({ ...c }));
let checkInsState: MemberCheckIn[] = initialCheckIns.map((c) => ({ ...c }));
let checkedInTodayCount = 64;

export function resetDashboardState() {
  classesState = initialClasses.map((c) => ({ ...c }));
  checkInsState = initialCheckIns.map((c) => ({ ...c }));
  checkedInTodayCount = 64;
}

export function getDashboardOverview(): DashboardOverview {
  return {
    metrics: {
      activeMembers: 418,
      checkedInToday: checkedInTodayCount,
      floorCapacity: 120,
      monthlyRevenue: 34850,
      activeClassesToday: classesState.length,
    },
    classes: classesState.map((c) => ({ ...c })),
    recentCheckIns: checkInsState.slice(0, 8).map((c) => ({ ...c })),
  };
}

export function recordMemberCheckIn(
  memberName: string,
  membershipTier: MembershipTier = "STANDARD"
): MemberCheckIn {
  const trimmed = memberName.trim();
  if (!trimmed) {
    throw new Error("Member name is required");
  }
  const tier = VALID_TIERS.includes(membershipTier) ? membershipTier : "STANDARD";
  const now = new Date();
  const formattedTime = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const entry: MemberCheckIn = {
    id: `chk_${Date.now()}`,
    memberName: trimmed,
    membershipTier: tier,
    checkedInAt: formattedTime,
    status: "ACTIVE",
  };

  checkInsState = [entry, ...checkInsState];
  checkedInTodayCount += 1;
  return entry;
}

export function updateClassBooking(
  classId: string,
  action: "enroll" | "cancel"
): GymClassSession {
  const session = classesState.find((c) => c.id === classId);
  if (!session) {
    throw new Error("CLASS_NOT_FOUND");
  }

  if (action === "enroll") {
    if (session.enrolled >= session.capacity) {
      throw new Error("CLASS_FULL");
    }
    session.enrolled += 1;
  } else {
    if (session.enrolled <= 0) {
      throw new Error("CLASS_EMPTY");
    }
    session.enrolled -= 1;
  }

  return { ...session };
}
