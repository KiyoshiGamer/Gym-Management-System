import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { UserRole } from "@shared/types/auth";
import type { ManagedUser, UserStatus } from "@shared/types/users";
import {
  createUserAccount,
  deleteUserAccount,
  fetchUsers,
  updateUserAccount,
} from "../api/userClient";
import "./UserManagementPage.css";

interface UserManagementPageProps {
  token: string;
  currentUserId?: string;
}

interface UserFormState {
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  password: string;
}

const EMPTY_FORM: UserFormState = {
  name: "",
  email: "",
  role: "STAFF",
  status: "ACTIVE",
  password: "",
};

export function UserManagementPage({ token, currentUserId }: UserManagementPageProps) {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<UserStatus | "ALL">("ALL");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [form, setForm] = useState<UserFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await fetchUsers(token);
      setUsers(list);
    } catch (err: any) {
      setError(err?.message || "Failed to load users");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return users.filter((user) => {
      const matchesQuery =
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query);
      const matchesRole = roleFilter === "ALL" || user.role === roleFilter;
      const matchesStatus = statusFilter === "ALL" || user.status === statusFilter;
      return matchesQuery && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  function openCreateForm() {
    setEditingUserId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setIsFormOpen(true);
  }

  function openEditForm(user: ManagedUser) {
    setEditingUserId(user.id);
    setForm({
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      password: "",
    });
    setError(null);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingUserId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required.");
      return;
    }

    if (!editingUserId && form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingUserId) {
        const updated = await updateUserAccount(token, editingUserId, {
          name: form.name.trim(),
          email: form.email.trim(),
          role: form.role,
          status: form.status,
          ...(form.password ? { password: form.password } : {}),
        });
        setUsers((prev) => prev.map((u) => (u.id === editingUserId ? updated : u)));
      } else {
        const created = await createUserAccount(token, {
          name: form.name.trim(),
          email: form.email.trim(),
          role: form.role,
          status: form.status,
          password: form.password,
        });
        setUsers((prev) => [created, ...prev]);
      }
      closeForm();
    } catch (err: any) {
      setError(err?.message || "Failed to save user.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(user: ManagedUser) {
    setError(null);
    setDeletingId(user.id);
    try {
      await deleteUserAccount(token, user.id);
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
    } catch (err: any) {
      setError(err?.message || "Failed to delete user.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="um-container" aria-label="User Management">
      <div className="um-header">
        <div>
          <h2>User Management</h2>
          <p>Manage staff, trainers, and member accounts for IronPeak Gym.</p>
        </div>
        <button type="button" className="dash-btn-primary" onClick={openCreateForm}>
          + Add User
        </button>
      </div>

      {error && (
        <div className="dash-alert" role="alert">
          {error}
        </div>
      )}

      {isFormOpen && (
        <form className="um-form-card" onSubmit={handleSubmit} aria-label="User Form">
          <div className="um-form-header">
            <h3>{editingUserId ? "Edit User" : "Create New User"}</h3>
            <button type="button" className="dash-btn-secondary-sm" onClick={closeForm}>
              Cancel
            </button>
          </div>
          <div className="um-form-grid">
            <label className="um-field">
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
            <label className="um-field">
              <span>Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                placeholder="user@ironpeakgym.com"
                disabled={isSaving}
                required
              />
            </label>
            <label className="um-field">
              <span>Role</span>
              <select
                value={form.role}
                onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value as UserRole }))}
                disabled={isSaving}
              >
                <option value="ADMIN">ADMIN</option>
                <option value="STAFF">STAFF</option>
                <option value="TRAINER">TRAINER</option>
                <option value="MEMBER">MEMBER</option>
              </select>
            </label>
            <label className="um-field">
              <span>Status</span>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value as UserStatus }))
                }
                disabled={isSaving}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
                <option value="SUSPENDED">SUSPENDED</option>
              </select>
            </label>
            <label className="um-field um-field-full">
              <span>{editingUserId ? "New Password (optional)" : "Password"}</span>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                placeholder={editingUserId ? "Leave blank to keep current password" : "Min 6 characters"}
                disabled={isSaving}
                required={!editingUserId}
              />
            </label>
          </div>
          <div className="um-form-actions">
            <button type="submit" className="dash-btn-primary" disabled={isSaving}>
              {isSaving ? "Saving..." : editingUserId ? "Save Changes" : "Create User"}
            </button>
          </div>
        </form>
      )}

      <div className="um-panel">
        <div className="um-toolbar">
          <input
            type="search"
            className="um-search"
            placeholder="Search by name or email..."
            aria-label="Search users"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as UserRole | "ALL")}
          >
            <option value="ALL">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="STAFF">Staff</option>
            <option value="TRAINER">Trainer</option>
            <option value="MEMBER">Member</option>
          </select>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as UserStatus | "ALL")}
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>

        {isLoading ? (
          <div className="um-empty">Loading users...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="um-empty">No users match the current filters.</div>
        ) : (
          <div className="um-table-wrap">
            <table className="um-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th className="um-actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => {
                  const isSelf = user.id === currentUserId;
                  return (
                    <tr key={user.id}>
                      <td>
                        <div className="um-user-name">{user.name}</div>
                        <div className="um-user-email">{user.email}</div>
                      </td>
                      <td>
                        <span className={`um-role-badge role-${user.role.toLowerCase()}`}>
                          {user.role}
                        </span>
                      </td>
                      <td>
                        <span className={`um-status-badge status-${user.status.toLowerCase()}`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="um-actions-cell">
                        <button
                          type="button"
                          className="dash-btn-secondary-sm"
                          onClick={() => openEditForm(user)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="um-btn-danger-sm"
                          disabled={isSelf || deletingId === user.id}
                          title={isSelf ? "You cannot delete your own active account" : undefined}
                          onClick={() => void handleDelete(user)}
                        >
                          {deletingId === user.id ? "Deleting..." : "Delete"}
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
