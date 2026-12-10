import { createHmac, timingSafeEqual } from "node:crypto";
import type {
  AuthErrorResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from "../../shared/types/auth";
import { createUser, findUserByEmail, toAuthUser } from "../models/userStore";
import { verifyPassword } from "../utils/password";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOKEN_SECRET = process.env.AUTH_SECRET || "ironpeak-gym-dev-secret-change-in-prod";

export type AuthResult =
  | { ok: true; status: 200 | 201; body: LoginResponse | RegisterResponse }
  | { ok: false; status: 400 | 401 | 409; body: AuthErrorResponse };

function signToken(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", TOKEN_SECRET).update(`${header}.${body}`).digest("base64url");
  return `${header}.${body}.${signature}`;
}

export function verifyToken(token: string): Record<string, unknown> | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [header, body, sig] = parts;
  if (!header || !body || !sig) return null;

  const expectedSig = createHmac("sha256", TOKEN_SECRET).update(`${header}.${body}`).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Record<string, unknown>;
    if (typeof payload.exp === "number" && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function authenticateUser(input: Partial<LoginRequest> | undefined): AuthResult {
  const email = typeof input?.email === "string" ? input.email.trim() : "";
  const password = typeof input?.password === "string" ? input.password : "";
  const fieldErrors: Partial<Record<"email" | "password", string>> = {};

  if (!email) {
    fieldErrors.email = "Email is required";
  } else if (!EMAIL_PATTERN.test(email)) {
    fieldErrors.email = "Enter a valid email address";
  }

  if (!password) {
    fieldErrors.password = "Password is required";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      status: 400,
      body: {
        success: false,
        error: "Please fix the highlighted fields.",
        fieldErrors,
      },
    };
  }

  const user = findUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return {
      ok: false,
      status: 401,
      body: {
        success: false,
        error: "Invalid email or password",
      },
    };
  }

  const ttlSeconds = input?.rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24;
  const nowSeconds = Math.floor(Date.now() / 1000);
  const token = signToken({
    sub: user.id,
    email: user.email,
    role: user.role,
    iat: nowSeconds,
    exp: nowSeconds + ttlSeconds,
  });

  return {
    ok: true,
    status: 200,
    body: {
      success: true,
      token,
      user: toAuthUser(user),
    },
  };
}

export function registerUser(input: Partial<RegisterRequest> | undefined): AuthResult {
  const name = typeof input?.name === "string" ? input.name.trim() : "";
  const email = typeof input?.email === "string" ? input.email.trim() : "";
  const password = typeof input?.password === "string" ? input.password : "";
  const fieldErrors: Partial<Record<"name" | "email" | "password", string>> = {};

  if (!name) {
    fieldErrors.name = "Full name is required";
  } else if (name.length < 2) {
    fieldErrors.name = "Name must be at least 2 characters";
  }

  if (!email) {
    fieldErrors.email = "Email is required";
  } else if (!EMAIL_PATTERN.test(email)) {
    fieldErrors.email = "Enter a valid email address";
  }

  if (!password) {
    fieldErrors.password = "Password is required";
  } else if (password.length < 6) {
    fieldErrors.password = "Password must be at least 6 characters";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      status: 400,
      body: {
        success: false,
        error: "Please fix the highlighted fields.",
        fieldErrors,
      },
    };
  }

  try {
    const created = createUser({
      name,
      email,
      password,
      role: "MEMBER",
      status: "ACTIVE",
    });

    const nowSeconds = Math.floor(Date.now() / 1000);
    const token = signToken({
      sub: created.id,
      email: created.email,
      role: created.role,
      iat: nowSeconds,
      exp: nowSeconds + 60 * 60 * 24,
    });

    return {
      ok: true,
      status: 201,
      body: {
        success: true,
        token,
        user: {
          id: created.id,
          email: created.email,
          name: created.name,
          role: created.role,
        },
      },
    };
  } catch (err: any) {
    if (err?.message === "EMAIL_EXISTS") {
      return {
        ok: false,
        status: 409,
        body: {
          success: false,
          error: "An account with this email already exists.",
          fieldErrors: {
            email: "This email is already registered",
          },
        },
      };
    }
    throw err;
  }
}
