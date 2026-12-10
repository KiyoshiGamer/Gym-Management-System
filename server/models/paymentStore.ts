import type { CreatePaymentRequest, Payment, PaymentStatus } from "../../shared/types/payments";

const initialPayments: () => Payment[] = () => [
  {
    id: "pay_01",
    memberId: "mem_01",
    memberName: "Maya Lin",
    amount: 149,
    plan: "ELITE",
    method: "CARD",
    status: "PAID",
    paidAt: "2026-12-01T09:15:00.000Z",
    createdAt: "2026-12-01T09:15:00.000Z",
  },
  {
    id: "pay_02",
    memberId: "mem_02",
    memberName: "Devon Brooks",
    amount: 89,
    plan: "PRO",
    method: "BANK_TRANSFER",
    status: "PAID",
    paidAt: "2026-12-02T14:20:00.000Z",
    createdAt: "2026-12-02T14:20:00.000Z",
  },
  {
    id: "pay_03",
    memberId: "mem_03",
    memberName: "Sofia Alvarez",
    amount: 49,
    plan: "BASIC",
    method: "CASH",
    status: "PENDING",
    paidAt: "2026-12-05T11:00:00.000Z",
    createdAt: "2026-12-05T11:00:00.000Z",
  },
  {
    id: "pay_04",
    memberId: "mem_04",
    memberName: "Liam O'Connor",
    amount: 89,
    plan: "PRO",
    method: "CARD",
    status: "FAILED",
    paidAt: "2026-12-06T16:45:00.000Z",
    createdAt: "2026-12-06T16:45:00.000Z",
  },
];

let payments: Payment[] = initialPayments();

export function resetPaymentStore(): void {
  payments = initialPayments();
}

export function listPayments(): Payment[] {
  return payments.map((payment) => ({ ...payment }));
}

export function getPaymentById(id: string): Payment | undefined {
  const found = payments.find((payment) => payment.id === id);
  return found ? { ...found } : undefined;
}

export function createPayment(input: CreatePaymentRequest): Payment {
  const now = new Date().toISOString();
  const created: Payment = {
    id: `pay_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    memberId: input.memberId.trim(),
    memberName: input.memberName.trim(),
    amount: Number(input.amount),
    plan: input.plan,
    method: input.method,
    status: input.status ?? "PAID",
    paidAt: now,
    createdAt: now,
  };

  payments = [created, ...payments];
  return { ...created };
}

export function updatePaymentStatus(id: string, status: PaymentStatus): Payment {
  const index = payments.findIndex((payment) => payment.id === id);
  if (index === -1) {
    throw new Error("PAYMENT_NOT_FOUND");
  }

  const updated: Payment = {
    ...payments[index],
    status,
  };

  payments[index] = updated;
  return { ...updated };
}
