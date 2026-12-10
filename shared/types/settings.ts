export interface OperatingHours {
  weekdayOpen: string;
  weekdayClose: string;
  weekendOpen: string;
  weekendClose: string;
}

export interface NotificationPreferences {
  emailReminders: boolean;
  paymentReceipts: boolean;
  maintenanceAlerts: boolean;
  capacityWarnings: boolean;
}

export interface GymSettings {
  gymName: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  timezone: string;
  currency: "USD" | "EUR" | "GBP";
  maxFloorCapacity: number;
  operatingHours: OperatingHours;
  notifications: NotificationPreferences;
  updatedAt: string;
}

export interface UpdateGymSettingsRequest {
  gymName?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  timezone?: string;
  currency?: "USD" | "EUR" | "GBP";
  maxFloorCapacity?: number;
  operatingHours?: Partial<OperatingHours>;
  notifications?: Partial<NotificationPreferences>;
}

export interface SettingsResponse {
  success: true;
  settings: GymSettings;
}

export interface SettingsErrorResponse {
  success: false;
  error: string;
}
