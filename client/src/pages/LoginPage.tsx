import { useState, type FormEvent } from "react";
import type { LoginResponse } from "@shared/types/auth";
import { AuthApiError, login } from "../api/authClient";
import { ThemeToggle } from "../components/ThemeToggle";
import "./LoginPage.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface LoginPageProps {
  onLoginSuccess?: (session: LoginResponse) => void;
  onNavigateToRegister?: () => void;
}

interface FieldErrors {
  email?: string;
  password?: string;
}

export function LoginPage({ onLoginSuccess, onNavigateToRegister }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = "Email is required";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = "Enter a valid email address";
    }

    if (!password) {
      errors.password = "Password is required";
    }

    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const session = await login({
        email: email.trim(),
        password,
        rememberMe,
      });
      onLoginSuccess?.(session);
    } catch (err) {
      if (err instanceof AuthApiError) {
        setFormError(err.message);
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }
      } else {
        setFormError("Network error. Please check your connection and try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function fillDemoCredentials() {
    setEmail("admin@ironpeakgym.com");
    setPassword("GymAdmin123!");
    setFieldErrors({});
    setFormError(null);
  }

  return (
    <main className="login-shell">
      <section className="login-brand-panel" aria-label="IronPeak Gym Overview">
        <div className="brand-badge">IRONPEAK GYM</div>
        <h1 className="brand-headline">Strength in every rep. Clarity in every shift.</h1>
        <p className="brand-copy">
          Manage member check-ins, trainer schedules, class capacity, and billing from one unified
          operations portal.
        </p>
        <ul className="brand-highlights">
          <li>Real-time floor occupancy &amp; check-in tracking</li>
          <li>Trainer roster &amp; personal session scheduling</li>
          <li>Automated membership renewals &amp; billing</li>
        </ul>
      </section>

      <section className="login-form-panel" aria-label="Sign in">
        <div className="login-theme-bar">
          <ThemeToggle variant="floating" />
        </div>
        <div className="login-card">
          <div className="login-card-header">
            <h2>Sign in to your account</h2>
            <p>Enter your staff or trainer credentials to continue.</p>
          </div>

          {formError && (
            <div className="login-alert" role="alert">
              {formError}
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="admin@ironpeakgym.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
                disabled={isSubmitting}
              />
              {fieldErrors.email && (
                <span id="email-error" className="field-error">
                  {fieldErrors.email}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "password-error" : undefined}
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  disabled={isSubmitting}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {fieldErrors.password && (
                <span id="password-error" className="field-error">
                  {fieldErrors.password}
                </span>
              )}
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={isSubmitting}
                />
                <span>Keep me signed in for 30 days</span>
              </label>
            </div>

            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="demo-box">
            <div>
              <strong>Demo Admin:</strong> <code>admin@ironpeakgym.com</code> /{" "}
              <code>GymAdmin123!</code>
            </div>
            <button type="button" className="demo-fill-btn" onClick={fillDemoCredentials}>
              Fill demo
            </button>
          </div>

          {onNavigateToRegister && (
            <div className="auth-switch-row">
              <span>Don&apos;t have an account?</span>
              <button
                type="button"
                className="auth-switch-link"
                onClick={onNavigateToRegister}
                disabled={isSubmitting}
              >
                Create Account
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
