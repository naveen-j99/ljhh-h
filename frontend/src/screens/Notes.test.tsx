import { render, screen, waitFor } from "@testing-library/react";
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

const EMPTY_FOLDERS_RESPONSE = {
  data: [],
  error: undefined,
  response: { status: 200, ok: true },
};

const EMPTY_TAGS_RESPONSE = {
  data: [],
  error: undefined,
  response: { status: 200, ok: true },
};

// This screen fetches the signed-in user's notes (GET /notes), folders
// (GET /folders) and tags (GET /tags) as soon as it mounts. Routes each call by
// path so a test that only cares about one of them can set its response without
// racing the others; folders and tags default to an empty list unless a test
// overrides them.
function routeGets({
  notes,
  folders = () => Promise.resolve(EMPTY_FOLDERS_RESPONSE),
  tags = () => Promise.resolve(EMPTY_TAGS_RESPONSE),
}) {
  getMock.mockImplementation((path: string) => {
    if (path === "/folders") return folders();
    if (path === "/tags") return tags();
    return notes();
  });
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
    // with routeGets.
    routeGets({ notes: () => new Promise(() => {}) });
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
    routeGets({
      notes: () =>
        Promise.resolve({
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
        }),
    });

    render(<Screen />);

    expect(await screen.findByText("My own first note")).toBeInTheDocument();
    expect(screen.getByText("My own second note")).toBeInTheDocument();
    // Nothing from any other account is ever rendered: only the two notes this
    // call returned appear.
    expect(screen.getAllByRole("row")).toHaveLength(3); // header row + 2 notes
  });

  it("[AC-009] shows the empty state when the signed-in user has no notes of their own", async () => {
    routeGets({
      notes: () =>
        Promise.resolve({ data: [], error: undefined, response: { status: 200, ok: true } }),
    });

    render(<Screen />);

    expect(await screen.findByText("Nothing written yet")).toBeInTheDocument();
  });

  it("[AC-018] lists notes most-recently-updated first, showing enough of each to identify it", async () => {
    routeGets({
      notes: () =>
        Promise.resolve({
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
        }),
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
    routeGets({
      notes: () =>
        Promise.resolve({ data: [], error: undefined, response: { status: 200, ok: true } }),
    });

    render(<Screen />);

    expect(await screen.findByText("Nothing written yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Write your first note" })).toBeInTheDocument();
  });

  it("[AC-009] shows an error and lets me retry when the notes list cannot be fetched", async () => {
    routeGets({ notes: () => Promise.reject(new Error("network error")) });

    render(<Screen />);

    expect(
      await screen.findByText("We could not load your notes. Check your connection and try again."),
    ).toBeInTheDocument();

    routeGets({
      notes: () =>
        Promise.resolve({
          data: [
            {
              id: "n-own-1",
              content: "My own first note\nwith a second line of detail",
              createdAt: "2026-11-30T09:00:00Z",
            },
          ],
          error: undefined,
          response: { status: 200, ok: true },
        }),
    });
    await userEvent.setup().click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText("My own first note")).toBeInTheDocument();
    expect(
      screen.queryByText("We could not load your notes. Check your connection and try again."),
    ).not.toBeInTheDocument();
  });

  it("[AC-022] fetches the signed-in user's folders as soon as this screen mounts", async () => {
    routeGets({
      notes: () =>
        Promise.resolve({ data: [], error: undefined, response: { status: 200, ok: true } }),
      folders: () =>
        Promise.resolve({
          data: [{ id: "f-clients", name: "Clients", createdAt: "2026-01-04T09:00:00Z" }],
          error: undefined,
          response: { status: 200, ok: true },
        }),
    });

    render(<Screen />);

    expect(getMock).toHaveBeenCalledWith("/folders");
    expect(await screen.findByRole("button", { name: /Clients/ })).toBeInTheDocument();
  });

  it("[AC-021] creates a folder through the API and lets me file notes under it", async () => {
    postMock.mockResolvedValueOnce({
      data: { id: "f-audit-2027", name: "Audit 2027", createdAt: "2026-12-21T10:00:00Z" },
      error: undefined,
      response: { status: 201, ok: true },
    });
    routeGets({
      notes: () =>
        Promise.resolve({ data: [], error: undefined, response: { status: 200, ok: true } }),
    });
    const user = userEvent.setup();
    render(<Screen />);
    await screen.findByText("Nothing written yet");

    await user.click(screen.getByRole("button", { name: "New" }));
    await user.type(screen.getByLabelText("Folder name"), "Audit 2027");
    await user.click(screen.getByRole("button", { name: "Create folder" }));

    await waitFor(() =>
      expect(postMock).toHaveBeenCalledWith("/folders", { body: { name: "Audit 2027" } }),
    );
    expect(
      await screen.findByText(
        "Folder “Audit 2027” created. Assign a note to it from the note editor.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Audit 2027/ })).toBeInTheDocument();
  });

  it("[AC-021] shows an error and creates nothing when the folder cannot be saved", async () => {
    postMock.mockRejectedValueOnce(new Error("network error"));
    routeGets({
      notes: () =>
        Promise.resolve({ data: [], error: undefined, response: { status: 200, ok: true } }),
    });
    const user = userEvent.setup();
    render(<Screen />);
    await screen.findByText("Nothing written yet");

    await user.click(screen.getByRole("button", { name: "New" }));
    await user.type(screen.getByLabelText("Folder name"), "Audit 2027");
    await user.click(screen.getByRole("button", { name: "Create folder" }));

    expect(
      await screen.findByText(
        "We could not create this folder. Check your connection and try again.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Audit 2027/ })).not.toBeInTheDocument();
  });

  it("[AC-022] shows only the notes filed under the folder I select", async () => {
    routeGets({
      notes: () =>
        Promise.resolve({
          data: [
            {
              id: "n-clients-1",
              content: "Call: Hollander renewal\nDiscussed the pricing and term.",
              createdAt: "2026-11-29T17:10:00Z",
              folderId: "f-clients",
            },
            {
              id: "n-board-1",
              content: "Q4 board pack talking points\nThree slides on runway.",
              createdAt: "2026-11-24T10:00:00Z",
              folderId: "f-board",
            },
          ],
          error: undefined,
          response: { status: 200, ok: true },
        }),
      folders: () =>
        Promise.resolve({
          data: [
            { id: "f-clients", name: "Clients", createdAt: "2026-01-04T09:00:00Z" },
            { id: "f-board", name: "Board & governance", createdAt: "2026-01-04T09:00:00Z" },
          ],
          error: undefined,
          response: { status: 200, ok: true },
        }),
    });
    const user = userEvent.setup();
    render(<Screen />);
    expect(await screen.findByText("Call: Hollander renewal")).toBeInTheDocument();
    expect(screen.getByText("Q4 board pack talking points")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clients 1" }));

    expect(screen.getByText("Call: Hollander renewal")).toBeInTheDocument();
    expect(screen.queryByText("Q4 board pack talking points")).not.toBeInTheDocument();
  });

  it("[AC-025] fetches the signed-in user's tags as soon as this screen mounts", async () => {
    routeGets({
      notes: () =>
        Promise.resolve({ data: [], error: undefined, response: { status: 200, ok: true } }),
      tags: () =>
        Promise.resolve({
          data: [
            { id: "t-pricing", name: "pricing" },
            { id: "t-urgent", name: "urgent" },
          ],
          error: undefined,
          response: { status: 200, ok: true },
        }),
    });

    render(<Screen />);

    expect(getMock).toHaveBeenCalledWith("/tags");
    expect(await screen.findByRole("button", { name: "pricing" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "urgent" })).toBeInTheDocument();
  });

  it("[AC-025] shows only my notes carrying the tag I filter by", async () => {
    routeGets({
      notes: () =>
        Promise.resolve({
          data: [
            {
              id: "n-pricing-1",
              content: "Pricing experiment — per-seat vs usage\nTwo cohorts, four weeks.",
              createdAt: "2026-11-20T16:30:00Z",
              tags: [{ id: "t-pricing", name: "pricing" }],
            },
            {
              id: "n-personal-1",
              content: "Saturday — groceries and the car\nOlives, rye bread.",
              createdAt: "2026-11-28T20:14:00Z",
              tags: [{ id: "t-personal", name: "personal" }],
            },
          ],
          error: undefined,
          response: { status: 200, ok: true },
        }),
      tags: () =>
        Promise.resolve({
          data: [
            { id: "t-pricing", name: "pricing" },
            { id: "t-personal", name: "personal" },
          ],
          error: undefined,
          response: { status: 200, ok: true },
        }),
    });
    const user = userEvent.setup();
    render(<Screen />);
    expect(await screen.findByText("Pricing experiment — per-seat vs usage")).toBeInTheDocument();
    expect(screen.getByText("Saturday — groceries and the car")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "pricing" }));

    expect(screen.getByText("Pricing experiment — per-seat vs usage")).toBeInTheDocument();
    expect(screen.queryByText("Saturday — groceries and the car")).not.toBeInTheDocument();
  });

  it("[AC-025] shows every note again once the tag filter is cleared", async () => {
    routeGets({
      notes: () =>
        Promise.resolve({
          data: [
            {
              id: "n-pricing-1",
              content: "Pricing experiment — per-seat vs usage\nTwo cohorts, four weeks.",
              createdAt: "2026-11-20T16:30:00Z",
              tags: [{ id: "t-pricing", name: "pricing" }],
            },
            {
              id: "n-personal-1",
              content: "Saturday — groceries and the car\nOlives, rye bread.",
              createdAt: "2026-11-28T20:14:00Z",
              tags: [{ id: "t-personal", name: "personal" }],
            },
          ],
          error: undefined,
          response: { status: 200, ok: true },
        }),
      tags: () =>
        Promise.resolve({
          data: [
            { id: "t-pricing", name: "pricing" },
            { id: "t-personal", name: "personal" },
          ],
          error: undefined,
          response: { status: 200, ok: true },
        }),
    });
    const user = userEvent.setup();
    render(<Screen />);
    await screen.findByText("Pricing experiment — per-seat vs usage");

    const pricingTag = screen.getByRole("button", { name: "pricing" });
    await user.click(pricingTag);
    expect(screen.queryByText("Saturday — groceries and the car")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "pricing" }));

    expect(screen.getByText("Pricing experiment — per-seat vs usage")).toBeInTheDocument();
    expect(screen.getByText("Saturday — groceries and the car")).toBeInTheDocument();
  });
});
