import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { MembershipPlan } from "@shared/types/members";
import type { Payment, PaymentMethod, PaymentStatus } from "@shared/types/payments";
import {
  createPaymentRecord,
  fetchPayments,
  updatePaymentStatusRecord,
} from "../api/paymentClient";
import "./PaymentPage.css";

interface PaymentPageProps {
  token: string;
}

const PLAN_DEFAULT_AMOUNT: Record<MembershipPlan, string> = {
  BASIC: "49",
  PRO: "89",
  ELITE: "149",
};

interface PaymentFormState {
  memberId: string;
  memberName: string;
  plan: MembershipPlan;
  amount: string;
  method: PaymentMethod;
}

const EMPTY_FORM: PaymentFormState = {
  memberId: "",
  memberName: "",
  plan: "PRO",
  amount: "89",
  method: "CARD",
};

export function PaymentPage({ token }: PaymentPageProps) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "ALL">("ALL");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<PaymentFormState>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadPayments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await fetchPayments(token);
      setPayments(list);
    } catch (err: any) {
      setError(err?.message || "Failed to load payments");
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  const totals = useMemo(() => {
    let collected = 0;
    let pending = 0;
    for (const p of payments) {
      if (p.status === "PAID") collected += p.amount;
      if (p.status === "PENDING") pending += p.amount;
    }
    return { collected, pending, count: payments.length };
  }, [payments]);

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return payments.filter((p) => {
      const matchesQuery =
        !q || p.memberName.toLowerCase().includes(q) || p.memberId.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [payments, searchQuery, statusFilter]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const amountNum = Number(form.amount);
    if (!form.memberName.trim() || !form.memberId.trim()) {
      setError("Member ID and member name are required.");
      return;
    }
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      setError("Amount must be greater than 0.");
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createPaymentRecord(token, {
        memberId: form.memberId.trim(),
        memberName: form.memberName.trim(),
        amount: amountNum,
        plan: form.plan,
        method: form.method,
        status: "PAID",
      });
      setPayments((prev) => [created, ...prev]);
      setForm(EMPTY_FORM);
      setIsFormOpen(false);
    } catch (err: any) {
      setError(err?.message || "Failed to record payment.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleStatusChange(id: string, nextStatus: PaymentStatus) {
    setError(null);
    setUpdatingId(id);
    try {
      const updated = await updatePaymentStatusRecord(token, id, nextStatus);
      setPayments((prev) => prev.map((p) => (p.id === id ? updated : p)));
    } catch (err: any) {
      setError(err?.message || "Failed to update payment status.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="pay-container" aria-label="Payments">
      <div className="pay-header">
        <div>
          <h2>Payments &amp; Billing</h2>
          <p>Record membership payments, track pending dues, and issue refunds.</p>
        </div>
        <button
          type="button"
          className="dash-btn-primary"
          onClick={() => {
            setError(null);
            setIsFormOpen((prev) => !prev);
          }}
        >
          {isFormOpen ? "Close Form" : "+ Record Payment"}
        </button>
      </div>

      <div className="pay-kpi-strip">
        <article className="pay-kpi-card">
          <span>Total Collected</span>
          <strong>${totals.collected.toLocaleString("en-US")}</strong>
        </article>
        <article className="pay-kpi-card">
          <span>Pending Dues</span>
          <strong>${totals.pending.toLocaleString("en-US")}</strong>
        </article>
        <article className="pay-kpi-card">
          <span>Transactions</span>
          <strong>{totals.count}</strong>
        </article>
      </div>

      {error && (
        <div className="dash-alert" role="alert">
          {error}
        </div>
      )}

      {isFormOpen && (
        <form className="pay-form-card" onSubmit={handleSubmit} aria-label="Payment Form">
          <h3>Record Membership Payment</h3>
          <div className="pay-form-grid">
            <label className="pay-field">
              <span>Member ID</span>
              <input
                type="text"
                value={form.memberId}
                onChange={(e) => setForm((prev) => ({ ...prev, memberId: e.target.value }))}
                placeholder="mem_01"
                disabled={isSubmitting}
                required
              />
            </label>
            <label className="pay-field">
              <span>Member Name</span>
              <input
                type="text"
                value={form.memberName}
                onChange={(e) => setForm((prev) => ({ ...prev, memberName: e.target.value }))}
                placeholder="Maya Lin"
                disabled={isSubmitting}
                required
              />
            </label>
            <label className="pay-field">
              <span>Plan</span>
              <select
                value={form.plan}
                onChange={(e) => {
                  const nextPlan = e.target.value as MembershipPlan;
                  setForm((prev) => ({
                    ...prev,
                    plan: nextPlan,
                    amount: PLAN_DEFAULT_AMOUNT[nextPlan],
                  }));
                }}
                disabled={isSubmitting}
              >
                <option value="BASIC">BASIC ($49)</option>
                <option value="PRO">PRO ($89)</option>
                <option value="ELITE">ELITE ($149)</option>
              </select>
            </label>
            <label className="pay-field">
              <span>Amount ($)</span>
              <input
                type="number"
                min="1"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
                disabled={isSubmitting}
                required
              />
            </label>
            <label className="pay-field pay-field-full">
              <span>Payment Method</span>
              <select
                value={form.method}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, method: e.target.value as PaymentMethod }))
                }
                disabled={isSubmitting}
              >
                <option value="CARD">Card</option>
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
              </select>
            </label>
          </div>
          <div className="pay-form-actions">
            <button type="submit" className="dash-btn-primary" disabled={isSubmitting}>
              {isSubmitting ? "Processing..." : "Submit Payment"}
            </button>
          </div>
        </form>
      )}

      <div className="pay-panel">
        <div className="pay-toolbar">
          <input
            type="search"
            placeholder="Search by member name or ID..."
            aria-label="Search payments"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            aria-label="Filter by payment status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as PaymentStatus | "ALL")}
          >
            <option value="ALL">All Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
            <option value="REFUNDED">Refunded</option>
          </select>
        </div>

        {isLoading ? (
          <div className="pay-empty">Loading payments...</div>
        ) : filteredPayments.length === 0 ? (
          <div className="pay-empty">No payments match the current filters.</div>
        ) : (
          <div className="pay-table-wrap">
            <table className="pay-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Plan</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th className="pay-actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => {
                  const isBusy = updatingId === payment.id;
                  return (
                    <tr key={payment.id}>
                      <td>
                        <div className="pay-member-name">{payment.memberName}</div>
                        <div className="pay-member-id">{payment.memberId}</div>
                      </td>
                      <td>{payment.plan}</td>
                      <td>{payment.method.replace("_", " ")}</td>
                      <td className="pay-amount">${payment.amount.toFixed(2)}</td>
                      <td>
                        <span className={`pay-status-badge pay-${payment.status.toLowerCase()}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td className="pay-actions-cell">
                        {(payment.status === "PENDING" || payment.status === "FAILED") && (
                          <button
                            type="button"
                            className="dash-btn-primary-sm"
                            disabled={isBusy}
                            onClick={() => void handleStatusChange(payment.id, "PAID")}
                          >
                            Mark Paid
                          </button>
                        )}
                        {payment.status === "PAID" && (
                          <button
                            type="button"
                            className="dash-btn-secondary-sm"
                            disabled={isBusy}
                            onClick={() => void handleStatusChange(payment.id, "REFUNDED")}
                          >
                            Refund
                          </button>
                        )}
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
