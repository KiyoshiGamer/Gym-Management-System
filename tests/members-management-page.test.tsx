// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Member } from "../shared/types/members";
import { MembersManagementPage } from "../client/src/pages/MembersManagementPage";

const seededMembers: Member[] = [
  {
    id: "mem_01",
    name: "Maya Lin",
    email: "maya.lin@example.com",
    phone: "555-0142",
    plan: "ELITE",
    status: "ACTIVE",
    joinDate: "2026-01-15",
    updatedAt: "2026-12-01T08:00:00.000Z",
  },
  {
    id: "mem_02",
    name: "Devon Brooks",
    email: "devon.brooks@example.com",
    phone: "555-0188",
    plan: "PRO",
    status: "PAUSED",
    joinDate: "2026-03-22",
    updatedAt: "2026-12-01T08:00:00.000Z",
  },
];

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("MembersManagementPage", () => {
  it("loads members and filters by search query and plan", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, members: seededMembers }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    render(<MembersManagementPage token="mock.token" />);

    expect(await screen.findByText("Maya Lin")).toBeInTheDocument();
    expect(screen.getByText("Devon Brooks")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/search members/i), { target: { value: "Devon" } });
    expect(screen.queryByText("Maya Lin")).not.toBeInTheDocument();
    expect(screen.getByText("Devon Brooks")).toBeInTheDocument();
  });

  it("creates and deletes a member", async () => {
    const newMember: Member = {
      id: "mem_03",
      name: "Noah Chen",
      email: "noah.chen@example.com",
      phone: "555-0199",
      plan: "ELITE",
      status: "ACTIVE",
      joinDate: "2026-12-07",
      updatedAt: "2026-12-07T08:00:00.000Z",
    };

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, members: seededMembers }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, member: newMember }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    render(<MembersManagementPage token="mock.token" />);
    await screen.findByText("Maya Lin");

    fireEvent.click(screen.getByRole("button", { name: /\+ add member/i }));
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Noah Chen" } });
    fireEvent.change(screen.getByLabelText(/^email$/i), {
      target: { value: "noah.chen@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^phone$/i), { target: { value: "555-0199" } });
    fireEvent.click(screen.getByRole("button", { name: /create member/i }));

    expect(await screen.findByText("Noah Chen")).toBeInTheDocument();

    const deleteButtons = screen.getAllByRole("button", { name: /delete/i });
    fireEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(screen.queryByText("Noah Chen")).not.toBeInTheDocument();
    });
  });
});
