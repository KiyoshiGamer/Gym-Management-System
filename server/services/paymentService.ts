import type { MembershipPlan } from "../../shared/types/members";
import type {
  CreatePaymentRequest,
  PaymentErrorResponse,
  PaymentListResponse,
  PaymentMethod,
  PaymentMutationResponse,
  PaymentStatus,
} from "../../shared/types/payments";
import { createPayment, listPayments, updatePaymentStatus } from "../models/paymentStore";

const VALID_PLANS: MembershipPlan[] = ["BASIC", "PRO", "ELITE"];
const VALID_METHODS: PaymentMethod[] = ["CARD", "CASH", "BANK_TRANSFER"];
const VALID_STATUSES: PaymentStatus[] = ["PAID", "PENDING", "FAILED", "REFUNDED"];

type ServiceResult<T> =
  | { status: 200 | 201; body: T }
  | { status: 400 | 404; body: PaymentErrorResponse };

export function getPayments(): ServiceResult<PaymentListResponse> {
  return {
    status: 200,
    body: {
      success: true,
      payments: listPayments(),
    },
  };
}

export function recordPayment(
  input: Partial<CreatePaymentRequest> | undefined
): ServiceResult<PaymentMutationResponse> {
  const memberId = typeof input?.memberId === "string" ? input.memberId.trim() : "";
  const memberName = typeof input?.memberName === "string" ? input.memberName.trim() : "";
  const amount = Number(input?.amount);
  const plan = input?.plan;
  const method = input?.method;
  const status = input?.status ?? "PAID";

  if (!memberId) {
    return { status: 400, body: { success: false, error: "Member ID is required" } };
  }
  if (!memberName) {
    return { status: 400, body: { success: false, error: "Member name is required" } };
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return { status: 400, body: { success: false, error: "Amount must be greater than 0" } };
  }
  if (!plan || !VALID_PLANS.includes(plan)) {
    return { status: 400, body: { success: false, error: "Invalid membership plan" } };
  }
  if (!method || !VALID_METHODS.includes(method)) {
    return { status: 400, body: { success: false, error: "Invalid payment method" } };
  }
  if (!VALID_STATUSES.includes(status)) {
    return { status: 400, body: { success: false, error: "Invalid payment status" } };
  }

  const payment = createPayment({
    memberId,
    memberName,
    amount,
    plan,
    method,
    status,
  });

  return { status: 201, body: { success: true, payment } };
}

export function changePaymentStatus(
  id: string,
  status: unknown
): ServiceResult<PaymentMutationResponse> {
  if (!id.trim()) {
    return { status: 400, body: { success: false, error: "Payment ID is required" } };
  }
  if (typeof status !== "string" || !VALID_STATUSES.includes(status as PaymentStatus)) {
    return { status: 400, body: { success: false, error: "Invalid payment status" } };
  }

  try {
    const payment = updatePaymentStatus(id, status as PaymentStatus);
    return { status: 200, body: { success: true, payment } };
  } catch (err: any) {
    if (err?.message === "PAYMENT_NOT_FOUND") {
      return { status: 404, body: { success: false, error: "Payment not found" } };
    }
    throw err;
  }
}
