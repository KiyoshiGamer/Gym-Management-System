import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type {
  AttendanceRecord,
  AttendanceStats,
  AttendanceStatus,
} from "@shared/types/attendance";
import { checkInMemberApi, checkOutMemberApi, fetchAttendance } from "../api/attendanceClient";
import "./AttendancePage.css";

interface AttendancePageProps {
  token: string;
}

interface CheckInFormState {
  memberId: string;
  memberName: string;
  trainerName: string;
  notes: string;
}

const EMPTY_FORM: CheckInFormState = {
  memberId: "",
  memberName: "",
  trainerName: "",
  notes: "",
};

export function AttendancePage({ token }: AttendancePageProps) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [stats, setStats] = useState<AttendanceStats>({
    totalToday: 0,
    currentlyCheckedIn: 0,
    checkedOutToday: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<AttendanceStatus | "ALL">("ALL");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<CheckInFormState>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkingOutId, setCheckingOutId] = useState<string | null>(null);

  const loadAttendance = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAttendance(token);
      setRecords(data.records);
      setStats(data.stats);
    } catch (err: any) {
      setError(err?.message || "Failed to load attendance records");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadAttendance();
  }, [loadAttendance]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      const matchesQuery =
        !q ||
        rec.memberName.toLowerCase().includes(q) ||
        rec.memberId.toLowerCase().includes(q) ||
        (rec.trainerName && rec.trainerName.toLowerCase().includes(q));
      const matchesDate = !dateFilter || rec.date === dateFilter;
      const matchesStatus = statusFilter === "ALL" || rec.status === statusFilter;
      return matchesQuery && matchesDate && matchesStatus;
    });
  }, [records, searchQuery, dateFilter, statusFilter]);

  async function handleCheckIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!form.memberId.trim() || !form.memberName.trim()) {
      setError("Member ID and member name are required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await checkInMemberApi(token, {
        memberId: form.memberId.trim(),
        memberName: form.memberName.trim(),
        ...(form.trainerName.trim() ? { trainerName: form.trainerName.trim() } : {}),
        ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
      });
      setRecords((prev) => [res.record, ...prev]);
      setStats(res.stats);
      setForm(EMPTY_FORM);
      setIsFormOpen(false);
    } catch (err: any) {
      setError(err?.message || "Failed to check in member.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCheckOut(id: string) {
    setError(null);
    setCheckingOutId(id);
    try {
      const res = await checkOutMemberApi(token, id);
      setRecords((prev) => prev.map((rec) => (rec.id === id ? res.record : rec)));
      setStats(res.stats);
    } catch (err: any) {
      setError(err?.message || "Failed to check out member.");
    } finally {
      setCheckingOutId(null);
    }
  }

  return (
    <section className="att-container" aria-label="Attendance">
      <div className="att-header">
        <div>
          <h2>Attendance &amp; Check-Ins</h2>
          <p>Monitor live floor attendance, check in arriving members, and log check-outs.</p>
        </div>
        <button
          type="button"
          className="dash-btn-primary"
          onClick={() => {
            setError(null);
            setIsFormOpen((prev) => !prev);
          }}
        >
          {isFormOpen ? "Close Form" : "+ Check In Member"}
        </button>
      </div>

      <div className="att-kpi-strip">
        <article className="att-kpi-card">
          <span>Visits Today</span>
          <strong>{stats.totalToday}</strong>
        </article>
        <article className="att-kpi-card">
          <span>Currently On Floor</span>
          <strong>{stats.currentlyCheckedIn}</strong>
        </article>
        <article className="att-kpi-card">
          <span>Checked Out Today</span>
          <strong>{stats.checkedOutToday}</strong>
        </article>
      </div>

      {error && (
        <div className="dash-alert" role="alert">
          {error}
        </div>
      )}

      {isFormOpen && (
        <form className="att-form-card" onSubmit={handleCheckIn} aria-label="Check-In Form">
          <h3>Member Check-In</h3>
          <div className="att-form-grid">
            <label className="att-field">
              <span>Member ID</span>
              <input
                type="text"
                value={form.memberId}
                onChange={(e) => setForm((prev) => ({ ...prev, memberId: e.target.value }))}
                placeholder="mem_01"
                disabled={isSubmitting}
                required
              />
            </label>
            <label className="att-field">
              <span>Member Name</span>
              <input
                type="text"
                value={form.memberName}
                onChange={(e) => setForm((prev) => ({ ...prev, memberName: e.target.value }))}
                placeholder="Maya Lin"
                disabled={isSubmitting}
                required
              />
            </label>
            <label className="att-field">
              <span>Assigned Trainer (optional)</span>
              <input
                type="text"
                value={form.trainerName}
                onChange={(e) => setForm((prev) => ({ ...prev, trainerName: e.target.value }))}
                placeholder="Jordan Lee"
                disabled={isSubmitting}
              />
            </label>
            <label className="att-field">
              <span>Notes (optional)</span>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                placeholder="HIIT session"
                disabled={isSubmitting}
              />
            </label>
          </div>
          <div className="att-form-actions">
            <button type="submit" className="dash-btn-primary" disabled={isSubmitting}>
              {isSubmitting ? "Checking in..." : "Confirm Check-In"}
            </button>
          </div>
        </form>
      )}

      <div className="att-panel">
        <div className="att-toolbar">
          <input
            type="search"
            placeholder="Search by member name, ID, or trainer..."
            aria-label="Search attendance"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <input
            type="date"
            aria-label="Filter by date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
          <select
            aria-label="Filter by attendance status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as AttendanceStatus | "ALL")}
          >
            <option value="ALL">All Statuses</option>
            <option value="checked-in">Checked In</option>
            <option value="checked-out">Checked Out</option>
          </select>
        </div>

        {isLoading ? (
          <div className="att-empty">Loading attendance log...</div>
        ) : filteredRecords.length === 0 ? (
          <div className="att-empty">No attendance records match the current filters.</div>
        ) : (
          <div className="att-table-wrap">
            <table className="att-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Date</th>
                  <th>Check-In</th>
                  <th>Check-Out</th>
                  <th>Trainer / Notes</th>
                  <th>Status</th>
                  <th className="att-actions-col">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((rec) => (
                  <tr key={rec.id}>
                    <td>
                      <div className="att-member-name">{rec.memberName}</div>
                      <div className="att-member-id">{rec.memberId}</div>
                    </td>
                    <td>{rec.date}</td>
                    <td>{rec.checkInTime}</td>
                    <td>{rec.checkOutTime || "—"}</td>
                    <td>
                      <div>{rec.trainerName || "Open Gym"}</div>
                      {rec.notes && <div className="att-notes">{rec.notes}</div>}
                    </td>
                    <td>
                      <span className={`att-status-badge status-${rec.status}`}>
                        {rec.status === "checked-in" ? "CHECKED IN" : "CHECKED OUT"}
                      </span>
                    </td>
                    <td className="att-actions-cell">
                      {rec.status === "checked-in" ? (
                        <button
                          type="button"
                          className="dash-btn-secondary-sm"
                          disabled={checkingOutId === rec.id}
                          onClick={() => void handleCheckOut(rec.id)}
                        >
                          {checkingOutId === rec.id ? "Updating..." : "Check Out"}
                        </button>
                      ) : (
                        <span className="att-done-label">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
