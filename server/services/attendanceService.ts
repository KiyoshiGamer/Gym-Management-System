import type {
  AttendanceErrorResponse,
  AttendanceListResponse,
  AttendanceMutationResponse,
  AttendanceStatus,
  CheckInRequest,
  CheckOutRequest,
} from "../../shared/types/attendance";
import {
  checkInMember,
  checkOutMember,
  getAttendanceStats,
  listAttendance,
} from "../models/attendanceStore";

const VALID_STATUSES: AttendanceStatus[] = ["checked-in", "checked-out"];

type ServiceResult<T> =
  | { status: 200 | 201; body: T }
  | { status: 400 | 404 | 409; body: AttendanceErrorResponse };

export function getAttendance(query?: {
  date?: unknown;
  status?: unknown;
}): ServiceResult<AttendanceListResponse> {
  const date = typeof query?.date === "string" && query.date.trim() ? query.date.trim() : undefined;
  const status =
    typeof query?.status === "string" && VALID_STATUSES.includes(query.status as AttendanceStatus)
      ? (query.status as AttendanceStatus)
      : undefined;

  return {
    status: 200,
    body: {
      success: true,
      records: listAttendance({ date, status }),
      stats: getAttendanceStats(),
    },
  };
}

export function handleCheckIn(
  input: Partial<CheckInRequest> | undefined
): ServiceResult<AttendanceMutationResponse> {
  const memberId = typeof input?.memberId === "string" ? input.memberId.trim() : "";
  const memberName = typeof input?.memberName === "string" ? input.memberName.trim() : "";

  if (!memberId) {
    return { status: 400, body: { success: false, error: "Member ID is required" } };
  }
  if (!memberName) {
    return { status: 400, body: { success: false, error: "Member name is required" } };
  }

  const record = checkInMember({
    memberId,
    memberName,
    trainerName: typeof input?.trainerName === "string" ? input.trainerName : undefined,
    notes: typeof input?.notes === "string" ? input.notes : undefined,
  });

  return {
    status: 201,
    body: {
      success: true,
      record,
      stats: getAttendanceStats(),
    },
  };
}

export function handleCheckOut(
  id: string,
  input?: Partial<CheckOutRequest>
): ServiceResult<AttendanceMutationResponse> {
  if (!id.trim()) {
    return { status: 400, body: { success: false, error: "Attendance record ID is required" } };
  }

  try {
    const record = checkOutMember(
      id,
      typeof input?.notes === "string" ? input.notes : undefined
    );
    return {
      status: 200,
      body: {
        success: true,
        record,
        stats: getAttendanceStats(),
      },
    };
  } catch (err: any) {
    if (err?.message === "RECORD_NOT_FOUND") {
      return { status: 404, body: { success: false, error: "Attendance record not found" } };
    }
    if (err?.message === "ALREADY_CHECKED_OUT") {
      return { status: 409, body: { success: false, error: "Member is already checked out" } };
    }
    throw err;
  }
}
