import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { Member, MembershipPlan, MemberStatus } from "@shared/types/members";
import {
  createMemberRecord,
  deleteMemberRecord,
  fetchMembers,
  updateMemberRecord,
} from "../api/memberClient";
import "./MembersManagementPage.css";

interface MembersManagementPageProps {
  token: string;
}

interface MemberFormState {
  name: string;
  email: string;
  phone: string;
  plan: MembershipPlan;
  status: MemberStatus;
}

const EMPTY_FORM: MemberFormState = {
  name: "",
  email: "",
  phone: "",
  plan: "PRO",
  status: "ACTIVE",
};

export function MembersManagementPage({ token }: MembersManagementPageProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [planFilter, setPlanFilter] = useState<MembershipPlan | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<MemberStatus | "ALL">("ALL");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [form, setForm] = useState<MemberFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadMembers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await fetchMembers(token);
      setMembers(list);
    } catch (err: any) {
      setError(err?.message || "Failed to load members");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  const filteredMembers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return members.filter((member) => {
      const matchesQuery =
        !query ||
        member.name.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query) ||
        member.phone.toLowerCase().includes(query);
      const matchesPlan = planFilter === "ALL" || member.plan === planFilter;
      const matchesStatus = statusFilter === "ALL" || member.status === statusFilter;
      return matchesQuery && matchesPlan && matchesStatus;
    });
  }, [members, searchQuery, planFilter, statusFilter]);

  function openCreateForm() {
    setEditingMemberId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setIsFormOpen(true);
  }

  function openEditForm(member: Member) {
    setEditingMemberId(member.id);
    setForm({
      name: member.name,
      email: member.email,
      phone: member.phone,
      plan: member.plan,
      status: member.status,
    });
    setError(null);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingMemberId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      setError("Name, email, and phone number are required.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingMemberId) {
        const updated = await updateMemberRecord(token, editingMemberId, {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          plan: form.plan,
          status: form.status,
        });
        setMembers((prev) => prev.map((m) => (m.id === editingMemberId ? updated : m)));
      } else {
        const created = await createMemberRecord(token, {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          plan: form.plan,
          status: form.status,
        });
        setMembers((prev) => [created, ...prev]);
      }
      closeForm();
    } catch (err: any) {
      setError(err?.message || "Failed to save member.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(member: Member) {
    setError(null);
    setDeletingId(member.id);
    try {
      await deleteMemberRecord(token, member.id);
      setMembers((prev) => prev.filter((m) => m.id !== member.id));
    } catch (err: any) {
      setError(err?.message || "Failed to delete member.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="mm-container" aria-label="Members Management">
      <div className="mm-header">
        <div>
          <h2>Members Management</h2>
          <p>Manage gym memberships, plans, contact details, and active status.</p>
        </div>
        <button type="button" className="dash-btn-primary" onClick={openCreateForm}>
          + Add Member
        </button>
      </div>

      {error && (
        <div className="dash-alert" role="alert">
          {error}
        </div>
      )}

      {isFormOpen && (
        <form className="mm-form-card" onSubmit={handleSubmit} aria-label="Member Form">
          <div className="mm-form-header">
            <h3>{editingMemberId ? "Edit Member" : "Add New Member"}</h3>
            <button type="button" className="dash-btn-secondary-sm" onClick={closeForm}>
              Cancel
            </button>
          </div>
          <div className="mm-form-grid">
            <label className="mm-field">
              <span>Full Name</span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Maya Lin"
                disabled={isSaving}
                required
              />
            </label>
            <label className="mm-field">
              <span>Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="member@example.com"
                disabled={isSaving}
                required
              />
            </label>
            <label className="mm-field">
              <span>Phone</span>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder="555-0142"
                disabled={isSaving}
                required
              />
            </label>
            <label className="mm-field">
              <span>Membership Plan</span>
              <select
                value={form.plan}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, plan: e.target.value as MembershipPlan }))
                }
                disabled={isSaving}
              >
                <option value="BASIC">BASIC</option>
                <option value="PRO">PRO</option>
                <option value="ELITE">ELITE</option>
              </select>
            </label>
            <label className="mm-field mm-field-full">
              <span>Status</span>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value as MemberStatus }))
                }
                disabled={isSaving}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="PAUSED">PAUSED</option>
                <option value="EXPIRED">EXPIRED</option>
              </select>
            </label>
          </div>
          <div className="mm-form-actions">
            <button type="submit" className="dash-btn-primary" disabled={isSaving}>
              {isSaving ? "Saving..." : editingMemberId ? "Save Changes" : "Create Member"}
            </button>
          </div>
        </form>
      )}

      <div className="mm-panel">
        <div className="mm-toolbar">
          <input
            type="search"
            placeholder="Search by name, email, or phone..."
            aria-label="Search members"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            aria-label="Filter by plan"
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value as MembershipPlan | "ALL")}
          >
            <option value="ALL">All Plans</option>
            <option value="BASIC">Basic</option>
            <option value="PRO">Pro</option>
            <option value="ELITE">Elite</option>
          </select>
          <select
            aria-label="Filter by member status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as MemberStatus | "ALL")}
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PAUSED">Paused</option>
            <option value="EXPIRED">Expired</option>
          </select>
        </div>

        {isLoading ? (
          <div className="mm-empty">Loading members...</div>
        ) : filteredMembers.length === 0 ? (
          <div className="mm-empty">No members match the current filters.</div>
        ) : (
          <div className="mm-table-wrap">
            <table className="mm-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Phone</th>
                  <th>Plan</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th className="mm-actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <div className="mm-member-name">{member.name}</div>
                      <div className="mm-member-email">{member.email}</div>
                    </td>
                    <td>{member.phone}</td>
                    <td>
                      <span className={`mm-plan-badge plan-${member.plan.toLowerCase()}`}>
                        {member.plan}
                      </span>
                    </td>
                    <td>
                      <span className={`mm-status-badge status-${member.status.toLowerCase()}`}>
                        {member.status}
                      </span>
                    </td>
                    <td>{member.joinDate}</td>
                    <td className="mm-actions-cell">
                      <button
                        type="button"
                        className="dash-btn-secondary-sm"
                        onClick={() => openEditForm(member)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="mm-btn-danger-sm"
                        disabled={deletingId === member.id}
                        onClick={() => void handleDelete(member)}
                      >
                        {deletingId === member.id ? "Deleting..." : "Delete"}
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
