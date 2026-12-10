import type {
  CreateMemberRequest,
  MemberErrorResponse,
  MemberListResponse,
  MemberMutationResponse,
  MembershipPlan,
  MemberStatus,
  UpdateMemberRequest,
} from "../../shared/types/members";
import { createMember, deleteMember, listMembers, updateMember } from "../models/memberStore";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_PLANS: MembershipPlan[] = ["BASIC", "PRO", "ELITE"];
const VALID_STATUSES: MemberStatus[] = ["ACTIVE", "PAUSED", "EXPIRED"];

type ServiceResult<T> =
  | { status: 200 | 201; body: T }
  | { status: 400 | 404 | 409; body: MemberErrorResponse };

export function getMembers(): ServiceResult<MemberListResponse> {
  return {
    status: 200,
    body: {
      success: true,
      members: listMembers(),
    },
  };
}

export function addMember(
  input: Partial<CreateMemberRequest> | undefined
): ServiceResult<MemberMutationResponse> {
  const name = typeof input?.name === "string" ? input.name.trim() : "";
  const email = typeof input?.email === "string" ? input.email.trim() : "";
  const phone = typeof input?.phone === "string" ? input.phone.trim() : "";
  const plan = input?.plan;
  const status = input?.status ?? "ACTIVE";

  if (!name) {
    return { status: 400, body: { success: false, error: "Member name is required" } };
  }
  if (!email || !EMAIL_PATTERN.test(email)) {
    return { status: 400, body: { success: false, error: "A valid email address is required" } };
  }
  if (!phone) {
    return { status: 400, body: { success: false, error: "Phone number is required" } };
  }
  if (!plan || !VALID_PLANS.includes(plan)) {
    return { status: 400, body: { success: false, error: "Invalid membership plan" } };
  }
  if (!VALID_STATUSES.includes(status)) {
    return { status: 400, body: { success: false, error: "Invalid member status" } };
  }

  try {
    const member = createMember({
      name,
      email,
      phone,
      plan,
      status,
      joinDate: input?.joinDate,
    });
    return { status: 201, body: { success: true, member } };
  } catch (err: any) {
    if (err?.message === "EMAIL_EXISTS") {
      return {
        status: 409,
        body: { success: false, error: "A member with this email already exists" },
      };
    }
    throw err;
  }
}

export function editMember(
  id: string,
  input: Partial<UpdateMemberRequest> | undefined
): ServiceResult<MemberMutationResponse> {
  if (!id.trim()) {
    return { status: 400, body: { success: false, error: "Member ID is required" } };
  }
  if (input?.name !== undefined && !input.name.trim()) {
    return { status: 400, body: { success: false, error: "Member name cannot be empty" } };
  }
  if (input?.email !== undefined && !EMAIL_PATTERN.test(input.email.trim())) {
    return { status: 400, body: { success: false, error: "A valid email address is required" } };
  }
  if (input?.phone !== undefined && !input.phone.trim()) {
    return { status: 400, body: { success: false, error: "Phone number cannot be empty" } };
  }
  if (input?.plan !== undefined && !VALID_PLANS.includes(input.plan)) {
    return { status: 400, body: { success: false, error: "Invalid membership plan" } };
  }
  if (input?.status !== undefined && !VALID_STATUSES.includes(input.status)) {
    return { status: 400, body: { success: false, error: "Invalid member status" } };
  }

  try {
    const member = updateMember(id, input ?? {});
    return { status: 200, body: { success: true, member } };
  } catch (err: any) {
    if (err?.message === "MEMBER_NOT_FOUND") {
      return { status: 404, body: { success: false, error: "Member not found" } };
    }
    if (err?.message === "EMAIL_EXISTS") {
      return {
        status: 409,
        body: { success: false, error: "A member with this email already exists" },
      };
    }
    throw err;
  }
}

export function removeMember(id: string): ServiceResult<{ success: true }> {
  if (!deleteMember(id)) {
    return { status: 404, body: { success: false, error: "Member not found" } };
  }
  return { status: 200, body: { success: true } };
}
