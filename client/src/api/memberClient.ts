import type {
  CreateMemberRequest,
  Member,
  MemberListResponse,
  MemberMutationResponse,
  UpdateMemberRequest,
} from "@shared/types/members";

async function requestMembers<T>(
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
    throw new Error(body?.error || "Member management request failed");
  }

  return body as T;
}

export async function fetchMembers(token: string): Promise<Member[]> {
  const res = await requestMembers<MemberListResponse>("/api/members", token);
  return res.members;
}

export async function createMemberRecord(
  token: string,
  payload: CreateMemberRequest
): Promise<Member> {
  const res = await requestMembers<MemberMutationResponse>("/api/members", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.member;
}

export async function updateMemberRecord(
  token: string,
  id: string,
  payload: UpdateMemberRequest
): Promise<Member> {
  const res = await requestMembers<MemberMutationResponse>(`/api/members/${id}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.member;
}

export async function deleteMemberRecord(token: string, id: string): Promise<void> {
  await requestMembers<{ success: true }>(`/api/members/${id}`, token, {
    method: "DELETE",
  });
}
