import type {
  CreateTrainerInput,
  DayOfWeek,
  Trainer,
  TrainerAvailabilitySlot,
  UpdateTrainerInput,
} from "../../shared/types/trainers";

const WEEK_DAYS: DayOfWeek[] = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export function createDefaultAvailability(
  activeDays: DayOfWeek[] = ["MON", "TUE", "WED", "THU", "FRI"],
  startTime = "08:00",
  endTime = "16:00"
): TrainerAvailabilitySlot[] {
  return WEEK_DAYS.map((day) => ({
    day,
    startTime,
    endTime,
    available: activeDays.includes(day),
  }));
}

function cloneTrainer(trainer: Trainer): Trainer {
  return {
    ...trainer,
    certifications: [...trainer.certifications],
    availability: trainer.availability.map((slot) => ({ ...slot })),
  };
}

const initialTrainers: () => Trainer[] = () => {
  const now = "2026-12-01T08:00:00.000Z";
  return [
    {
      id: "trn_01",
      name: "Jordan Lee",
      email: "jordan.lee@ironpeakgym.com",
      phone: "555-0201",
      specialty: "HIIT & Conditioning",
      certifications: ["NASM-CPT", "TRX Qualified", "CPR/AED"],
      hourlyRate: 75,
      rating: 4.9,
      availability: createDefaultAvailability(["MON", "TUE", "WED", "THU", "FRI"], "07:00", "15:00"),
      status: "ACTIVE",
      hireDate: "2024-06-15",
      updatedAt: now,
    },
    {
      id: "trn_02",
      name: "Marcus Vance",
      email: "marcus.vance@ironpeakgym.com",
      phone: "555-0214",
      specialty: "Olympic Barbell & Strength",
      certifications: ["CSCS", "USAW Level 1", "CPR/AED"],
      hourlyRate: 85,
      rating: 4.8,
      availability: createDefaultAvailability(["MON", "WED", "FRI", "SAT"], "09:00", "18:00"),
      status: "ACTIVE",
      hireDate: "2025-01-10",
      updatedAt: now,
    },
    {
      id: "trn_03",
      name: "Elena Rostova",
      email: "elena.rostova@ironpeakgym.com",
      phone: "555-0229",
      specialty: "Mobility & Recovery",
      certifications: ["ACE-CPT", "FRCms", "RYT-200"],
      hourlyRate: 70,
      rating: 4.7,
      availability: createDefaultAvailability(["TUE", "THU", "SAT", "SUN"], "10:00", "17:00"),
      status: "ON_LEAVE",
      hireDate: "2025-04-03",
      updatedAt: now,
    },
    {
      id: "trn_04",
      name: "Devon Sterling",
      email: "devon.sterling@ironpeakgym.com",
      phone: "555-0248",
      specialty: "Endurance & Cycling",
      certifications: ["Spinning Certified", "ISSA-CPT"],
      hourlyRate: 65,
      rating: 4.6,
      availability: createDefaultAvailability(["MON", "TUE", "THU"], "06:00", "14:00"),
      status: "INACTIVE",
      hireDate: "2023-09-20",
      updatedAt: now,
    },
  ];
};

let trainers: Trainer[] = initialTrainers();

export function resetTrainerStore(): void {
  trainers = initialTrainers();
}

export function listTrainers(): Trainer[] {
  return trainers.map(cloneTrainer);
}

export function getTrainerById(id: string): Trainer | undefined {
  const found = trainers.find((trainer) => trainer.id === id);
  return found ? cloneTrainer(found) : undefined;
}

export function findTrainerByEmail(email: string): Trainer | undefined {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return undefined;
  const found = trainers.find((trainer) => trainer.email.toLowerCase() === normalized);
  return found ? cloneTrainer(found) : undefined;
}

export function createTrainer(input: CreateTrainerInput): Trainer {
  const normalizedEmail = input.email.trim().toLowerCase();
  if (findTrainerByEmail(normalizedEmail)) {
    throw new Error("EMAIL_EXISTS");
  }

  const now = new Date().toISOString();
  const created: Trainer = {
    id: `trn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: input.name.trim(),
    email: normalizedEmail,
    phone: input.phone.trim(),
    specialty: input.specialty.trim(),
    certifications: (input.certifications ?? [])
      .map((c) => c.trim())
      .filter((c) => c.length > 0),
    hourlyRate: input.hourlyRate !== undefined ? Number(input.hourlyRate) : 65,
    rating: input.rating !== undefined ? Number(input.rating) : 5.0,
    availability:
      input.availability && input.availability.length > 0
        ? input.availability.map((slot) => ({ ...slot }))
        : createDefaultAvailability(),
    status: input.status ?? "ACTIVE",
    hireDate: input.hireDate ?? now.slice(0, 10),
    updatedAt: now,
  };

  trainers = [created, ...trainers];
  return cloneTrainer(created);
}

export function updateTrainer(id: string, input: UpdateTrainerInput): Trainer {
  const index = trainers.findIndex((trainer) => trainer.id === id);
  if (index === -1) {
    throw new Error("TRAINER_NOT_FOUND");
  }

  const existing = trainers[index];
  const nextEmail = input.email !== undefined ? input.email.trim().toLowerCase() : existing.email;
  if (nextEmail !== existing.email) {
    const duplicate = findTrainerByEmail(nextEmail);
    if (duplicate && duplicate.id !== id) {
      throw new Error("EMAIL_EXISTS");
    }
  }

  const updated: Trainer = {
    ...existing,
    name: input.name !== undefined ? input.name.trim() : existing.name,
    email: nextEmail,
    phone: input.phone !== undefined ? input.phone.trim() : existing.phone,
    specialty: input.specialty !== undefined ? input.specialty.trim() : existing.specialty,
    certifications:
      input.certifications !== undefined
        ? input.certifications.map((c) => c.trim()).filter((c) => c.length > 0)
        : [...existing.certifications],
    hourlyRate:
      input.hourlyRate !== undefined ? Number(input.hourlyRate) : existing.hourlyRate,
    rating: input.rating !== undefined ? Number(input.rating) : existing.rating,
    availability:
      input.availability !== undefined
        ? input.availability.map((slot) => ({ ...slot }))
        : existing.availability.map((slot) => ({ ...slot })),
    status: input.status ?? existing.status,
    updatedAt: new Date().toISOString(),
  };

  trainers[index] = updated;
  return cloneTrainer(updated);
}

export function deleteTrainer(id: string): boolean {
  const before = trainers.length;
  trainers = trainers.filter((trainer) => trainer.id !== id);
  return trainers.length < before;
}
