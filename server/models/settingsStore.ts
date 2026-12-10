import type { GymSettings, UpdateGymSettingsRequest } from "../../shared/types/settings";

const defaultSettings: () => GymSettings = () => ({
  gymName: "IronPeak Gym",
  contactEmail: "support@ironpeakgym.com",
  contactPhone: "555-0100",
  address: "742 Summit Ave, Suite 200, Denver, CO",
  timezone: "America/Denver",
  currency: "USD",
  maxFloorCapacity: 120,
  operatingHours: {
    weekdayOpen: "05:30",
    weekdayClose: "22:00",
    weekendOpen: "07:00",
    weekendClose: "20:00",
  },
  notifications: {
    emailReminders: true,
    paymentReceipts: true,
    maintenanceAlerts: true,
    capacityWarnings: false,
  },
  updatedAt: "2026-12-01T08:00:00.000Z",
});

let currentSettings: GymSettings = defaultSettings();

function cloneSettings(s: GymSettings): GymSettings {
  return {
    ...s,
    operatingHours: { ...s.operatingHours },
    notifications: { ...s.notifications },
  };
}

export function resetSettingsStore(): GymSettings {
  currentSettings = defaultSettings();
  return cloneSettings(currentSettings);
}

export function getSettings(): GymSettings {
  return cloneSettings(currentSettings);
}

export function saveSettings(patch: UpdateGymSettingsRequest): GymSettings {
  currentSettings = {
    ...currentSettings,
    gymName: patch.gymName !== undefined ? patch.gymName.trim() : currentSettings.gymName,
    contactEmail:
      patch.contactEmail !== undefined
        ? patch.contactEmail.trim().toLowerCase()
        : currentSettings.contactEmail,
    contactPhone:
      patch.contactPhone !== undefined ? patch.contactPhone.trim() : currentSettings.contactPhone,
    address: patch.address !== undefined ? patch.address.trim() : currentSettings.address,
    timezone: patch.timezone !== undefined ? patch.timezone.trim() : currentSettings.timezone,
    currency: patch.currency ?? currentSettings.currency,
    maxFloorCapacity:
      patch.maxFloorCapacity !== undefined
        ? Number(patch.maxFloorCapacity)
        : currentSettings.maxFloorCapacity,
    operatingHours: {
      ...currentSettings.operatingHours,
      ...(patch.operatingHours ?? {}),
    },
    notifications: {
      ...currentSettings.notifications,
      ...(patch.notifications ?? {}),
    },
    updatedAt: new Date().toISOString(),
  };

  return cloneSettings(currentSettings);
}
