import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { UserProfile } from "@shared/types/profile";
import { fetchProfile, updateProfile } from "../api/profileClient";
import "./ProfilePage.css";

interface ProfilePageProps {
  token: string;
}

export function ProfilePage({ token }: ProfilePageProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchProfile(token);
      setProfile(data);
      setName(data.name);
      setEmail(data.email);
    } catch (err: any) {
      setError(err?.message || "Failed to load profile");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;

    setError(null);
    setStatusMessage(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail) {
      setError("Name and email are required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (newPassword && !currentPassword) {
      setError("Current password is required to set a new password.");
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateProfile(token, {
        name: trimmedName,
        email: trimmedEmail,
        ...(newPassword ? { currentPassword, newPassword } : {}),
      });
      setProfile(updated);
      setName(updated.name);
      setEmail(updated.email);
      setCurrentPassword("");
      setNewPassword("");
      setStatusMessage("Profile updated successfully.");
    } catch (err: any) {
      setError(err?.message || "Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  }

  function handleReset() {
    if (!profile) return;
    setName(profile.name);
    setEmail(profile.email);
    setCurrentPassword("");
    setNewPassword("");
    setError(null);
    setStatusMessage(null);
  }

  return (
    <section className="prof-container" aria-label="Profile">
      <div className="prof-header">
        <div>
          <h2>My Profile</h2>
          <p>View and update your account details and password.</p>
        </div>
        <button
          type="button"
          className="dash-btn-secondary"
          disabled={isLoading || isSaving}
          onClick={() => void loadProfile()}
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="dash-alert" role="alert">
          {error}
        </div>
      )}

      {statusMessage && (
        <div className="prof-success" role="status">
          {statusMessage}
        </div>
      )}

      {isLoading && !profile ? (
        <div className="dash-loading">Loading profile...</div>
      ) : profile ? (
        <form className="prof-form" onSubmit={handleSubmit}>
          <div className="prof-panel">
            <h3>Account Overview</h3>
            <div className="prof-meta-grid">
              <div className="prof-meta-item">
                <span className="prof-meta-label">Name</span>
                <strong className="prof-meta-value">{profile.name}</strong>
              </div>
              <div className="prof-meta-item">
                <span className="prof-meta-label">Email</span>
                <strong className="prof-meta-value">{profile.email}</strong>
              </div>
              <div className="prof-meta-item">
                <span className="prof-meta-label">Role</span>
                <span className="prof-role-badge">{profile.role}</span>
              </div>
              <div className="prof-meta-item">
                <span className="prof-meta-label">Status</span>
                <span className="prof-meta-value">{profile.status}</span>
              </div>
            </div>
          </div>

          <div className="prof-panel">
            <h3>Edit Profile Details</h3>
            <div className="prof-grid">
              <label className="prof-field">
                <span>Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isSaving}
                  required
                />
              </label>

              <label className="prof-field">
                <span>Email Address</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSaving}
                  required
                />
              </label>

              <label className="prof-field">
                <span>Current Password (optional)</span>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  disabled={isSaving}
                  placeholder="Required only when changing password"
                />
              </label>

              <label className="prof-field">
                <span>New Password (optional)</span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={isSaving}
                  placeholder="Leave blank to keep current password"
                />
              </label>
            </div>

            <div className="prof-actions">
              <button
                type="button"
                className="dash-btn-secondary"
                disabled={isSaving}
                onClick={handleReset}
              >
                Reset
              </button>
              <button type="submit" className="dash-btn-primary" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </form>
      ) : null}
    </section>
  );
}
