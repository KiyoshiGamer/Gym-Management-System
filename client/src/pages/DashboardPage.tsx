import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { LoginResponse } from "@shared/types/auth";
import type { DashboardOverview, MembershipTier } from "@shared/types/dashboard";
import {
  bookClassSession,
  createCheckIn,
  fetchDashboardOverview,
} from "../api/dashboardClient";
import { ThemeToggle } from "../components/ThemeToggle";
import { AttendancePage } from "./AttendancePage";
import { EquipmentManagementPage } from "./EquipmentManagementPage";
import { MembersManagementPage } from "./MembersManagementPage";
import { PaymentPage } from "./PaymentPage";
import { ProfilePage } from "./ProfilePage";
import { ReportsPage } from "./ReportsPage";
import { SettingsPage } from "./SettingsPage";
import { TrainersManagementPage } from "./TrainersManagementPage";
import { UserManagementPage } from "./UserManagementPage";
import "./DashboardPage.css";

interface DashboardPageProps {
  session: LoginResponse;
  onSignOut: () => void;
}

type DashboardTab =
  | "overview"
  | "attendance"
  | "members"
  | "trainers"
  | "equipment"
  | "payments"
  | "reports"
  | "users"
  | "profile"
  | "settings";

export function DashboardPage({ session, onSignOut }: DashboardPageProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [memberName, setMemberName] = useState("");
  const [membershipTier, setMembershipTier] = useState<MembershipTier>("PRO");
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [bookingClassId, setBookingClassId] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchDashboardOverview(session.token);
      setOverview(data);
    } catch (err: any) {
      setError(err?.message || "Failed to load dashboard data");
    } finally {
      setIsLoading(false);
    }
  }, [session.token]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  async function handleCheckIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = memberName.trim();
    if (!trimmed) {
      setError("Please enter a member name to check in.");
      return;
    }

    setError(null);
    setIsCheckingIn(true);
    try {
      const updated = await createCheckIn(session.token, trimmed, membershipTier);
      setOverview(updated);
      setMemberName("");
    } catch (err: any) {
      setError(err?.message || "Could not record check-in.");
    } finally {
      setIsCheckingIn(false);
    }
  }

  async function handleClassBooking(classId: string, action: "enroll" | "cancel") {
    setError(null);
    setBookingClassId(classId);
    try {
      const updated = await bookClassSession(session.token, classId, action);
      setOverview(updated);
    } catch (err: any) {
      setError(err?.message || "Could not update class booking.");
    } finally {
      setBookingClassId(null);
    }
  }

  const occupancyPct = overview
    ? Math.min(100, Math.round((overview.metrics.checkedInToday / overview.metrics.floorCapacity) * 100))
    : 0;

  return (
    <div className="dash-layout">
      <header className="dash-topbar">
        <div className="dash-brand">
          <span className="dash-brand-pill">IRONPEAK GYM</span>
          <span className="dash-brand-title">Operations Dashboard</span>
        </div>
        <nav className="dash-nav" aria-label="Dashboard sections">
          <button
            type="button"
            className={`dash-nav-tab ${activeTab === "overview" ? "is-active" : ""}`}
            aria-current={activeTab === "overview" ? "page" : undefined}
            onClick={() => setActiveTab("overview")}
          >
            Overview
          </button>
          <button
            type="button"
            className={`dash-nav-tab ${activeTab === "attendance" ? "is-active" : ""}`}
            aria-current={activeTab === "attendance" ? "page" : undefined}
            onClick={() => setActiveTab("attendance")}
          >
            Attendance
          </button>
          <button
            type="button"
            className={`dash-nav-tab ${activeTab === "members" ? "is-active" : ""}`}
            aria-current={activeTab === "members" ? "page" : undefined}
            onClick={() => setActiveTab("members")}
          >
            Members
          </button>
          <button
            type="button"
            className={`dash-nav-tab ${activeTab === "trainers" ? "is-active" : ""}`}
            aria-current={activeTab === "trainers" ? "page" : undefined}
            onClick={() => setActiveTab("trainers")}
          >
            Trainers
          </button>
          <button
            type="button"
            className={`dash-nav-tab ${activeTab === "equipment" ? "is-active" : ""}`}
            aria-current={activeTab === "equipment" ? "page" : undefined}
            onClick={() => setActiveTab("equipment")}
          >
            Equipment
          </button>
          <button
            type="button"
            className={`dash-nav-tab ${activeTab === "payments" ? "is-active" : ""}`}
            aria-current={activeTab === "payments" ? "page" : undefined}
            onClick={() => setActiveTab("payments")}
          >
            Payments
          </button>
          <button
            type="button"
            className={`dash-nav-tab ${activeTab === "reports" ? "is-active" : ""}`}
            aria-current={activeTab === "reports" ? "page" : undefined}
            onClick={() => setActiveTab("reports")}
          >
            Reports
          </button>
          <button
            type="button"
            className={`dash-nav-tab ${activeTab === "users" ? "is-active" : ""}`}
            aria-current={activeTab === "users" ? "page" : undefined}
            onClick={() => setActiveTab("users")}
          >
            User Management
          </button>
          <button
            type="button"
            className={`dash-nav-tab ${activeTab === "profile" ? "is-active" : ""}`}
            aria-current={activeTab === "profile" ? "page" : undefined}
            onClick={() => setActiveTab("profile")}
          >
            Profile
          </button>
          <button
            type="button"
            className={`dash-nav-tab ${activeTab === "settings" ? "is-active" : ""}`}
            aria-current={activeTab === "settings" ? "page" : undefined}
            onClick={() => setActiveTab("settings")}
          >
            Settings
          </button>
        </nav>
        <div className="dash-user-actions">
          <div className="dash-user-meta">
            <span className="dash-user-name">{session.user.name}</span>
            <span className="dash-user-role">{session.user.role}</span>
          </div>
          {activeTab === "overview" && (
            <button type="button" className="dash-btn-secondary" onClick={() => void loadOverview()}>
              Refresh
            </button>
          )}
          <ThemeToggle variant="topbar" />
          <button type="button" className="dash-btn-ghost" onClick={onSignOut}>
            Sign Out
          </button>
        </div>
      </header>

      <main className="dash-main">
        {activeTab === "attendance" ? (
          <AttendancePage token={session.token} />
        ) : activeTab === "members" ? (
          <MembersManagementPage token={session.token} />
        ) : activeTab === "trainers" ? (
          <TrainersManagementPage token={session.token} />
        ) : activeTab === "equipment" ? (
          <EquipmentManagementPage token={session.token} />
        ) : activeTab === "payments" ? (
          <PaymentPage token={session.token} />
        ) : activeTab === "reports" ? (
          <ReportsPage token={session.token} />
        ) : activeTab === "users" ? (
          <UserManagementPage token={session.token} currentUserId={session.user.id} />
        ) : activeTab === "profile" ? (
          <ProfilePage token={session.token} />
        ) : activeTab === "settings" ? (
          <SettingsPage token={session.token} />
        ) : (
          <>
            {error && (
              <div className="dash-alert" role="alert">
                {error}
              </div>
            )}

        {isLoading && !overview ? (
          <div className="dash-loading">Loading gym operations overview...</div>
        ) : overview ? (
          <>
            <section className="dash-kpi-grid" aria-label="Key Gym Metrics">
              <article className="dash-kpi-card">
                <span className="kpi-label">Active Members</span>
                <strong className="kpi-value">{overview.metrics.activeMembers}</strong>
                <span className="kpi-sub">Good standing memberships</span>
              </article>

              <article className="dash-kpi-card">
                <span className="kpi-label">Checked In Today</span>
                <strong className="kpi-value">
                  {overview.metrics.checkedInToday} / {overview.metrics.floorCapacity}
                </strong>
                <div className="kpi-progress" aria-label={`Floor occupancy ${occupancyPct}%`}>
                  <div className="kpi-progress-bar" style={{ width: `${occupancyPct}%` }} />
                </div>
              </article>

              <article className="dash-kpi-card">
                <span className="kpi-label">Monthly Revenue</span>
                <strong className="kpi-value">
                  ${overview.metrics.monthlyRevenue.toLocaleString("en-US")}
                </strong>
                <span className="kpi-sub">Recurring + PT packages</span>
              </article>

              <article className="dash-kpi-card">
                <span className="kpi-label">Classes Today</span>
                <strong className="kpi-value">{overview.metrics.activeClassesToday}</strong>
                <span className="kpi-sub">Scheduled group sessions</span>
              </article>
            </section>

            <section className="dash-content-grid">
              <div className="dash-panel">
                <div className="dash-panel-header">
                  <h2>Today&apos;s Class Schedule</h2>
                  <span>{overview.classes.length} sessions</span>
                </div>
                <div className="class-list">
                  {overview.classes.map((cls) => {
                    const isFull = cls.enrolled >= cls.capacity;
                    const isEmpty = cls.enrolled <= 0;
                    const isBusy = bookingClassId === cls.id;

                    return (
                      <article key={cls.id} className="class-row">
                        <div className="class-info">
                          <div className="class-title-row">
                            <h3>{cls.name}</h3>
                            <span className={`class-status status-${cls.status.toLowerCase()}`}>
                              {cls.status.replace("_", " ")}
                            </span>
                          </div>
                          <p className="class-meta">
                            {cls.startTime} · {cls.room} · Coach {cls.trainer}
                          </p>
                        </div>
                        <div className="class-actions">
                          <span className="class-spots">
                            {cls.enrolled}/{cls.capacity} spots
                          </span>
                          <div className="class-btn-group">
                            <button
                              type="button"
                              className="dash-btn-primary-sm"
                              disabled={isFull || isBusy}
                              onClick={() => void handleClassBooking(cls.id, "enroll")}
                            >
                              Book Spot
                            </button>
                            <button
                              type="button"
                              className="dash-btn-secondary-sm"
                              disabled={isEmpty || isBusy}
                              onClick={() => void handleClassBooking(cls.id, "cancel")}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>

              <div className="dash-panel">
                <div className="dash-panel-header">
                  <h2>Quick Member Check-In</h2>
                  <span>Front desk</span>
                </div>

                <form className="checkin-form" onSubmit={handleCheckIn}>
                  <input
                    type="text"
                    placeholder="Member full name"
                    aria-label="Member full name"
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    disabled={isCheckingIn}
                  />
                  <select
                    aria-label="Membership tier"
                    value={membershipTier}
                    onChange={(e) => setMembershipTier(e.target.value as MembershipTier)}
                    disabled={isCheckingIn}
                  >
                    <option value="STANDARD">Standard</option>
                    <option value="PRO">Pro</option>
                    <option value="ELITE">Elite</option>
                  </select>
                  <button type="submit" className="dash-btn-primary" disabled={isCheckingIn}>
                    {isCheckingIn ? "Checking in..." : "Check In"}
                  </button>
                </form>

                <h3 className="checkin-list-heading">Recent Check-Ins</h3>
                <ul className="checkin-list">
                  {overview.recentCheckIns.map((entry) => (
                    <li key={entry.id} className="checkin-row">
                      <div>
                        <strong>{entry.memberName}</strong>
                        <span className="checkin-time">{entry.checkedInAt}</span>
                      </div>
                      <span className={`tier-badge tier-${entry.membershipTier.toLowerCase()}`}>
                        {entry.membershipTier}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </>
        ) : null}
          </>
        )}
      </main>
    </div>
  );
}
