import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { Equipment, EquipmentCondition, EquipmentStatus } from "@shared/types/equipment";
import {
  createEquipmentRecord,
  deleteEquipmentRecord,
  fetchEquipment,
  updateEquipmentRecord,
} from "../api/equipmentClient";
import "./EquipmentManagementPage.css";

interface EquipmentManagementPageProps {
  token: string;
}

interface EquipmentFormState {
  name: string;
  category: string;
  serialNumber: string;
  location: string;
  status: EquipmentStatus;
  condition: EquipmentCondition;
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
}

const EMPTY_FORM: EquipmentFormState = {
  name: "",
  category: "",
  serialNumber: "",
  location: "",
  status: "AVAILABLE",
  condition: "EXCELLENT",
  lastMaintenanceDate: "",
  nextMaintenanceDate: "",
};

export function EquipmentManagementPage({ token }: EquipmentManagementPageProps) {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<EquipmentStatus | "ALL">("ALL");
  const [conditionFilter, setConditionFilter] = useState<EquipmentCondition | "ALL">("ALL");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EquipmentFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadEquipment = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await fetchEquipment(token);
      setEquipment(list);
    } catch (err: any) {
      setError(err?.message || "Failed to load equipment");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadEquipment();
  }, [loadEquipment]);

  const filteredEquipment = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return equipment.filter((item) => {
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.serialNumber.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query);
      const matchesStatus = statusFilter === "ALL" || item.status === statusFilter;
      const matchesCondition = conditionFilter === "ALL" || item.condition === conditionFilter;
      return matchesQuery && matchesStatus && matchesCondition;
    });
  }, [equipment, searchQuery, statusFilter, conditionFilter]);

  function openCreateForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setIsFormOpen(true);
  }

  function openEditForm(item: Equipment) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category,
      serialNumber: item.serialNumber,
      location: item.location,
      status: item.status,
      condition: item.condition,
      lastMaintenanceDate: item.lastMaintenanceDate,
      nextMaintenanceDate: item.nextMaintenanceDate,
    });
    setError(null);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (
      !form.name.trim() ||
      !form.category.trim() ||
      !form.serialNumber.trim() ||
      !form.location.trim()
    ) {
      setError("Name, category, serial number, and location are required.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingId) {
        const updated = await updateEquipmentRecord(token, editingId, {
          name: form.name.trim(),
          category: form.category.trim(),
          serialNumber: form.serialNumber.trim(),
          location: form.location.trim(),
          status: form.status,
          condition: form.condition,
          ...(form.lastMaintenanceDate ? { lastMaintenanceDate: form.lastMaintenanceDate } : {}),
          ...(form.nextMaintenanceDate ? { nextMaintenanceDate: form.nextMaintenanceDate } : {}),
        });
        setEquipment((prev) => prev.map((item) => (item.id === editingId ? updated : item)));
      } else {
        const created = await createEquipmentRecord(token, {
          name: form.name.trim(),
          category: form.category.trim(),
          serialNumber: form.serialNumber.trim(),
          location: form.location.trim(),
          status: form.status,
          condition: form.condition,
          ...(form.lastMaintenanceDate ? { lastMaintenanceDate: form.lastMaintenanceDate } : {}),
          ...(form.nextMaintenanceDate ? { nextMaintenanceDate: form.nextMaintenanceDate } : {}),
        });
        setEquipment((prev) => [created, ...prev]);
      }
      closeForm();
    } catch (err: any) {
      setError(err?.message || "Failed to save equipment.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: Equipment) {
    setError(null);
    setDeletingId(item.id);
    try {
      await deleteEquipmentRecord(token, item.id);
      setEquipment((prev) => prev.filter((e) => e.id !== item.id));
    } catch (err: any) {
      setError(err?.message || "Failed to delete equipment.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="eq-container" aria-label="Equipment Management">
      <div className="eq-header">
        <div>
          <h2>Equipment Management</h2>
          <p>Track gym machines, serial numbers, locations, condition, and maintenance dates.</p>
        </div>
        <button type="button" className="dash-btn-primary" onClick={openCreateForm}>
          + Add Equipment
        </button>
      </div>

      {error && (
        <div className="dash-alert" role="alert">
          {error}
        </div>
      )}

      {isFormOpen && (
        <form className="eq-form-card" onSubmit={handleSubmit} aria-label="Equipment Form">
          <div className="eq-form-header">
            <h3>{editingId ? "Edit Equipment" : "Add New Equipment"}</h3>
            <button type="button" className="dash-btn-secondary-sm" onClick={closeForm}>
              Cancel
            </button>
          </div>
          <div className="eq-form-grid">
            <label className="eq-field">
              <span>Equipment Name</span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Commercial Treadmill X9"
                disabled={isSaving}
                required
              />
            </label>
            <label className="eq-field">
              <span>Category</span>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                placeholder="Cardio"
                disabled={isSaving}
                required
              />
            </label>
            <label className="eq-field">
              <span>Serial Number</span>
              <input
                type="text"
                value={form.serialNumber}
                onChange={(e) => setForm((prev) => ({ ...prev, serialNumber: e.target.value }))}
                placeholder="IP-TRD-1001"
                disabled={isSaving}
                required
              />
            </label>
            <label className="eq-field">
              <span>Location</span>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                placeholder="Cardio Deck"
                disabled={isSaving}
                required
              />
            </label>
            <label className="eq-field">
              <span>Status</span>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value as EquipmentStatus }))
                }
                disabled={isSaving}
              >
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
                <option value="OUT_OF_SERVICE">OUT OF SERVICE</option>
              </select>
            </label>
            <label className="eq-field">
              <span>Condition</span>
              <select
                value={form.condition}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, condition: e.target.value as EquipmentCondition }))
                }
                disabled={isSaving}
              >
                <option value="EXCELLENT">EXCELLENT</option>
                <option value="GOOD">GOOD</option>
                <option value="FAIR">FAIR</option>
                <option value="NEEDS_REPAIR">NEEDS REPAIR</option>
              </select>
            </label>
            <label className="eq-field">
              <span>Last Maintenance</span>
              <input
                type="date"
                value={form.lastMaintenanceDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, lastMaintenanceDate: e.target.value }))
                }
                disabled={isSaving}
              />
            </label>
            <label className="eq-field">
              <span>Next Maintenance</span>
              <input
                type="date"
                value={form.nextMaintenanceDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, nextMaintenanceDate: e.target.value }))
                }
                disabled={isSaving}
              />
            </label>
          </div>
          <div className="eq-form-actions">
            <button type="submit" className="dash-btn-primary" disabled={isSaving}>
              {isSaving ? "Saving..." : editingId ? "Save Changes" : "Create Equipment"}
            </button>
          </div>
        </form>
      )}

      <div className="eq-panel">
        <div className="eq-toolbar">
          <input
            type="search"
            placeholder="Search by name, category, serial, or location..."
            aria-label="Search equipment"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            aria-label="Filter by equipment status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as EquipmentStatus | "ALL")}
          >
            <option value="ALL">All Statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="OUT_OF_SERVICE">Out of Service</option>
          </select>
          <select
            aria-label="Filter by condition"
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value as EquipmentCondition | "ALL")}
          >
            <option value="ALL">All Conditions</option>
            <option value="EXCELLENT">Excellent</option>
            <option value="GOOD">Good</option>
            <option value="FAIR">Fair</option>
            <option value="NEEDS_REPAIR">Needs Repair</option>
          </select>
        </div>

        {isLoading ? (
          <div className="eq-empty">Loading equipment...</div>
        ) : filteredEquipment.length === 0 ? (
          <div className="eq-empty">No equipment matches the current filters.</div>
        ) : (
          <div className="eq-table-wrap">
            <table className="eq-table">
              <thead>
                <tr>
                  <th>Equipment</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Condition</th>
                  <th>Status</th>
                  <th>Next Maint.</th>
                  <th className="eq-actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEquipment.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="eq-name">{item.name}</div>
                      <div className="eq-serial">{item.serialNumber}</div>
                    </td>
                    <td>{item.category}</td>
                    <td>{item.location}</td>
                    <td>
                      <span className={`eq-cond-badge cond-${item.condition.toLowerCase()}`}>
                        {item.condition.replace("_", " ")}
                      </span>
                    </td>
                    <td>
                      <span className={`eq-status-badge status-${item.status.toLowerCase()}`}>
                        {item.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td>{item.nextMaintenanceDate}</td>
                    <td className="eq-actions-cell">
                      <button
                        type="button"
                        className="dash-btn-secondary-sm"
                        onClick={() => openEditForm(item)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="eq-btn-danger-sm"
                        disabled={deletingId === item.id}
                        onClick={() => void handleDelete(item)}
                      >
                        {deletingId === item.id ? "Deleting..." : "Delete"}
                      </button>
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
