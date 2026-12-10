export type AttendanceStatus = "checked-in" | "checked-out";

export interface AttendanceRecord {
  id: string;
  memberId: string;
  memberName: string;
  date: string;
  checkInTime: string;
  checkOutTime?: string;
  status: AttendanceStatus;
  trainerName?: string;
  notes?: string;
}

export interface CheckInRequest {
  memberId: string;
  memberName: string;
  trainerName?: string;
  notes?: string;
}

export interface CheckOutRequest {
  notes?: string;
}

export interface AttendanceStats {
  totalToday: number;
  currentlyCheckedIn: number;
  checkedOutToday: number;
}

export interface AttendanceListResponse {
  success: true;
  records: AttendanceRecord[];
  stats: AttendanceStats;
}

export interface AttendanceMutationResponse {
  success: true;
  record: AttendanceRecord;
  stats: AttendanceStats;
}

export interface AttendanceErrorResponse {
  success: false;
  error: string;
}
