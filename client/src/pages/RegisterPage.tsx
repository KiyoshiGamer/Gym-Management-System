import { useState, type FormEvent } from "react";
import type { RegisterResponse } from "@shared/types/auth";
import { AuthApiError, register } from "../api/authClient";
import { ThemeToggle } from "../components/ThemeToggle";
import "./LoginPage.css";
import "./RegisterPage.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface RegisterPageProps {
  onRegisterSuccess?: (session: RegisterResponse) => void;
  onNavigateToLogin?: () => void;
}

interface RegisterFieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export function RegisterPage({ onRegisterSuccess, onNavigateToLogin }: RegisterPageProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});

  function validate(): RegisterFieldErrors {
    const errors: RegisterFieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      errors.name = "Full name is required";
    } else if (trimmedName.length < 2) {
      errors.name = "Name must be at least 2 characters";
    }

    if (!trimmedEmail) {
      errors.email = "Email is required";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = "Enter a valid email address";
    }

    if (!password) {
      errors.password = "Password is required";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your password";
    } else if (confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match";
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
      const session = await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      onRegisterSuccess?.(session);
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

  return (
    <main className="login-shell">
      <section className="login-brand-panel" aria-label="IronPeak Gym Registration Overview">
        <div className="brand-badge">IRONPEAK GYM</div>
        <h1 className="brand-headline">Start your membership journey today.</h1>
        <p className="brand-copy">
          Create your IronPeak Gym account to access class bookings, check-in tracking, and
          personal training schedules.
        </p>
        <ul className="brand-highlights">
          <li>Instant digital check-in &amp; class reservations</li>
          <li>Direct access to certified trainers &amp; programs</li>
          <li>Transparent membership billing &amp; receipts</li>
        </ul>
      </section>

      <section className="login-form-panel" aria-label="Create account">
        <div className="login-theme-bar">
          <ThemeToggle variant="floating" />
        </div>
        <div className="login-card">
          <div className="login-card-header">
            <h2>Create your account</h2>
            <p>Fill in your details to register for IronPeak Gym.</p>
          </div>

          {formError && (
            <div className="login-alert" role="alert">
              {formError}
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="register-name">Full name</label>
              <input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Jamie Cruz"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "register-name-error" : undefined}
                disabled={isSubmitting}
              />
              {fieldErrors.name && (
                <span id="register-name-error" className="field-error">
                  {fieldErrors.name}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="register-email">Email address</label>
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "register-email-error" : undefined}
                disabled={isSubmitting}
              />
              {fieldErrors.email && (
                <span id="register-email-error" className="field-error">
                  {fieldErrors.email}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="register-password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "register-password-error" : undefined}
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
                <span id="register-password-error" className="field-error">
                  {fieldErrors.password}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="register-confirm-password">Confirm password</label>
              <input
                id="register-confirm-password"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (fieldErrors.confirmPassword) {
                    setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                  }
                }}
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                aria-describedby={
                  fieldErrors.confirmPassword ? "register-confirm-error" : undefined
                }
                disabled={isSubmitting}
              />
              {fieldErrors.confirmPassword && (
                <span id="register-confirm-error" className="field-error">
                  {fieldErrors.confirmPassword}
                </span>
              )}
            </div>

            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              {isSubmitting ? "Creating account..." : "Create Account"}
            </button>
          </form>

          {onNavigateToLogin && (
            <div className="auth-switch-row">
              <span>Already have an account?</span>
              <button
                type="button"
                className="auth-switch-link"
                onClick={onNavigateToLogin}
                disabled={isSubmitting}
              >
                Sign In
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
