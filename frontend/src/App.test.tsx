import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import App from "./App";

const getMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: {
    GET: (...args: unknown[]) => getMock(...args),
    POST: (...args: unknown[]) => vi.fn()(...args),
  },
}));

const getSessionTokenMock = vi.fn();
const clearSessionTokenMock = vi.fn();
vi.mock("@/lib/api", () => ({
  getSessionToken: (...args: unknown[]) => getSessionTokenMock(...args),
  clearSessionToken: (...args: unknown[]) => clearSessionTokenMock(...args),
  setSessionToken: vi.fn(),
}));

describe("App", () => {
  beforeEach(() => {
    getMock.mockReset();
    // The My notes screen fetches its own notes list (AC-009) as soon as it
    // mounts, on top of whatever call a given test queues (such as /auth/me).
    // Left unresolved by default so that second call never races a test that
    // does not care about it.
    getMock.mockImplementation(() => new Promise(() => {}));
    getSessionTokenMock.mockReset();
    clearSessionTokenMock.mockClear();
  });

  it("opens on Sign in, with no menu around it", () => {
    getSessionTokenMock.mockReturnValue(null);
    const { container } = render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(container.firstChild).not.toBeNull();
    // The menu belongs to the screens behind sign-in, so none of its links is here.
    expect(screen.queryByRole("link", { name: "My notes" })).toBeNull();
  });

  it("[AC-008] sends me to Sign in when I open My notes with no session", () => {
    getSessionTokenMock.mockReturnValue(null);
    render(
      <MemoryRouter initialEntries={["/notes"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Sign in", level: 1 })).toBeTruthy();
    // No session to check, so the notes data is never requested either.
    expect(getMock).not.toHaveBeenCalled();
  });

  it("[AC-007] sends me to Sign in when my session has reached its expiry", async () => {
    const token = crypto.randomUUID();
    getSessionTokenMock.mockReturnValue(token);
    getMock.mockResolvedValueOnce({
      data: undefined,
      error: { message: "Sign in first." },
      response: { status: 401, ok: false },
    });

    render(
      <MemoryRouter initialEntries={["/notes"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "Sign in", level: 1 })).toBeTruthy();
    expect(clearSessionTokenMock).toHaveBeenCalledTimes(1);
  });

  it("[AC-007] opens My notes when my session is still valid", async () => {
    const token = crypto.randomUUID();
    getSessionTokenMock.mockReturnValue(token);
    getMock.mockResolvedValueOnce({
      data: { id: "u-1", email: "naveen.junupala@quorq.ai", role: "user" },
      error: undefined,
      response: { status: 200, ok: true },
    });

    render(
      <MemoryRouter initialEntries={["/notes"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "My notes", level: 1 })).toBeTruthy();
    expect(clearSessionTokenMock).not.toHaveBeenCalled();
  });
});
