import type { MembershipPlan } from "./members";

export type PaymentMethod = "CARD" | "CASH" | "BANK_TRANSFER";
export type PaymentStatus = "PAID" | "PENDING" | "FAILED" | "REFUNDED";

export interface Payment {
  id: string;
  memberId: string;
  memberName: string;
  amount: number;
  plan: MembershipPlan;
  method: PaymentMethod;
  status: PaymentStatus;
  paidAt: string;
  createdAt: string;
}

export interface CreatePaymentRequest {
  memberId: string;
  memberName: string;
  amount: number;
  plan: MembershipPlan;
  method: PaymentMethod;
  status?: PaymentStatus;
}

export interface PaymentListResponse {
  success: true;
  payments: Payment[];
}

export interface PaymentMutationResponse {
  success: true;
  payment: Payment;
}

export interface PaymentErrorResponse {
  success: false;
  error: string;
}
