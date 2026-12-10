export type MembershipPlan = "BASIC" | "PRO" | "ELITE";
export type MemberStatus = "ACTIVE" | "PAUSED" | "EXPIRED";

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  plan: MembershipPlan;
  status: MemberStatus;
  joinDate: string;
  updatedAt: string;
}

export interface CreateMemberRequest {
  name: string;
  email: string;
  phone: string;
  plan: MembershipPlan;
  status?: MemberStatus;
  joinDate?: string;
}

export interface UpdateMemberRequest {
  name?: string;
  email?: string;
  phone?: string;
  plan?: MembershipPlan;
  status?: MemberStatus;
}

export interface MemberListResponse {
  success: true;
  members: Member[];
}

export interface MemberMutationResponse {
  success: true;
  member: Member;
}

export interface MemberErrorResponse {
  success: false;
  error: string;
}
