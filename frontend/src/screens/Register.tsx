// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { Button, Input, Label, Table, THead, TBody, TR, TH, TD, Separator, Tabs } = UI;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { Search, Check, X, ChevronRight, FileText, Clock, ArrowLeft, ArrowRight, AlertCircle, CheckCircle } = Icons;

const REGISTERED_EMAILS = [
  "jordan.reyes@northfield.co",
  "priya.nandakumar@ljhh.app",
  "marcus.vo@tildehaus.dev",
  "ada.whitfield@northfield.co",
];

const PASSWORD_RULES = [
  {
    id: "length",
    label: "At least 10 characters",
    meter: (p) => `${p.length}/10`,
    test: (p) => p.length >= 10,
  },
  {
    id: "letter",
    label: "Contains a letter",
    meter: (p) => String((p.match(/[A-Za-z]/g) || []).length),
    test: (p) => /[A-Za-z]/.test(p),
  },
  {
    id: "digit",
    label: "Contains a number",
    meter: (p) => String((p.match(/[0-9]/g) || []).length),
    test: (p) => /[0-9]/.test(p),
  },
  {
    id: "distinct",
    label: "Not your email address",
    meter: () => "—",
    test: (p, email) =>
      p.length > 0 && p.trim().toLowerCase() !== String(email || "").trim().toLowerCase(),
  },
];

const SPEC_ROWS = [
  ["Storage", "Central — every signed-in device"],
  ["Note format", "Plain text only"],
  ["Organisation", "Folders and tags"],
  ["Search", "Full text, your notes only"],
  ["Price", "Free — no card required"],
];

const PENDING_CONFIRM_EMAIL = "ada.whitfield@northfield.co";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const CSS = `
.ob-focus:focus-visible { outline: 2px solid var(--ob-accent); outline-offset: 2px; }
.ob-rise { animation: obRise .26s ease-out both; }
@keyframes obRise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
.ob-row { animation: obRow .22s ease-out both; }
@keyframes obRow { from { opacity: .3; } to { opacity: 1; } }
.ob-scan { position: relative; overflow: hidden; }
.ob-scan::after {
  content: ""; position: absolute; top: 0; bottom: 0; left: 0; width: 38%;
  background: var(--ob-primary); animation: obScan 1.15s linear infinite;
}
@keyframes obScan { from { transform: translateX(-110%); } to { transform: translateX(300%); } }
@media (prefers-reduced-motion: reduce) {
  .ob-rise, .ob-row, .ob-scan::after { animation: none !important; }
}
`;

export default function Screen() {
  const navigate = useNavigate();
  const ink = brand.primaryColor;
  const paper = brand.backgroundColor;
  const muted = brand.neutralColor;
  const flag = brand.accentColor;

  const [tab, setTab] = React.useState("register");
  const [form, setForm] = React.useState({ email: "", password: "", confirm: "" });
  const [errors, setErrors] = React.useState({});
  const [touched, setTouched] = React.useState({});
  const [conflict, setConflict] = React.useState(null);
  const [status, setStatus] = React.useState("idle"); // idle | submitting | created
  const [confirmState, setConfirmState] = React.useState("verifying"); // verifying | confirmed | expired | resent

  const submitTimer = React.useRef(null);
  React.useEffect(() => () => clearTimeout(submitTimer.current), []);

  React.useEffect(() => {
    if (tab !== "confirm" || confirmState !== "verifying") return undefined;
    const t = setTimeout(() => setConfirmState("confirmed"), 1100);
    return () => clearTimeout(t);
  }, [tab, confirmState]);

  const metCount = PASSWORD_RULES.filter((r) => r.test(form.password, form.email)).length;

  function validate(values) {
    const next = {};
    if (!values.email.trim()) next.email = "Enter the email address you want the account under.";
    else if (!EMAIL_PATTERN.test(values.email.trim()))
      next.email = "Use the format name@domain.com — this address did not parse.";
    if (!values.password) next.password = "Choose a password before continuing.";
    else if (PASSWORD_RULES.some((r) => !r.test(values.password, values.email)))
      next.password = "This password misses one of the four requirements listed on the right.";
    if (!values.confirm) next.confirm = "Repeat the password so we can check it.";
    else if (values.confirm !== values.password) next.confirm = "The two passwords do not match.";
    return next;
  }

  function setField(name, value) {
    const next = { ...form, [name]: value };
    setForm(next);
    if (conflict && name === "email") setConflict(null);
    if (touched[name] || errors[name]) {
      const v = validate(next);
      setErrors((prev) => ({ ...prev, [name]: v[name], confirm: touched.confirm ? v.confirm : prev.confirm }));
    }
  }

  function handleBlur(name) {
    setTouched((t) => ({ ...t, [name]: true }));
    const v = validate(form);
    setErrors((prev) => ({ ...prev, [name]: v[name] }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const v = validate(form);
    setTouched({ email: true, password: true, confirm: true });
    setErrors(v);
    setConflict(null);
    if (Object.keys(v).length > 0) return;

    setStatus("submitting");
    clearTimeout(submitTimer.current);
    submitTimer.current = setTimeout(() => {
      const entered = form.email.trim().toLowerCase();
      if (REGISTERED_EMAILS.includes(entered)) {
        setStatus("idle");
        setConflict(entered);
        setErrors((prev) => ({ ...prev, email: "This address already has an account." }));
      } else {
        setStatus("created");
      }
    }, 750);
  }

  const submitting = status === "submitting";

  const labelClass = "block text-[11px] font-bold uppercase tracking-[0.16em]";
  const inputClass =
    "ob-focus mt-2 h-11 w-full rounded-none border-2 bg-transparent px-3 text-[15px] placeholder:opacity-50";
  const ruleClass = "border-2";

  function fieldBorder(name) {
    return errors[name] ? flag : ink;
  }

  function primaryButtonStyle(disabled) {
    return {
      backgroundColor: disabled ? muted : ink,
      color: paper,
      borderColor: disabled ? muted : ink,
      opacity: 1,
      borderRadius: brand.radius,
    };
  }

  function ghostButtonStyle() {
    return {
      backgroundColor: paper,
      color: ink,
      borderColor: ink,
      borderRadius: brand.radius,
    };
  }

  function renderField(name, labelText, type, autoComplete, placeholder, help) {
    const invalid = Boolean(errors[name]);
    return (
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <Label htmlFor={`reg-${name}`} className={labelClass} style={{ color: ink }}>
            {labelText}
          </Label>
          <span
            className="text-[10px] font-bold uppercase tracking-[0.16em]"
            style={{ color: invalid ? flag : muted }}
          >
            {invalid ? "Check this" : "Required"}
          </span>
        </div>
        <Input
          id={`reg-${name}`}
          name={name}
          type={type}
          value={form[name]}
          autoComplete={autoComplete}
          placeholder={placeholder}
          spellCheck={false}
          aria-invalid={invalid}
          aria-describedby={`${invalid ? `reg-${name}-error ` : ""}reg-${name}-help`}
          onChange={(e) => setField(name, e.target.value)}
          onBlur={() => handleBlur(name)}
          className={inputClass}
          style={{ borderColor: fieldBorder(name), color: ink, borderRadius: brand.radius }}
        />
        {invalid ? (
          <p
            id={`reg-${name}-error`}
            role="alert"
            className="ob-rise mt-2 flex items-start gap-2 text-[12px] font-bold leading-[1.45]"
            style={{ color: flag }}
          >
            <X className="mt-[2px] h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors[name]}</span>
          </p>
        ) : null}
        <p id={`reg-${name}-help`} className="mt-2 text-[12px] leading-[1.5]" style={{ color: muted }}>
          {help}
        </p>
      </div>
    );
  }

  function renderRegisterPanel() {
    if (status === "created") {
      return (
        <div className={`ob-rise ${ruleClass} p-6 lg:p-8`} style={{ borderColor: ink, borderRadius: brand.radius }}>
          <div className="flex items-start gap-3">
            <CheckCircle className="mt-[2px] h-5 w-5 shrink-0" aria-hidden="true" style={{ color: ink }} />
            <div>
              <h2 className="text-[22px] font-bold tracking-[-0.02em]">Account created</h2>
              <p className="mt-2 max-w-[56ch] text-[14px] leading-[1.6]" style={{ color: muted }}>
                Your notes area is open and empty. We also sent a confirmation link to the address below — open
                it within 24 hours to keep the account active.
              </p>
            </div>
          </div>

          <div className="mt-6 border-2" style={{ borderColor: ink, borderRadius: brand.radius }}>
            <Table className="w-full text-[13px]" style={{ fontVariantNumeric: "tabular-nums" }}>
              <caption className="sr-only">Details of the account just created</caption>
              <THead>
                <TR className="border-b-2" style={{ borderColor: ink }}>
                  <TH className="px-3 py-2 text-left text-[10px] font-bold uppercase tracking-[0.16em]">Field</TH>
                  <TH className="px-3 py-2 text-left text-[10px] font-bold uppercase tracking-[0.16em]">Value</TH>
                </TR>
              </THead>
              <TBody>
                <TR className="border-b" style={{ borderColor: "rgba(17,17,17,0.14)" }}>
                  <TD className="px-3 py-2" style={{ color: muted }}>email</TD>
                  <TD className="px-3 py-2 font-bold">{form.email.trim()}</TD>
                </TR>
                <TR className="border-b" style={{ borderColor: "rgba(17,17,17,0.14)" }}>
                  <TD className="px-3 py-2" style={{ color: muted }}>email_confirmed</TD>
                  <TD className="px-3 py-2 font-bold" style={{ color: flag }}>
                    false — link pending
                  </TD>
                </TR>
                <TR className="border-b" style={{ borderColor: "rgba(17,17,17,0.14)" }}>
                  <TD className="px-3 py-2" style={{ color: muted }}>created_at</TD>
                  <TD className="px-3 py-2 font-bold">30 Nov 2026, 14:32 UTC</TD>
                </TR>
                <TR>
                  <TD className="px-3 py-2" style={{ color: muted }}>notes</TD>
                  <TD className="px-3 py-2 font-bold">0</TD>
                </TR>
              </TBody>
            </Table>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              onClick={() => navigate("notes")}
              className="ob-focus inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-none border-2 text-[13px] font-bold uppercase tracking-[0.14em]"
              style={primaryButtonStyle(false)}
            >
              Open my notes
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              onClick={() => {
                setTab("confirm");
                setConfirmState("verifying");
              }}
              className="ob-focus inline-flex h-12 items-center justify-center rounded-none border-2 px-5 text-[13px] font-bold uppercase tracking-[0.14em]"
              style={ghostButtonStyle()}
            >
              I have the link open
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className={`${ruleClass} p-6 lg:p-8`} style={{ borderColor: ink, borderRadius: brand.radius }}>
        <h2 className="text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: muted }}>
          Account details
        </h2>

        {conflict ? (
          <div
            role="alert"
            className="ob-rise mt-4 border-2 p-4"
            style={{ borderColor: flag, borderRadius: brand.radius }}
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-[2px] h-4 w-4 shrink-0" aria-hidden="true" style={{ color: flag }} />
              <div>
                <p className="text-[14px] font-bold" style={{ color: flag }}>
                  That email is already registered
                </p>
                <p className="mt-1 max-w-[54ch] text-[13px] leading-[1.55]" style={{ color: ink }}>
                  We cannot create a second account for <span className="font-bold">{conflict}</span>. Sign in with
                  it instead, or register a different address. Everything you typed is still here.
                </p>
                <Button
                  type="button"
                  onClick={() => navigate("sign-in")}
                  className="ob-focus mt-3 inline-flex h-10 items-center justify-center gap-2 rounded-none border-2 px-4 text-[12px] font-bold uppercase tracking-[0.14em]"
                  style={{ backgroundColor: flag, color: paper, borderColor: flag, borderRadius: brand.radius }}
                >
                  Go to sign in
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
          {renderField(
            "email",
            "Email address",
            "email",
            "email",
            "name@domain.com",
            "One confirmation link is sent here. It stays valid for 24 hours."
          )}
          {renderField(
            "password",
            "Password",
            "password",
            "new-password",
            "<choose-a-password>",
            "Must meet all four requirements in the ledger. Stored hashed — never in plain text."
          )}
          {renderField(
            "confirm",
            "Repeat password",
            "password",
            "new-password",
            "<repeat-your-password>",
            "Typed twice so a slip of the keyboard does not lock you out."
          )}

          <div className="pt-1">
            <Button
              type="submit"
              disabled={submitting}
              aria-busy={submitting}
              className="ob-focus inline-flex h-12 w-full items-center justify-center gap-2 rounded-none border-2 text-[13px] font-bold uppercase tracking-[0.14em]"
              style={primaryButtonStyle(submitting)}
            >
              {submitting ? (
                <>
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  Creating account…
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </Button>
            {submitting ? (
              <div
                className="ob-scan mt-3 h-[3px] w-full"
                style={{ backgroundColor: "rgba(17,17,17,0.12)" }}
                aria-hidden="true"
              />
            ) : (
              <p className="mt-3 text-[12px] leading-[1.5]" style={{ color: muted }}>
                Creating an account accepts the LJHH Notes terms and privacy notice. Notes stay private to this
                account.
              </p>
            )}
          </div>
        </form>

        <div className="mt-6" style={{ color: "rgba(17,17,17,0.15)" }}>
          <Separator />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13px]" style={{ color: muted }}>
            Already registered on LJHH Notes?
          </p>
          <Button
            type="button"
            onClick={() => navigate("sign-in")}
            className="ob-focus inline-flex h-10 items-center justify-center gap-2 rounded-none border-2 px-4 text-[12px] font-bold uppercase tracking-[0.14em]"
            style={ghostButtonStyle()}
          >
            Sign in
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    );
  }

  function renderConfirmPanel() {
    if (confirmState === "verifying") {
      return (
        <div
          className={`ob-rise ${ruleClass} p-6 lg:p-8`}
          style={{ borderColor: ink, borderRadius: brand.radius }}
          aria-live="polite"
        >
          <h2 className="text-[22px] font-bold tracking-[-0.02em]">Checking your confirmation link</h2>
          <p className="mt-2 max-w-[56ch] text-[14px] leading-[1.6]" style={{ color: muted }}>
            Matching the token in your link against the account for{" "}
            <span className="font-bold" style={{ color: ink }}>
              {PENDING_CONFIRM_EMAIL}
            </span>
            . This takes a second.
          </p>
          <div
            className="ob-scan mt-6 h-[3px] w-full"
            style={{ backgroundColor: "rgba(17,17,17,0.12)" }}
            aria-hidden="true"
          />
        </div>
      );
    }

    if (confirmState === "confirmed") {
      return (
        <div className={`ob-rise ${ruleClass} p-6 lg:p-8`} style={{ borderColor: ink, borderRadius: brand.radius }}>
          <div className="flex items-start gap-3">
            <CheckCircle className="mt-[2px] h-5 w-5 shrink-0" aria-hidden="true" style={{ color: ink }} />
            <div>
              <h2 className="text-[22px] font-bold tracking-[-0.02em]">Email confirmed</h2>
              <p className="mt-2 max-w-[56ch] text-[14px] leading-[1.6]" style={{ color: muted }}>
                <span className="font-bold" style={{ color: ink }}>
                  {PENDING_CONFIRM_EMAIL}
                </span>{" "}
                is now verified at 14:36 UTC. Sign in on this device and your notes follow you to every other one.
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              onClick={() => navigate("sign-in")}
              className="ob-focus inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-none border-2 text-[13px] font-bold uppercase tracking-[0.14em]"
              style={primaryButtonStyle(false)}
            >
              Sign in
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              onClick={() => setConfirmState("expired")}
              className="ob-focus inline-flex h-12 items-center justify-center rounded-none border-2 px-5 text-[13px] font-bold uppercase tracking-[0.14em]"
              style={ghostButtonStyle()}
            >
              Link did not work
            </Button>
          </div>
        </div>
      );
    }

    if (confirmState === "expired") {
      return (
        <div className={`ob-rise ${ruleClass} p-6 lg:p-8`} style={{ borderColor: flag, borderRadius: brand.radius }}>
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-[2px] h-5 w-5 shrink-0" aria-hidden="true" style={{ color: flag }} />
            <div>
              <h2 className="text-[22px] font-bold tracking-[-0.02em]" style={{ color: flag }}>
                This confirmation link has expired
              </h2>
              <p className="mt-2 max-w-[56ch] text-[14px] leading-[1.6]" style={{ color: ink }}>
                Links last 24 hours; this one was issued on 28 Nov 2026 at 09:04 UTC. Your account and any notes on
                it are untouched — request a fresh link and the old one stops working.
              </p>
            </div>
          </div>
          <Button
            type="button"
            onClick={() => setConfirmState("resent")}
            className="ob-focus mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-none border-2 px-5 text-[13px] font-bold uppercase tracking-[0.14em]"
            style={{ backgroundColor: flag, color: paper, borderColor: flag, borderRadius: brand.radius }}
          >
            Send a new link
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      );
    }

    return (
      <div className={`ob-rise ${ruleClass} p-6 lg:p-8`} style={{ borderColor: ink, borderRadius: brand.radius }}>
        <div className="flex items-start gap-3">
          <FileText className="mt-[2px] h-5 w-5 shrink-0" aria-hidden="true" style={{ color: ink }} />
          <div>
            <h2 className="text-[22px] font-bold tracking-[-0.02em]">New link sent</h2>
            <p className="mt-2 max-w-[56ch] text-[14px] leading-[1.6]" style={{ color: muted }}>
              Sent to{" "}
              <span className="font-bold" style={{ color: ink }}>
                {PENDING_CONFIRM_EMAIL}
              </span>{" "}
              at 14:38 UTC. If it has not arrived in ten minutes, check the spam folder before trying again.
            </p>
          </div>
        </div>
        <Button
          type="button"
          onClick={() => setTab("register")}
          className="ob-focus mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-none border-2 px-5 text-[12px] font-bold uppercase tracking-[0.14em]"
          style={ghostButtonStyle()}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to registration
        </Button>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: paper,
        color: ink,
        fontFamily: brand.fontBody,
        "--ob-accent": flag,
        "--ob-primary": ink,
      }}
    >
      <style>{CSS}</style>

      <header className="border-b-2" style={{ borderColor: ink }}>
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 items-center justify-center text-[12px] font-bold"
              style={{ backgroundColor: ink, color: paper, borderRadius: brand.radius }}
            >
              lj
            </span>
            <span className="text-[13px] font-bold uppercase tracking-[0.22em]">
              LJHH<span style={{ color: muted }}> / Notes</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-[12px] sm:inline" style={{ color: muted }}>
              Already have an account?
            </span>
            <Button
              type="button"
              onClick={() => navigate("sign-in")}
              className="ob-focus inline-flex h-10 items-center justify-center gap-2 rounded-none border-2 px-4 text-[12px] font-bold uppercase tracking-[0.14em]"
              style={ghostButtonStyle()}
            >
              Sign in
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] px-6 py-10 lg:py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: muted }}>
              Registration · Step 01 of 02
            </p>
            <h1 className="mt-3 text-[34px] font-bold leading-[1.08] tracking-[-0.03em] lg:text-[40px]">
              Create your LJHH Notes account
            </h1>
            <p className="mt-4 max-w-[62ch] text-[15px] leading-[1.6]" style={{ color: muted }}>
              Plain-text notes, filed in folders, tagged, searchable, and kept to this account alone. Register
              once and sign in from any browser — desktop or phone.
            </p>

            <div className="mt-8 border-b-2 pb-0" style={{ borderColor: "rgba(17,17,17,0.15)" }}>
              <Tabs
                tabs={[
                  { key: "register", label: "Register" },
                  { key: "confirm", label: "Confirm email" },
                ]}
                active={tab}
                onChange={setTab}
              />
            </div>

            <div className="mt-8" key={tab}>
              {tab === "register" ? renderRegisterPanel() : renderConfirmPanel()}
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-12">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.18em]">Password requirements</h2>
                <span
                  className="text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: metCount === 4 ? ink : muted, fontVariantNumeric: "tabular-nums" }}
                >
                  {metCount} of 4 met
                </span>
              </div>

              <div className="mt-3 border-2" style={{ borderColor: ink, borderRadius: brand.radius }}>
                <Table className="w-full text-[13px]" style={{ fontVariantNumeric: "tabular-nums" }}>
                  <caption className="sr-only">
                    Live checklist of the four password requirements, updating as you type
                  </caption>
                  <THead>
                    <TR className="border-b-2" style={{ borderColor: ink }}>
                      <TH className="px-3 py-2 text-left text-[10px] font-bold uppercase tracking-[0.16em]">
                        Requirement
                      </TH>
                      <TH className="px-3 py-2 text-right text-[10px] font-bold uppercase tracking-[0.16em]">
                        Count
                      </TH>
                      <TH className="px-3 py-2 text-right text-[10px] font-bold uppercase tracking-[0.16em]">
                        Status
                      </TH>
                    </TR>
                  </THead>
                  <TBody>
                    {PASSWORD_RULES.map((rule, index) => {
                      const met = rule.test(form.password, form.email);
                      const attempted = form.password.length > 0 || touched.password;
                      const word = met ? "Met" : attempted ? "Missing" : "Pending";
                      const tone = met ? ink : attempted ? flag : muted;
                      return (
                        <TR
                          key={rule.id}
                          className={index < PASSWORD_RULES.length - 1 ? "border-b ob-row" : "ob-row"}
                          style={{ borderColor: "rgba(17,17,17,0.14)" }}
                        >
                          <TD className="px-3 py-2">{rule.label}</TD>
                          <TD className="px-3 py-2 text-right" style={{ color: muted }}>
                            {rule.meter(form.password)}
                          </TD>
                          <TD className="px-3 py-2 text-right">
                            <span
                              className="inline-flex items-center justify-end gap-1.5 text-[12px] font-bold"
                              style={{ color: tone }}
                            >
                              {met ? (
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : attempted ? (
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              {word}
                            </span>
                          </TD>
                        </TR>
                      );
                    })}
                  </TBody>
                </Table>
              </div>
              <p className="mt-3 text-[12px] leading-[1.5]" style={{ color: muted }}>
                We store a hash of your password, never the password itself. Nobody at LJHH can read it back to you.
              </p>

              <h2 className="mt-10 text-[11px] font-bold uppercase tracking-[0.18em]">What the free account gives you</h2>
              <div className="mt-3 border-2" style={{ borderColor: ink, borderRadius: brand.radius }}>
                <Table className="w-full text-[13px]">
                  <caption className="sr-only">Specification of the free LJHH Notes account</caption>
                  <THead>
                    <TR className="border-b-2" style={{ borderColor: ink }}>
                      <TH className="px-3 py-2 text-left text-[10px] font-bold uppercase tracking-[0.16em]">Item</TH>
                      <TH className="px-3 py-2 text-left text-[10px] font-bold uppercase tracking-[0.16em]">
                        Specification
                      </TH>
                    </TR>
                  </THead>
                  <TBody>
                    {SPEC_ROWS.map((row, index) => (
                      <TR
                        key={row[0]}
                        className={index < SPEC_ROWS.length - 1 ? "border-b" : ""}
                        style={{ borderColor: "rgba(17,17,17,0.14)" }}
                      >
                        <TD className="px-3 py-2 whitespace-nowrap" style={{ color: muted }}>
                          {row[0]}
                        </TD>
                        <TD className="px-3 py-2">{row[1]}</TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="border-t-2" style={{ borderColor: ink }}>
        <div
          className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3 px-6 py-5 text-[10px] font-bold uppercase tracking-[0.18em]"
          style={{ color: muted, fontVariantNumeric: "tabular-nums" }}
        >
          <span>LJHH Notes v1.4.0 — 30 Nov 2026</span>
          <span>Sessions expire after 14 days of inactivity</span>
        </div>
      </footer>
    </div>
  );
}
