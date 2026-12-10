export type TrainerStatus = "ACTIVE" | "ON_LEAVE" | "INACTIVE";
export type DayOfWeek = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";

export interface TrainerAvailabilitySlot {
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  available: boolean;
}

export interface Trainer {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialty: string;
  certifications: string[];
  hourlyRate: number;
  rating: number;
  availability: TrainerAvailabilitySlot[];
  status: TrainerStatus;
  hireDate: string;
  updatedAt: string;
}

export interface CreateTrainerInput {
  name: string;
  email: string;
  phone: string;
  specialty: string;
  certifications?: string[];
  hourlyRate?: number;
  rating?: number;
  availability?: TrainerAvailabilitySlot[];
  status?: TrainerStatus;
  hireDate?: string;
}

export interface UpdateTrainerInput {
  name?: string;
  email?: string;
  phone?: string;
  specialty?: string;
  certifications?: string[];
  hourlyRate?: number;
  rating?: number;
  availability?: TrainerAvailabilitySlot[];
  status?: TrainerStatus;
}

export interface TrainerListResponse {
  success: true;
  trainers: Trainer[];
}

export interface TrainerMutationResponse {
  success: true;
  trainer: Trainer;
}

export interface TrainerErrorResponse {
  success: false;
  error: string;
}
