import type {
  AttendanceRecord,
  AttendanceStats,
  AttendanceStatus,
  CheckInRequest,
} from "../../shared/types/attendance";

function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

const initialAttendance: () => AttendanceRecord[] = () => {
  const today = todayDateString();
  return [
    {
      id: "att_01",
      memberId: "mem_01",
      memberName: "Maya Lin",
      date: today,
      checkInTime: "07:15 AM",
      status: "checked-in",
      trainerName: "Jordan Lee",
      notes: "HIIT morning session",
    },
    {
      id: "att_02",
      memberId: "mem_02",
      memberName: "Devon Brooks",
      date: today,
      checkInTime: "08:05 AM",
      checkOutTime: "09:20 AM",
      status: "checked-out",
      trainerName: "Marcus Vance",
      notes: "Olympic barbell lift",
    },
    {
      id: "att_03",
      memberId: "mem_03",
      memberName: "Sofia Alvarez",
      date: today,
      checkInTime: "09:30 AM",
      status: "checked-in",
      notes: "Open gym cardio",
    },
    {
      id: "att_04",
      memberId: "mem_04",
      memberName: "Liam O'Connor",
      date: "2026-12-08",
      checkInTime: "06:00 PM",
      checkOutTime: "07:10 PM",
      status: "checked-out",
      trainerName: "Elena Rostova",
      notes: "Mobility flow",
    },
  ];
};

let records: AttendanceRecord[] = initialAttendance();

export function resetAttendanceStore(): void {
  records = initialAttendance();
}

export function listAttendance(filters?: {
  date?: string;
  status?: AttendanceStatus;
}): AttendanceRecord[] {
  return records
    .filter((rec) => {
      if (filters?.date && rec.date !== filters.date) return false;
      if (filters?.status && rec.status !== filters.status) return false;
      return true;
    })
    .map((rec) => ({ ...rec }));
}

export function getAttendanceStats(date = todayDateString()): AttendanceStats {
  const todays = records.filter((rec) => rec.date === date);
  const currentlyCheckedIn = todays.filter((rec) => rec.status === "checked-in").length;
  const checkedOutToday = todays.filter((rec) => rec.status === "checked-out").length;
  return {
    totalToday: todays.length,
    currentlyCheckedIn,
    checkedOutToday,
  };
}

export function checkInMember(input: CheckInRequest): AttendanceRecord {
  const now = new Date();
  const formattedTime = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const record: AttendanceRecord = {
    id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    memberId: input.memberId.trim(),
    memberName: input.memberName.trim(),
    date: todayDateString(),
    checkInTime: formattedTime,
    status: "checked-in",
    ...(input.trainerName?.trim() ? { trainerName: input.trainerName.trim() } : {}),
    ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
  };

  records = [record, ...records];
  return { ...record };
}

export function checkOutMember(id: string, notes?: string): AttendanceRecord {
  const index = records.findIndex((rec) => rec.id === id);
  if (index === -1) {
    throw new Error("RECORD_NOT_FOUND");
  }

  const existing = records[index];
  if (existing.status === "checked-out") {
    throw new Error("ALREADY_CHECKED_OUT");
  }

  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const updated: AttendanceRecord = {
    ...existing,
    checkOutTime: formattedTime,
    status: "checked-out",
    ...(notes?.trim() ? { notes: notes.trim() } : {}),
  };

  records[index] = updated;
  return { ...updated };
}
