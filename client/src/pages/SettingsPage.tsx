import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { GymSettings } from "@shared/types/settings";
import { fetchSettings, resetGymSettings, saveGymSettings } from "../api/settingsClient";
import { useTheme } from "../context/ThemeContext";
import "./SettingsPage.css";

interface SettingsPageProps {
  token: string;
}

export function SettingsPage({ token }: SettingsPageProps) {
  const { theme, toggleTheme } = useTheme();
  const [settings, setSettings] = useState<GymSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchSettings(token);
      setSettings(data);
    } catch (err: any) {
      setError(err?.message || "Failed to load settings");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!settings) return;

    setError(null);
    setStatusMessage(null);

    if (!settings.gymName.trim() || !settings.contactEmail.trim()) {
      setError("Gym name and contact email are required.");
      return;
    }

    setIsSaving(true);
    try {
      const updated = await saveGymSettings(token, {
        gymName: settings.gymName,
        contactEmail: settings.contactEmail,
        contactPhone: settings.contactPhone,
        address: settings.address,
        timezone: settings.timezone,
        currency: settings.currency,
        maxFloorCapacity: settings.maxFloorCapacity,
        operatingHours: settings.operatingHours,
        notifications: settings.notifications,
      });
      setSettings(updated);
      setStatusMessage("Settings saved successfully.");
    } catch (err: any) {
      setError(err?.message || "Failed to save settings.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleReset() {
    setError(null);
    setStatusMessage(null);
    setIsSaving(true);
    try {
      const restored = await resetGymSettings(token);
      setSettings(restored);
      setStatusMessage("Default settings restored.");
    } catch (err: any) {
      setError(err?.message || "Failed to reset settings.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="set-container" aria-label="Settings">
      <div className="set-header">
        <div>
          <h2>Gym Settings</h2>
          <p>Configure facility profile, operating hours, notifications, and appearance.</p>
        </div>
        <button
          type="button"
          className="dash-btn-secondary"
          disabled={isSaving || isLoading}
          onClick={() => void handleReset()}
        >
          Reset Defaults
        </button>
      </div>

      {error && (
        <div className="dash-alert" role="alert">
          {error}
        </div>
      )}

      {statusMessage && (
        <div className="set-success" role="status">
          {statusMessage}
        </div>
      )}

      {isLoading || !settings ? (
        <div className="set-empty">Loading gym settings...</div>
      ) : (
        <form className="set-form" onSubmit={handleSubmit}>
          <div className="set-panel">
            <h3>Facility Profile</h3>
            <div className="set-grid">
              <label className="set-field">
                <span>Gym Name</span>
                <input
                  type="text"
                  value={settings.gymName}
                  onChange={(e) => setSettings({ ...settings, gymName: e.target.value })}
                  disabled={isSaving}
                  required
                />
              </label>
              <label className="set-field">
                <span>Contact Email</span>
                <input
                  type="email"
                  value={settings.contactEmail}
                  onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                  disabled={isSaving}
                  required
                />
              </label>
              <label className="set-field">
                <span>Contact Phone</span>
                <input
                  type="tel"
                  value={settings.contactPhone}
                  onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                  disabled={isSaving}
                />
              </label>
              <label className="set-field">
                <span>Max Floor Capacity</span>
                <input
                  type="number"
                  min={10}
                  max={5000}
                  value={settings.maxFloorCapacity}
                  onChange={(e) =>
                    setSettings({ ...settings, maxFloorCapacity: Number(e.target.value) })
                  }
                  disabled={isSaving}
                />
              </label>
              <label className="set-field">
                <span>Timezone</span>
                <input
                  type="text"
                  value={settings.timezone}
                  onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                  disabled={isSaving}
                />
              </label>
              <label className="set-field">
                <span>Currency</span>
                <select
                  value={settings.currency}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      currency: e.target.value as GymSettings["currency"],
                    })
                  }
                  disabled={isSaving}
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </label>
              <label className="set-field set-field-full">
                <span>Address</span>
                <input
                  type="text"
                  value={settings.address}
                  onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                  disabled={isSaving}
                />
              </label>
            </div>
          </div>

          <div className="set-panel">
            <h3>Operating Hours</h3>
            <div className="set-grid">
              <label className="set-field">
                <span>Weekday Open</span>
                <input
                  type="time"
                  value={settings.operatingHours.weekdayOpen}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      operatingHours: { ...settings.operatingHours, weekdayOpen: e.target.value },
                    })
                  }
                  disabled={isSaving}
                />
              </label>
              <label className="set-field">
                <span>Weekday Close</span>
                <input
                  type="time"
                  value={settings.operatingHours.weekdayClose}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      operatingHours: { ...settings.operatingHours, weekdayClose: e.target.value },
                    })
                  }
                  disabled={isSaving}
                />
              </label>
              <label className="set-field">
                <span>Weekend Open</span>
                <input
                  type="time"
                  value={settings.operatingHours.weekendOpen}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      operatingHours: { ...settings.operatingHours, weekendOpen: e.target.value },
                    })
                  }
                  disabled={isSaving}
                />
              </label>
              <label className="set-field">
                <span>Weekend Close</span>
                <input
                  type="time"
                  value={settings.operatingHours.weekendClose}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      operatingHours: { ...settings.operatingHours, weekendClose: e.target.value },
                    })
                  }
                  disabled={isSaving}
                />
              </label>
            </div>
          </div>

          <div className="set-panel">
            <h3>Notifications &amp; Appearance</h3>
            <div className="set-toggles">
              <label className="set-checkbox">
                <input
                  type="checkbox"
                  checked={settings.notifications.emailReminders}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notifications: {
                        ...settings.notifications,
                        emailReminders: e.target.checked,
                      },
                    })
                  }
                  disabled={isSaving}
                />
                <span>Send member class &amp; renewal email reminders</span>
              </label>
              <label className="set-checkbox">
                <input
                  type="checkbox"
                  checked={settings.notifications.paymentReceipts}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notifications: {
                        ...settings.notifications,
                        paymentReceipts: e.target.checked,
                      },
                    })
                  }
                  disabled={isSaving}
                />
                <span>Email automatic payment receipts</span>
              </label>
              <label className="set-checkbox">
                <input
                  type="checkbox"
                  checked={settings.notifications.maintenanceAlerts}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notifications: {
                        ...settings.notifications,
                        maintenanceAlerts: e.target.checked,
                      },
                    })
                  }
                  disabled={isSaving}
                />
                <span>Notify staff when equipment maintenance is due</span>
              </label>
              <label className="set-checkbox">
                <input
                  type="checkbox"
                  checked={settings.notifications.capacityWarnings}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notifications: {
                        ...settings.notifications,
                        capacityWarnings: e.target.checked,
                      },
                    })
                  }
                  disabled={isSaving}
                />
                <span>Alert front desk when floor occupancy exceeds 85%</span>
              </label>
            </div>

            <div className="set-theme-row">
              <span>Current Interface Theme: <strong>{theme.toUpperCase()}</strong></span>
              <button type="button" className="dash-btn-secondary" onClick={toggleTheme}>
                Toggle Theme
              </button>
            </div>
          </div>

          <div className="set-actions">
            <button type="submit" className="dash-btn-primary" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
