import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./Notes";

const navigateMock = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateMock,
}));

const postMock = vi.fn();
const getMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: {
    POST: (...args: unknown[]) => postMock(...args),
    GET: (...args: unknown[]) => getMock(...args),
  },
}));

const clearSessionTokenMock = vi.fn();
vi.mock("@/lib/api", () => ({
  clearSessionToken: (...args: unknown[]) => clearSessionTokenMock(...args),
}));

async function openSignOutDialog() {
  const user = userEvent.setup();
  render(<Screen />);
  await user.click(screen.getByRole("button", { name: "Sign out" }));
  return user;
}

describe("My notes screen", () => {
  beforeEach(() => {
    navigateMock.mockClear();
    postMock.mockReset();
    getMock.mockReset();
    clearSessionTokenMock.mockClear();
    // The list fetches the signed-in user's own notes as soon as it mounts
    // (AC-009). Left unresolved by default so tests that do not care about that
    // fetch are never raced by it; tests covering AC-009 queue their own response
    // ahead of this with mockResolvedValueOnce / mockRejectedValueOnce.
    getMock.mockImplementation(() => new Promise(() => {}));
  });

  it("[AC-006] ends the session and returns to Sign in when I confirm sign-out", async () => {
    postMock.mockResolvedValueOnce({
      data: { message: "Signed out." },
      error: undefined,
      response: { status: 200, ok: true },
    });
    const user = await openSignOutDialog();

    const confirm = await screen.findByRole("button", { name: "Sign out now" });
    await user.click(confirm);

    expect(postMock).toHaveBeenCalledWith("/auth/logout", {});
    expect(clearSessionTokenMock).toHaveBeenCalledTimes(1);
    expect(navigateMock).toHaveBeenCalledWith("sign-in");
  });

  it("[AC-006] still ends the session locally when the logout request fails", async () => {
    postMock.mockRejectedValueOnce(new Error("network error"));
    const user = await openSignOutDialog();

    const confirm = await screen.findByRole("button", { name: "Sign out now" });
    await user.click(confirm);

    expect(clearSessionTokenMock).toHaveBeenCalledTimes(1);
    expect(navigateMock).toHaveBeenCalledWith("sign-in");
  });

  it("[AC-006] does not end the session when I stay signed in instead", async () => {
    const user = await openSignOutDialog();

    const stay = await screen.findByRole("button", { name: "Stay signed in" });
    await user.click(stay);

    expect(postMock).not.toHaveBeenCalled();
    expect(clearSessionTokenMock).not.toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("[AC-009] shows the notes are loading while the signed-in user's list is being fetched", async () => {
    render(<Screen />);

    expect(getMock).toHaveBeenCalledWith("/notes");
    expect(await screen.findByText("Loading your notes…")).toBeInTheDocument();
  });

  it("[AC-009] lists only the notes GET /notes returns for the signed-in user", async () => {
    getMock.mockReset();
    getMock.mockResolvedValueOnce({
      data: [
        {
          id: "n-own-1",
          content: "My own first note\nwith a second line of detail",
          createdAt: "2026-11-30T09:00:00Z",
        },
        {
          id: "n-own-2",
          content: "My own second note\nwith its own detail line",
          createdAt: "2026-11-29T09:00:00Z",
        },
      ],
      error: undefined,
      response: { status: 200, ok: true },
    });

    render(<Screen />);

    expect(await screen.findByText("My own first note")).toBeInTheDocument();
    expect(screen.getByText("My own second note")).toBeInTheDocument();
    // Nothing from any other account is ever rendered: only the two notes this
    // call returned appear.
    expect(screen.getAllByRole("row")).toHaveLength(3); // header row + 2 notes
  });

  it("[AC-009] shows the empty state when the signed-in user has no notes of their own", async () => {
    getMock.mockReset();
    getMock.mockResolvedValueOnce({
      data: [],
      error: undefined,
      response: { status: 200, ok: true },
    });

    render(<Screen />);

    expect(await screen.findByText("Nothing written yet")).toBeInTheDocument();
  });

  it("[AC-018] lists notes most-recently-updated first, showing enough of each to identify it", async () => {
    getMock.mockReset();
    getMock.mockResolvedValueOnce({
      data: [
        {
          id: "n-older-edit",
          content: "Older note, but edited most recently\nsecond line",
          createdAt: "2026-11-01T09:00:00Z",
          updatedAt: "2026-12-01T09:00:00Z",
        },
        {
          id: "n-newer-untouched",
          content: "Newer note, never edited since creation\nsecond line",
          createdAt: "2026-11-30T09:00:00Z",
        },
      ],
      error: undefined,
      response: { status: 200, ok: true },
    });

    render(<Screen />);

    const rows = await screen.findAllByRole("row");
    // header row first, then notes ordered by most recently updated: the note last
    // touched on 2026-12-01 appears before the one only ever created, even though
    // it was created earlier.
    expect(rows[1]).toHaveTextContent("Older note, but edited most recently");
    expect(rows[2]).toHaveTextContent("Newer note, never edited since creation");
  });

  it("[AC-019] invites me to create my first note when I have none yet", async () => {
    getMock.mockReset();
    getMock.mockResolvedValueOnce({
      data: [],
      error: undefined,
      response: { status: 200, ok: true },
    });

    render(<Screen />);

    expect(await screen.findByText("Nothing written yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Write your first note" })).toBeInTheDocument();
  });

  it("[AC-009] shows an error and lets me retry when the notes list cannot be fetched", async () => {
    getMock.mockReset();
    getMock.mockRejectedValueOnce(new Error("network error"));

    render(<Screen />);

    expect(
      await screen.findByText("We could not load your notes. Check your connection and try again."),
    ).toBeInTheDocument();

    getMock.mockResolvedValueOnce({
      data: [
        {
          id: "n-own-1",
          content: "My own first note\nwith a second line of detail",
          createdAt: "2026-11-30T09:00:00Z",
        },
      ],
      error: undefined,
      response: { status: 200, ok: true },
    });
    await userEvent.setup().click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("My own first note")).toBeInTheDocument();
    expect(
      screen.queryByText("We could not load your notes. Check your connection and try again."),
    ).not.toBeInTheDocument();
  });
});
