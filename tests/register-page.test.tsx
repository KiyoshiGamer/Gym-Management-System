// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../client/src/App";
import { RegisterPage } from "../client/src/pages/RegisterPage";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("RegisterPage", () => {
  it("validates required fields and password confirmation mismatch", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    render(<RegisterPage />);

    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByText("Full name is required")).toBeInTheDocument();
    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
    expect(screen.getByText("Please confirm your password")).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Jamie Cruz" } });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "jamie@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: "Password123!" } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: "Different123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByText("Passwords do not match")).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("navigates from LoginPage to RegisterPage in App and registers into Dashboard", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            token: "new.jwt.token",
            user: {
              id: "usr_new_99",
              email: "jamie@example.com",
              name: "Jamie Cruz",
              role: "MEMBER",
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            data: {
              metrics: {
                activeMembers: 419,
                checkedInToday: 64,
                floorCapacity: 120,
                monthlyRevenue: 34850,
                activeClassesToday: 1,
              },
              classes: [],
              recentCheckIns: [],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );

    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /create account/i }));
    expect(screen.getByRole("heading", { name: /create your account/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Jamie Cruz" } });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "jamie@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: "Password123!" } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: "Password123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText("Operations Dashboard")).toBeInTheDocument();
      expect(screen.getByText("Jamie Cruz")).toBeInTheDocument();
    });
  });

  it("displays server error alert on duplicate email (409)", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          error: "An account with this email already exists.",
          fieldErrors: { email: "This email is already registered" },
        }),
        { status: 409, headers: { "Content-Type": "application/json" } }
      )
    );

    render(<RegisterPage />);
    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Jamie Cruz" } });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "admin@ironpeakgym.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: "Password123!" } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: "Password123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("An account with this email already exists.");
  });
});
