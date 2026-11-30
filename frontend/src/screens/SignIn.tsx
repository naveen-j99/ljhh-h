// Sign-in screen (US-002): submits email/password through the generated API client,
// stores the returned session token and takes the user to their notes list on success
// (AC-004), and shows a generic failure message on a refusal without revealing whether
// the email has an account (AC-005, NFR-004).
import React from "react";

import { api } from "@/api/client";
import { brand } from "@/lib/brand";
import { setSessionToken } from "@/lib/api";
import { useNavigate } from "@/lib/navigate";

const PRODUCT = "ljhh h";
const SCREEN = "Sign in";
const mix = (colour: string, percent: number) =>
  `color-mix(in srgb, ${colour} ${percent}%, transparent)`;

const STATUS = [
  {
    service: "Notes sync",
    region: "EU-West",
    uptime: "99.99%",
    latency: "82 ms",
    state: "Operational",
  },
  {
    service: "Search index",
    region: "EU-West",
    uptime: "99.98%",
    latency: "41 ms",
    state: "Operational",
  },
  {
    service: "Note storage",
    region: "EU-West",
    uptime: "99.99%",
    latency: "63 ms",
    state: "Operational",
  },
  {
    service: "Sign-in",
    region: "Global",
    uptime: "99.97%",
    latency: "120 ms",
    state: "Operational",
  },
  {
    service: "Email delivery",
    region: "Global",
    uptime: "99.90%",
    latency: "210 ms",
    state: "Degraded",
  },
];

export default function Screen() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [resetHint, setResetHint] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState("");
  const rule = `2px solid ${brand.primaryColor}`;
  const field = { border: rule, borderRadius: brand.radius, height: 44 };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      const { data, response } = await api.POST("/auth/login", {
        body: { email: email.trim(), password },
      });

      if (response.status === 200 && data) {
        // AC-004: signed in, taken straight to the notes list.
        setSessionToken(data.token);
        navigate("notes");
        return;
      }
      // AC-005 / NFR-004: generic message, regardless of whether the email exists.
      setFormError("Wrong email or password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="flex min-h-screen flex-col bg-white"
      style={{ color: brand.primaryColor, fontFamily: brand.fontBody }}
    >
      <header
        className="flex items-center justify-between px-10 py-5"
        style={{ borderBottom: rule }}
      >
        <p className="text-lg font-bold tracking-tight" style={{ fontFamily: brand.fontHeading }}>
          {PRODUCT}
        </p>
        <p className="text-xs font-semibold uppercase tracking-[0.18em]">Private notes, synced</p>
      </header>

      <div className="grid flex-1 grid-cols-[440px_minmax(0,1fr)]">
        <main className="flex flex-col justify-center px-10 py-12" style={{ borderRight: rule }}>
          <h1
            className="text-4xl font-bold tracking-tight"
            style={{ fontFamily: brand.fontHeading }}
          >
            {SCREEN}
          </h1>
          <p className="mt-2 text-sm" style={{ color: brand.neutralColor }}>
            Only you can read the notes in this account. Sessions end after 14 days or when you sign
            out.
          </p>

          {formError ? (
            <p
              role="alert"
              className="mt-6 px-4 py-3 text-sm font-semibold"
              style={{ border: rule, color: brand.accentColor }}
            >
              {formError}
            </p>
          ) : null}

          <form className="mt-10 space-y-5" onSubmit={handleSubmit} noValidate>
            <div className="space-y-2">
              <label
                htmlFor="corp-email"
                className="block text-[11px] font-bold uppercase tracking-[0.16em]"
              >
                Email address
              </label>
              <input
                id="corp-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white px-3 text-sm outline-none focus:ring-2"
                style={field}
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <label
                  htmlFor="corp-password"
                  className="block text-[11px] font-bold uppercase tracking-[0.16em]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setResetHint(true)}
                  className="text-[11px] font-bold uppercase tracking-[0.16em] underline"
                >
                  Forgot password
                </button>
              </div>
              <input
                id="corp-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white px-3 text-sm outline-none focus:ring-2"
                style={field}
              />
              {resetHint ? (
                <p role="status" className="text-xs" style={{ color: brand.neutralColor }}>
                  A reset link goes to the email address above. Links expire 60 minutes after they
                  are sent.
                </p>
              ) : null}
            </div>
            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className="h-11 w-full text-sm font-bold uppercase tracking-[0.16em] text-white disabled:opacity-50"
              style={{ backgroundColor: brand.primaryColor, borderRadius: brand.radius }}
            >
              {submitting ? "Signing in…" : "Sign in"}
            </button>
            <button
              type="button"
              onClick={() => navigate("register")}
              className="h-11 w-full text-sm font-bold uppercase tracking-[0.16em]"
              style={{ border: rule, borderRadius: brand.radius }}
            >
              Create an account
            </button>
          </form>
        </main>

        <section aria-label="Service status" className="px-10 py-12">
          <div className="flex items-baseline justify-between pb-3" style={{ borderBottom: rule }}>
            <h2 className="text-sm font-bold uppercase tracking-[0.16em]">Service status</h2>
            <p className="text-xs tabular-nums" style={{ color: brand.neutralColor }}>
              Last 90 days · updated 08:00 UTC
            </p>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr
                className="text-left text-[11px] uppercase tracking-[0.14em]"
                style={{ color: brand.neutralColor }}
              >
                <th scope="col" className="py-2 font-bold">
                  Service
                </th>
                <th scope="col" className="py-2 font-bold">
                  Region
                </th>
                <th scope="col" className="py-2 text-right font-bold">
                  Uptime
                </th>
                <th scope="col" className="py-2 text-right font-bold">
                  Latency
                </th>
                <th scope="col" className="py-2 text-right font-bold">
                  State
                </th>
              </tr>
            </thead>
            <tbody>
              {STATUS.map((row) => (
                <tr
                  key={row.service}
                  style={{ borderTop: `1px solid ${mix(brand.primaryColor, 18)}` }}
                >
                  <td className="py-2.5 font-semibold">{row.service}</td>
                  <td className="py-2.5">{row.region}</td>
                  <td className="py-2.5 text-right tabular-nums">{row.uptime}</td>
                  <td className="py-2.5 text-right tabular-nums">{row.latency}</td>
                  <td className="py-2.5 text-right">
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                      <span
                        aria-hidden
                        className="h-2 w-2"
                        style={{
                          backgroundColor:
                            row.state === "Operational" ? brand.primaryColor : brand.accentColor,
                        }}
                      />
                      {row.state}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-10 pt-3 text-xs" style={{ borderTop: rule, color: brand.neutralColor }}>
            Passwords stored hashed only · Sessions expire after 14 days · Notes hosted in the EU
          </p>
        </section>
      </div>
    </div>
  );
}
