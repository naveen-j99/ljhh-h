import { useEffect, useState } from "react";
import { NavLink, Navigate, Outlet, Route, Routes } from "react-router-dom";

import SignIn from "@/screens/SignIn";
import Register from "@/screens/Register";
import Notes from "@/screens/Notes";
import NoteDetail from "@/screens/NoteDetail";
import { api } from "@/api/client";
import { clearSessionToken, getSessionToken } from "@/lib/api";

// AC-007 / AC-008: the notes pages need a session that is both present and still valid
// on the server -- it may never have existed, have been revoked by sign-out, or have
// reached its expiry. Any of those sends the user to Sign in before anything behind
// this guard renders.
function RequireSession() {
  const [status, setStatus] = useState<"checking" | "ok" | "denied">(
    getSessionToken() ? "checking" : "denied",
  );

  useEffect(() => {
    if (status !== "checking") return;
    let cancelled = false;
    api
      .GET("/auth/me")
      .then(({ response }) => {
        if (cancelled) return;
        if (response.status === 200) {
          setStatus("ok");
        } else {
          clearSessionToken();
          setStatus("denied");
        }
      })
      .catch(() => {
        if (cancelled) return;
        clearSessionToken();
        setStatus("denied");
      });
    return () => {
      cancelled = true;
    };
  }, [status]);

  if (status === "denied") return <Navigate to="/sign-in" replace />;
  if (status === "checking") return null;
  return <Outlet />;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "block rounded-[var(--brand-radius)] px-3 py-2 text-sm font-medium transition-colors",
    isActive ? "bg-[var(--brand-hover)] text-[var(--brand-fg)]" : "text-[var(--brand-fg-muted)]",
  ].join(" ");

// The screens behind sign-in render inside the side menu. Login and the other
// screens shown before sign-in render on their own, with no menu around them.
function Shell() {
  return (
    <div className="flex min-h-screen">
      <aside
        className="w-56 shrink-0 border-r p-4"
        style={{
          backgroundColor: "var(--brand-surface)",
          borderColor: "var(--brand-border)",
        }}
      >
        <p
          className="mb-4 px-3 text-sm font-semibold"
          style={{ fontFamily: "var(--brand-font-heading)" }}
        >
          {"ljhh h"}
        </p>
        <nav className="flex flex-col gap-1">
          <NavLink to="/notes" className={navLinkClass}>
            {"My notes"}
          </NavLink>
          <NavLink to="/note-detail" className={navLinkClass}>
            {"Note"}
          </NavLink>
        </nav>
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/sign-in" element={<SignIn />} />
      <Route path="/register" element={<Register />} />
      <Route element={<Shell />}>
        <Route element={<RequireSession />}>
          <Route path="/notes" element={<Notes />} />
          <Route path="/note-detail" element={<NoteDetail />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/sign-in" replace />} />
    </Routes>
  );
}
