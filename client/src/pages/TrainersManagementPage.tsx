import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type {
  DayOfWeek,
  Trainer,
  TrainerAvailabilitySlot,
  TrainerStatus,
} from "@shared/types/trainers";
import {
  createTrainerRecord,
  deleteTrainerRecord,
  fetchTrainers,
  updateTrainerRecord,
} from "../api/trainerClient";
import "./TrainersManagementPage.css";

interface TrainersManagementPageProps {
  token: string;
}

const WEEK_DAYS: DayOfWeek[] = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

function createEmptySchedule(): TrainerAvailabilitySlot[] {
  return WEEK_DAYS.map((day) => ({
    day,
    startTime: "08:00",
    endTime: "16:00",
    available: day !== "SAT" && day !== "SUN",
  }));
}

interface TrainerFormState {
  name: string;
  email: string;
  phone: string;
  specialty: string;
  certificationsText: string;
  hourlyRate: string;
  rating: string;
  availability: TrainerAvailabilitySlot[];
  status: TrainerStatus;
}

function createEmptyForm(): TrainerFormState {
  return {
    name: "",
    email: "",
    phone: "",
    specialty: "",
    certificationsText: "",
    hourlyRate: "75",
    rating: "4.8",
    availability: createEmptySchedule(),
    status: "ACTIVE",
  };
}

export function TrainersManagementPage({ token }: TrainersManagementPageProps) {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TrainerStatus | "ALL">("ALL");

  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTrainerId, setEditingTrainerId] = useState<string | null>(null);
  const [form, setForm] = useState<TrainerFormState>(createEmptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadTrainers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await fetchTrainers(token);
      setTrainers(list);
    } catch (err: any) {
      setError(err?.message || "Failed to load trainers");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadTrainers();
  }, [loadTrainers]);

  const filteredTrainers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return trainers.filter((trainer) => {
      const matchesQuery =
        !query ||
        trainer.name.toLowerCase().includes(query) ||
        trainer.email.toLowerCase().includes(query) ||
        trainer.specialty.toLowerCase().includes(query) ||
        trainer.phone.toLowerCase().includes(query) ||
        trainer.certifications.some((c) => c.toLowerCase().includes(query));
      const matchesStatus = statusFilter === "ALL" || trainer.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [trainers, searchQuery, statusFilter]);

  function openCreateForm() {
    setEditingTrainerId(null);
    setForm(createEmptyForm());
    setError(null);
    setIsFormOpen(true);
  }

  function openEditForm(trainer: Trainer) {
    setEditingTrainerId(trainer.id);
    setForm({
      name: trainer.name,
      email: trainer.email,
      phone: trainer.phone,
      specialty: trainer.specialty,
      certificationsText: trainer.certifications.join(", "),
      hourlyRate: String(trainer.hourlyRate),
      rating: String(trainer.rating),
      availability:
        trainer.availability.length > 0
          ? trainer.availability.map((slot) => ({ ...slot }))
          : createEmptySchedule(),
      status: trainer.status,
    });
    setError(null);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingTrainerId(null);
    setForm(createEmptyForm());
  }

  function updateScheduleSlot(
    day: DayOfWeek,
    patch: Partial<Omit<TrainerAvailabilitySlot, "day">>
  ) {
    setForm((prev) => ({
      ...prev,
      availability: prev.availability.map((slot) =>
        slot.day === day ? { ...slot, ...patch } : slot
      ),
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.specialty.trim()) {
      setError("Name, email, phone, and specialty are required.");
      return;
    }

    const hourlyRate = Number(form.hourlyRate);
    const rating = Number(form.rating);
    const certifications = form.certificationsText
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    setIsSaving(true);
    try {
      if (editingTrainerId) {
        const updated = await updateTrainerRecord(token, editingTrainerId, {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          specialty: form.specialty.trim(),
          certifications,
          hourlyRate,
          rating,
          availability: form.availability,
          status: form.status,
        });
        setTrainers((prev) => prev.map((t) => (t.id === editingTrainerId ? updated : t)));
        if (selectedTrainer?.id === editingTrainerId) {
          setSelectedTrainer(updated);
        }
      } else {
        const created = await createTrainerRecord(token, {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          specialty: form.specialty.trim(),
          certifications,
          hourlyRate,
          rating,
          availability: form.availability,
          status: form.status,
        });
        setTrainers((prev) => [created, ...prev]);
      }
      closeForm();
    } catch (err: any) {
      setError(err?.message || "Failed to save trainer.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(trainer: Trainer) {
    setError(null);
    setDeletingId(trainer.id);
    try {
      await deleteTrainerRecord(token, trainer.id);
      setTrainers((prev) => prev.filter((t) => t.id !== trainer.id));
      if (selectedTrainer?.id === trainer.id) {
        setSelectedTrainer(null);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to delete trainer.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="tm-container" aria-label="Trainers Management">
      <div className="tm-header">
        <div>
          <h2>Trainers Management</h2>
          <p>
            Manage coaching staff, certifications, hourly rates, ratings, and weekly schedules.
          </p>
        </div>
        <button type="button" className="dash-btn-primary" onClick={openCreateForm}>
          + Add Trainer
        </button>
      </div>

      {error && (
        <div className="dash-alert" role="alert">
          {error}
        </div>
      )}

      {selectedTrainer && (
        <article className="tm-detail-card" aria-label="Trainer Profile Detail">
          <div className="tm-detail-header">
            <div>
              <div className="tm-detail-title-row">
                <h3>{selectedTrainer.name}</h3>
                <span className={`tm-status-badge status-${selectedTrainer.status.toLowerCase()}`}>
                  {selectedTrainer.status.replace("_", " ")}
                </span>
              </div>
              <p className="tm-detail-sub">
                {selectedTrainer.specialty} · {selectedTrainer.email} · {selectedTrainer.phone}
              </p>
            </div>
            <div className="tm-detail-actions">
              <button
                type="button"
                className="dash-btn-secondary-sm"
                onClick={() => openEditForm(selectedTrainer)}
              >
                Edit Profile
              </button>
              <button
                type="button"
                className="dash-btn-secondary-sm"
                onClick={() => setSelectedTrainer(null)}
              >
                Close
              </button>
            </div>
          </div>

          <div className="tm-detail-metrics">
            <div className="tm-metric-box">
              <span>Hourly Rate</span>
              <strong>${selectedTrainer.hourlyRate}/hr</strong>
            </div>
            <div className="tm-metric-box">
              <span>Client Rating</span>
              <strong>★ {selectedTrainer.rating.toFixed(1)} / 5.0</strong>
            </div>
            <div className="tm-metric-box">
              <span>Hired</span>
              <strong>{selectedTrainer.hireDate}</strong>
            </div>
          </div>

          <div className="tm-detail-section">
            <h4>Certifications</h4>
            {selectedTrainer.certifications.length === 0 ? (
              <span className="tm-muted">No certifications listed</span>
            ) : (
              <div className="tm-cert-list">
                {selectedTrainer.certifications.map((cert) => (
                  <span key={cert} className="tm-cert-badge">
                    {cert}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="tm-detail-section">
            <h4>Weekly Availability Schedule</h4>
            <div className="tm-schedule-grid">
              {selectedTrainer.availability.map((slot) => (
                <div
                  key={slot.day}
                  className={`tm-schedule-pill ${slot.available ? "is-open" : "is-off"}`}
                >
                  <strong>{slot.day}</strong>
                  <span>{slot.available ? `${slot.startTime} – ${slot.endTime}` : "Off"}</span>
                </div>
              ))}
            </div>
          </div>
        </article>
      )}

      {isFormOpen && (
        <form className="tm-form-card" onSubmit={handleSubmit} aria-label="Trainer Form">
          <div className="tm-form-header">
            <h3>{editingTrainerId ? "Edit Trainer" : "Add New Trainer"}</h3>
            <button type="button" className="dash-btn-secondary-sm" onClick={closeForm}>
              Cancel
            </button>
          </div>
          <div className="tm-form-grid">
            <label className="tm-field">
              <span>Full Name</span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Jordan Lee"
                disabled={isSaving}
                required
              />
            </label>
            <label className="tm-field">
              <span>Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="trainer@ironpeakgym.com"
                disabled={isSaving}
                required
              />
            </label>
            <label className="tm-field">
              <span>Phone</span>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder="555-0201"
                disabled={isSaving}
                required
              />
            </label>
            <label className="tm-field">
              <span>Specialty</span>
              <input
                type="text"
                value={form.specialty}
                onChange={(e) => setForm((prev) => ({ ...prev, specialty: e.target.value }))}
                placeholder="HIIT & Conditioning"
                disabled={isSaving}
                required
              />
            </label>
            <label className="tm-field">
              <span>Hourly Rate ($)</span>
              <input
                type="number"
                min={1}
                max={1000}
                value={form.hourlyRate}
                onChange={(e) => setForm((prev) => ({ ...prev, hourlyRate: e.target.value }))}
                disabled={isSaving}
              />
            </label>
            <label className="tm-field">
              <span>Rating (1–5)</span>
              <input
                type="number"
                min={1}
                max={5}
                step="0.1"
                value={form.rating}
                onChange={(e) => setForm((prev) => ({ ...prev, rating: e.target.value }))}
                disabled={isSaving}
              />
            </label>
            <label className="tm-field">
              <span>Status</span>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value as TrainerStatus }))
                }
                disabled={isSaving}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="ON_LEAVE">ON LEAVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </label>
            <label className="tm-field">
              <span>Certifications (comma-separated)</span>
              <input
                type="text"
                value={form.certificationsText}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, certificationsText: e.target.value }))
                }
                placeholder="NASM-CPT, CPR/AED"
                disabled={isSaving}
              />
            </label>
            <div className="tm-field tm-field-full">
              <span>Weekly Availability</span>
              <div className="tm-schedule-editor">
                {form.availability.map((slot) => (
                  <div key={slot.day} className="tm-schedule-editor-row">
                    <label className="tm-day-toggle">
                      <input
                        type="checkbox"
                        checked={slot.available}
                        onChange={(e) =>
                          updateScheduleSlot(slot.day, { available: e.target.checked })
                        }
                        disabled={isSaving}
                      />
                      <span>{slot.day}</span>
                    </label>
                    <input
                      type="time"
                      aria-label={`${slot.day} start time`}
                      value={slot.startTime}
                      disabled={!slot.available || isSaving}
                      onChange={(e) => updateScheduleSlot(slot.day, { startTime: e.target.value })}
                    />
                    <span>to</span>
                    <input
                      type="time"
                      aria-label={`${slot.day} end time`}
                      value={slot.endTime}
                      disabled={!slot.available || isSaving}
                      onChange={(e) => updateScheduleSlot(slot.day, { endTime: e.target.value })}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="tm-form-actions">
            <button type="submit" className="dash-btn-primary" disabled={isSaving}>
              {isSaving ? "Saving..." : editingTrainerId ? "Save Changes" : "Create Trainer"}
            </button>
          </div>
        </form>
      )}

      <div className="tm-panel">
        <div className="tm-toolbar">
          <input
            type="search"
            placeholder="Search by name, email, specialty, or certification..."
            aria-label="Search trainers"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            aria-label="Filter by trainer status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as TrainerStatus | "ALL")}
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="ON_LEAVE">On Leave</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>

        {isLoading ? (
          <div className="tm-empty">Loading trainers...</div>
        ) : filteredTrainers.length === 0 ? (
          <div className="tm-empty">No trainers match the current filters.</div>
        ) : (
          <div className="tm-table-wrap">
            <table className="tm-table">
              <thead>
                <tr>
                  <th>Trainer</th>
                  <th>Specialty &amp; Certs</th>
                  <th>Rate</th>
                  <th>Rating</th>
                  <th>Availability</th>
                  <th>Status</th>
                  <th className="tm-actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTrainers.map((trainer) => {
                  const activeDays = trainer.availability
                    .filter((s) => s.available)
                    .map((s) => s.day)
                    .join(", ");

                  return (
                    <tr key={trainer.id}>
                      <td>
                        <div className="tm-trainer-name">{trainer.name}</div>
                        <div className="tm-trainer-email">{trainer.email}</div>
                      </td>
                      <td>
                        <div>{trainer.specialty}</div>
                        <div className="tm-cert-inline">
                          {trainer.certifications.slice(0, 2).map((cert) => (
                            <span key={cert} className="tm-cert-badge">
                              {cert}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="tm-rate">${trainer.hourlyRate}/hr</td>
                      <td className="tm-rating">★ {trainer.rating.toFixed(1)}</td>
                      <td className="tm-days">{activeDays || "Unscheduled"}</td>
                      <td>
                        <span className={`tm-status-badge status-${trainer.status.toLowerCase()}`}>
                          {trainer.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="tm-actions-cell">
                        <button
                          type="button"
                          className="dash-btn-secondary-sm"
                          onClick={() => setSelectedTrainer(trainer)}
                        >
                          View
                        </button>
                        <button
                          type="button"
                          className="dash-btn-secondary-sm"
                          onClick={() => openEditForm(trainer)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="tm-btn-danger-sm"
                          disabled={deletingId === trainer.id}
                          onClick={() => void handleDelete(trainer)}
                        >
                          {deletingId === trainer.id ? "Deleting..." : "Delete"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
