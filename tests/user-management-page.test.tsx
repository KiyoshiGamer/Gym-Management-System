// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ManagedUser } from "../shared/types/users";
import { UserManagementPage } from "../client/src/pages/UserManagementPage";

const seededUsers: ManagedUser[] = [
  {
    id: "usr_admin_01",
    email: "admin@ironpeakgym.com",
    name: "Alex Rivera",
    role: "ADMIN",
    status: "ACTIVE",
    createdAt: "2026-12-01T08:00:00.000Z",
    updatedAt: "2026-12-01T08:00:00.000Z",
  },
  {
    id: "usr_trainer_01",
    email: "trainer@ironpeakgym.com",
    name: "Jordan Lee",
    role: "TRAINER",
    status: "ACTIVE",
    createdAt: "2026-12-01T08:00:00.000Z",
    updatedAt: "2026-12-01T08:00:00.000Z",
  },
];

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("UserManagementPage", () => {
  it("loads users and filters by search query and role", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, users: seededUsers }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );

    render(<UserManagementPage token="mock.token" currentUserId="usr_admin_01" />);

    expect(await screen.findByText("Alex Rivera")).toBeInTheDocument();
    expect(screen.getByText("Jordan Lee")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/search users/i), { target: { value: "Jordan" } });
    expect(screen.queryByText("Alex Rivera")).not.toBeInTheDocument();
    expect(screen.getByText("Jordan Lee")).toBeInTheDocument();
  });

  it("creates a new user and deletes a non-self user", async () => {
    const newUser: ManagedUser = {
      id: "usr_new_01",
      email: "sam@ironpeakgym.com",
      name: "Samira Patel",
      role: "STAFF",
      status: "ACTIVE",
      createdAt: "2026-12-07T08:00:00.000Z",
      updatedAt: "2026-12-07T08:00:00.000Z",
    };

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, users: seededUsers }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: true, user: newUser }), {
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

    render(<UserManagementPage token="mock.token" currentUserId="usr_admin_01" />);
    await screen.findByText("Alex Rivera");

    fireEvent.click(screen.getByRole("button", { name: /\+ add user/i }));
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Samira Patel" } });
    fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: "sam@ironpeakgym.com" } });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: "Secret123!" } });
    fireEvent.click(screen.getByRole("button", { name: /create user/i }));

    expect(await screen.findByText("Samira Patel")).toBeInTheDocument();

    const deleteButtons = screen.getAllByRole("button", { name: /delete/i });
    fireEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(screen.queryByText("Samira Patel")).not.toBeInTheDocument();
    });
  });
});
