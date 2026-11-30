// Registration screen (US-001): submits email/password through the generated API
// client, routes to the empty notes area on success (AC-001), surfaces the
// duplicate-email message (AC-002) and client-side field validation (AC-003).
import React from "react";

import { api } from "@/api/client";
import { Button, Input, Label } from "@/lib/ui";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD_LENGTH = 8;

type FieldErrors = {
  email?: string;
  password?: string;
};

// The "stated minimum requirements" this screen states and checks against (AC-001,
// AC-003): the backend has no public policy endpoint, so the rule lives here and in
// its own copy on the password field.
function passwordMeetsMinimum(password: string): boolean {
  return (
    password.length >= MIN_PASSWORD_LENGTH && /[A-Za-z]/.test(password) && /[0-9]/.test(password)
  );
}

function validate(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = "Enter a valid email address, like name@example.com.";
  }
  if (!password) {
    errors.password = "Choose a password.";
  } else if (!passwordMeetsMinimum(password)) {
    errors.password =
      "Password must be at least 8 characters long and include a letter and a number.";
  }
  return errors;
}

export default function Screen() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [duplicateEmail, setDuplicateEmail] = React.useState(false);
  const [formError, setFormError] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  function handleEmailChange(value: string) {
    setEmail(value);
    setDuplicateEmail(false);
    setFormError("");
    setErrors((prev) => ({ ...prev, email: undefined }));
  }

  function handlePasswordChange(value: string) {
    setPassword(value);
    setFormError("");
    setErrors((prev) => ({ ...prev, password: undefined }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fieldErrors = validate(email, password);
    setErrors(fieldErrors);
    setDuplicateEmail(false);
    setFormError("");
    if (Object.keys(fieldErrors).length > 0) return;

    setSubmitting(true);
    try {
      const { response } = await api.POST("/auth/register", {
        body: { email: email.trim(), password },
      });

      if (response.status === 201) {
        // AC-001: account created, taken straight to the empty notes area.
        navigate("notes");
        return;
      }
      if (response.status === 409) {
        // AC-002 / NFR-004: generic duplicate message, nothing else about the account.
        setDuplicateEmail(true);
        return;
      }
      if (response.status === 422) {
        setFormError("Check the highlighted field and try again.");
        return;
      }
      setFormError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center px-6 py-12"
      style={{
        backgroundColor: brand.backgroundColor,
        color: brand.primaryColor,
        fontFamily: brand.fontBody,
      }}
    >
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold tracking-tight" style={{ fontFamily: brand.fontHeading }}>
          Create your account
        </h1>
        <p className="mt-2 text-sm" style={{ color: brand.neutralColor }}>
          Register with your email address and a password to get your own private notes area.
        </p>

        {duplicateEmail ? (
          <p
            role="alert"
            className="mt-6 border px-4 py-3 text-sm font-semibold"
            style={{
              borderColor: brand.accentColor,
              color: brand.accentColor,
              borderRadius: brand.radius,
            }}
          >
            This email is already registered.
          </p>
        ) : null}

        {formError ? (
          <p
            role="alert"
            className="mt-6 border px-4 py-3 text-sm font-semibold"
            style={{
              borderColor: brand.accentColor,
              color: brand.accentColor,
              borderRadius: brand.radius,
            }}
          >
            {formError}
          </p>
        ) : null}

        <form className="mt-6 space-y-5" onSubmit={handleSubmit} noValidate>
          <div className="space-y-2">
            <Label htmlFor="register-email">Email address</Label>
            <Input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "register-email-error" : undefined}
              onChange={(event) => handleEmailChange(event.target.value)}
            />
            {errors.email ? (
              <p
                id="register-email-error"
                role="alert"
                className="text-xs font-semibold"
                style={{ color: brand.accentColor }}
              >
                {errors.email}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="register-password">Password</Label>
            <Input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={password}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "register-password-error" : "register-password-help"
              }
              onChange={(event) => handlePasswordChange(event.target.value)}
            />
            {errors.password ? (
              <p
                id="register-password-error"
                role="alert"
                className="text-xs font-semibold"
                style={{ color: brand.accentColor }}
              >
                {errors.password}
              </p>
            ) : (
              <p
                id="register-password-help"
                className="text-xs"
                style={{ color: brand.neutralColor }}
              >
                At least 8 characters, with a letter and a number. Stored only as a hash, never in
                plain text.
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="h-11 w-full"
          >
            {submitting ? "Creating account…" : "Create account"}
          </Button>
        </form>

        <p className="mt-6 text-sm" style={{ color: brand.neutralColor }}>
          {"Already have an account? "}
          <button
            type="button"
            onClick={() => navigate("sign-in")}
            className="font-semibold underline"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}
