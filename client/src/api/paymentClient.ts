import type {
  CreatePaymentRequest,
  Payment,
  PaymentListResponse,
  PaymentMutationResponse,
  PaymentStatus,
} from "@shared/types/payments";

async function requestPayments<T>(
  url: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  const body = await response.json().catch(() => null);
  if (!response.ok || !body || !body.success) {
    throw new Error(body?.error || "Payment request failed");
  }

  return body as T;
}

export async function fetchPayments(token: string): Promise<Payment[]> {
  const res = await requestPayments<PaymentListResponse>("/api/payments", token);
  return res.payments;
}

export async function createPaymentRecord(
  token: string,
  payload: CreatePaymentRequest
): Promise<Payment> {
  const res = await requestPayments<PaymentMutationResponse>("/api/payments", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.payment;
}

export async function updatePaymentStatusRecord(
  token: string,
  id: string,
  status: PaymentStatus
): Promise<Payment> {
  const res = await requestPayments<PaymentMutationResponse>(
    `/api/payments/${id}/status`,
    token,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }
  );
  return res.payment;
}
