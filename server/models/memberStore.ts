import type {
  CreateMemberRequest,
  Member,
  UpdateMemberRequest,
} from "../../shared/types/members";

const initialMembers: () => Member[] = () => {
  const now = "2026-12-01T08:00:00.000Z";
  return [
    {
      id: "mem_01",
      name: "Maya Lin",
      email: "maya.lin@example.com",
      phone: "555-0142",
      plan: "ELITE",
      status: "ACTIVE",
      joinDate: "2026-01-15",
      updatedAt: now,
    },
    {
      id: "mem_02",
      name: "Devon Brooks",
      email: "devon.brooks@example.com",
      phone: "555-0188",
      plan: "PRO",
      status: "ACTIVE",
      joinDate: "2026-03-22",
      updatedAt: now,
    },
    {
      id: "mem_03",
      name: "Sofia Alvarez",
      email: "sofia.alvarez@example.com",
      phone: "555-0119",
      plan: "BASIC",
      status: "PAUSED",
      joinDate: "2026-05-09",
      updatedAt: now,
    },
    {
      id: "mem_04",
      name: "Liam O'Connor",
      email: "liam.oconnor@example.com",
      phone: "555-0164",
      plan: "PRO",
      status: "EXPIRED",
      joinDate: "2025-11-01",
      updatedAt: now,
    },
  ];
};

let members: Member[] = initialMembers();

export function resetMemberStore(): void {
  members = initialMembers();
}

export function listMembers(): Member[] {
  return members.map((member) => ({ ...member }));
}

export function getMemberById(id: string): Member | undefined {
  const found = members.find((member) => member.id === id);
  return found ? { ...found } : undefined;
}

export function findMemberByEmail(email: string): Member | undefined {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return undefined;
  const found = members.find((member) => member.email.toLowerCase() === normalized);
  return found ? { ...found } : undefined;
}

export function createMember(input: CreateMemberRequest): Member {
  const normalizedEmail = input.email.trim().toLowerCase();
  if (findMemberByEmail(normalizedEmail)) {
    throw new Error("EMAIL_EXISTS");
  }

  const now = new Date().toISOString();
  const created: Member = {
    id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: input.name.trim(),
    email: normalizedEmail,
    phone: input.phone.trim(),
    plan: input.plan,
    status: input.status ?? "ACTIVE",
    joinDate: input.joinDate ?? now.slice(0, 10),
    updatedAt: now,
  };

  members = [created, ...members];
  return { ...created };
}

export function updateMember(id: string, input: UpdateMemberRequest): Member {
  const index = members.findIndex((member) => member.id === id);
  if (index === -1) {
    throw new Error("MEMBER_NOT_FOUND");
  }

  const existing = members[index];
  const nextEmail = input.email !== undefined ? input.email.trim().toLowerCase() : existing.email;
  if (nextEmail !== existing.email) {
    const duplicate = findMemberByEmail(nextEmail);
    if (duplicate && duplicate.id !== id) {
      throw new Error("EMAIL_EXISTS");
    }
  }

  const updated: Member = {
    ...existing,
    name: input.name !== undefined ? input.name.trim() : existing.name,
    email: nextEmail,
    phone: input.phone !== undefined ? input.phone.trim() : existing.phone,
    plan: input.plan ?? existing.plan,
    status: input.status ?? existing.status,
    updatedAt: new Date().toISOString(),
  };

  members[index] = updated;
  return { ...updated };
}

export function deleteMember(id: string): boolean {
  const before = members.length;
  members = members.filter((member) => member.id !== id);
  return members.length < before;
}
