import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./NoteDetail";

vi.mock("@/lib/navigate", () => ({
  useNavigate: () => vi.fn(),
}));

const postMock = vi.fn();
const deleteMock = vi.fn();
const getMock = vi.fn();
const putMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: {
    GET: (...args: unknown[]) => getMock(...args),
    POST: (...args: unknown[]) => postMock(...args),
    PUT: (...args: unknown[]) => putMock(...args),
    DELETE: (...args: unknown[]) => deleteMock(...args),
  },
}));

// Starts a brand-new, unsaved note the way a signed-in user would: via "New note" on
// the Note screen. This is the only note on this screen the API actually backs.
//
// Creating the note moves focus to the title field a tick later; waiting for that
// here, once, keeps every test's typing in the content field from racing it.
async function startNewNote() {
  const user = userEvent.setup();
  const { container } = render(<Screen />);
  await user.click(screen.getByRole("button", { name: "New note" }));
  await waitFor(() => expect(screen.getByLabelText("Title")).toHaveFocus());
  await user.click(screen.getByLabelText("Text"));
  return { user, container };
}

function clickSave(user: ReturnType<typeof userEvent.setup>) {
  // Both the toolbar and the form footer carry a "Save changes" button; either
  // triggers the same save.
  const [button] = screen.getAllByRole("button", { name: "Save changes" });
  return user.click(button);
}

describe("Note screen", () => {
  beforeEach(() => {
    postMock.mockReset();
    deleteMock.mockReset();
    getMock.mockReset();
    putMock.mockReset();
    // The screen fetches the open note's content as soon as it mounts (AC-020).
    // Left unresolved by default so tests that do not care about that fetch are
    // never raced by it; tests covering AC-020 queue their own response ahead of
    // this with mockResolvedValueOnce / mockRejectedValueOnce.
    getMock.mockImplementation(() => new Promise(() => {}));
  });

  it("[AC-012] prompts for content before an empty note can be saved, and nothing is stored", async () => {
    const { user } = await startNewNote();

    await clickSave(user);

    expect(
      await screen.findByText("A note needs some text before it can be saved."),
    ).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
  });

  it("[AC-011] saves the plain-text content through the API and shows it as saved", async () => {
    postMock.mockResolvedValueOnce({
      data: {
        id: "n_server_1",
        content: "Pick up the dry cleaning",
        createdAt: "2026-11-30T09:15:00Z",
      },
      error: undefined,
      response: { status: 201, ok: true },
    });
    const { user } = await startNewNote();

    await user.type(screen.getByLabelText("Text"), "Pick up the dry cleaning");
    await clickSave(user);

    await waitFor(() =>
      expect(postMock).toHaveBeenCalledWith("/notes", {
        body: { content: "Pick up the dry cleaning" },
      }),
    );
    expect(await screen.findByText(/^Saved at /)).toBeInTheDocument();
    expect(screen.getByText("Pick up the dry cleaning")).toBeInTheDocument();
  });

  it("[AC-013] stores and shows bold and bullet markup as plain text, with no rich-text rendering", async () => {
    const typed = "**Important** reminder\n- call Dana\n- send the invoice";
    postMock.mockResolvedValueOnce({
      data: { id: "n_server_2", content: typed, createdAt: "2026-11-30T09:20:00Z" },
      error: undefined,
      response: { status: 201, ok: true },
    });
    const { user, container } = await startNewNote();

    await user.type(screen.getByLabelText("Text"), typed);
    await clickSave(user);

    await waitFor(() => expect(postMock).toHaveBeenCalledTimes(1));
    expect(postMock).toHaveBeenCalledWith("/notes", { body: { content: typed } });
    // The saved text, markup and line breaks included, is shown exactly as typed.
    const pre = container.querySelector("pre");
    expect(pre).not.toBeNull();
    expect(pre?.textContent).toBe(typed);
    // Nothing inside the note's own content turns the markup into actual bold text
    // or a bullet list.
    expect(pre?.querySelector("strong")).toBeNull();
    expect(pre?.querySelector("b")).toBeNull();
    expect(pre?.querySelector("ul")).toBeNull();
    expect(pre?.querySelector("li")).toBeNull();
  });

  it("[AC-011] leaves the note unsaved and tells me the save failed when the request errors", async () => {
    postMock.mockRejectedValueOnce(new Error("network error"));
    const { user } = await startNewNote();

    await user.type(screen.getByLabelText("Text"), "Something I do not want to lose");
    await clickSave(user);

    expect(
      await screen.findByText("The connection dropped before we could save"),
    ).toBeInTheDocument();
    // Still in the editor, with every word typed still there.
    expect(screen.getByLabelText("Text")).toHaveValue("Something I do not want to lose");
  });

  it("[AC-017] keeps the note and calls the API with nothing when I cancel the delete confirmation", async () => {
    const user = userEvent.setup();
    render(<Screen />);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(await screen.findByText("Delete this note?")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Keep the note" }));

    expect(screen.queryByText("Delete this note?")).not.toBeInTheDocument();
    expect(deleteMock).not.toHaveBeenCalled();
    // The note is still open and unchanged.
    expect(screen.getByText("Rate card — Pelham & Reed, FY27")).toBeInTheDocument();
  });

  it("[AC-016] removes the note from my account through the API when I confirm the delete", async () => {
    deleteMock.mockResolvedValueOnce({
      data: undefined,
      error: undefined,
      response: { status: 204, ok: true },
    });
    const user = userEvent.setup();
    render(<Screen />);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(await screen.findByRole("button", { name: "Delete note" }));

    await waitFor(() =>
      expect(deleteMock).toHaveBeenCalledWith("/notes/{id}", {
        params: { path: { id: "n_4821" } },
      }),
    );
    expect(await screen.findByText("Note deleted")).toBeInTheDocument();
    expect(
      screen.getByText(/“Rate card — Pelham & Reed, FY27” is gone from your account/),
    ).toBeInTheDocument();
  });

  it("[AC-016] shows the request in flight while the note is being deleted", async () => {
    let resolveDelete: (value: unknown) => void = () => {};
    deleteMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveDelete = resolve;
        }),
    );
    const user = userEvent.setup();
    render(<Screen />);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(await screen.findByRole("button", { name: "Delete note" }));

    expect(await screen.findByText("Deleting")).toBeInTheDocument();

    resolveDelete({ data: undefined, error: undefined, response: { status: 204, ok: true } });
    expect(await screen.findByText("Note deleted")).toBeInTheDocument();
  });

  it("[AC-016] keeps the note and shows an error when the delete request fails", async () => {
    deleteMock.mockRejectedValueOnce(new Error("network error"));
    const user = userEvent.setup();
    render(<Screen />);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(await screen.findByRole("button", { name: "Delete note" }));

    expect(
      await screen.findByText(
        "We could not delete this note. Check your connection and try again.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText("Note deleted")).not.toBeInTheDocument();
    // The confirmation dialog is still open so the user can try again or keep the note.
    expect(screen.getByRole("button", { name: "Keep the note" })).toBeInTheDocument();
  });

  it("[AC-014] saves edited content through the API and shows it when the note is open again", async () => {
    getMock.mockResolvedValueOnce({
      data: {
        id: "n_4821",
        content: "The previously saved content, before any edits.",
        createdAt: "2026-11-06T09:41:00Z",
      },
      error: undefined,
      response: { status: 200, ok: true },
    });
    putMock.mockResolvedValueOnce({
      data: {
        id: "n_4821",
        content: "Marcus confirmed the new rates by email this morning.",
        createdAt: "2026-11-06T09:41:00Z",
      },
      error: undefined,
      response: { status: 200, ok: true },
    });
    const user = userEvent.setup();
    render(<Screen />);
    expect(
      await screen.findByText("The previously saved content, before any edits."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit note" }));
    // Starting an edit moves focus to the title field a tick later; waiting for that
    // here keeps the typing below from being interrupted by it.
    await waitFor(() => expect(screen.getByLabelText("Title")).toHaveFocus());
    await user.clear(screen.getByLabelText("Text"));
    await user.type(
      screen.getByLabelText("Text"),
      "Marcus confirmed the new rates by email this morning.",
    );
    await clickSave(user);

    await waitFor(() =>
      expect(putMock).toHaveBeenCalledWith("/notes/{id}", {
        params: { path: { id: "n_4821" } },
        body: { content: "Marcus confirmed the new rates by email this morning." },
      }),
    );
    expect(
      await screen.findByText("Marcus confirmed the new rates by email this morning."),
    ).toBeInTheDocument();
  });

  it("[AC-015] discards unsaved edits and keeps the previously saved content when I leave without saving", async () => {
    getMock.mockResolvedValueOnce({
      data: {
        id: "n_4821",
        content: "The previously saved content, before any edits.",
        createdAt: "2026-11-06T09:41:00Z",
      },
      error: undefined,
      response: { status: 200, ok: true },
    });
    const user = userEvent.setup();
    render(<Screen />);
    expect(
      await screen.findByText("The previously saved content, before any edits."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit note" }));
    await waitFor(() => expect(screen.getByLabelText("Title")).toHaveFocus());
    await user.clear(screen.getByLabelText("Text"));
    await user.type(screen.getByLabelText("Text"), "A change I will not save.");

    const [cancelButton] = screen.getAllByRole("button", { name: "Cancel" });
    await user.click(cancelButton);
    expect(await screen.findByText("Discard your edits?")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Discard edits" }));

    expect(screen.queryByText("Discard your edits?")).not.toBeInTheDocument();
    expect(putMock).not.toHaveBeenCalled();
    // The note's previously saved content is shown, the discarded change nowhere.
    expect(screen.getByText("The previously saved content, before any edits.")).toBeInTheDocument();
    expect(screen.queryByText("A change I will not save.")).not.toBeInTheDocument();
  });

  it("[AC-020] fetches the open note's full content by id as soon as the reading view loads", async () => {
    getMock.mockResolvedValueOnce({
      data: {
        id: "n_4821",
        content: "The full plain-text content the server holds for this note.",
        createdAt: "2026-11-06T09:41:00Z",
      },
      error: undefined,
      response: { status: 200, ok: true },
    });

    render(<Screen />);

    expect(getMock).toHaveBeenCalledWith("/notes/{id}", { params: { path: { id: "n_4821" } } });
    expect(
      await screen.findByText("The full plain-text content the server holds for this note."),
    ).toBeInTheDocument();
  });

  it("[AC-020] shows the note is loading while a selected note's content is being fetched", async () => {
    const user = userEvent.setup();
    render(<Screen />);

    let resolveGet: (value: unknown) => void = () => {};
    getMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveGet = resolve;
        }),
    );

    // The rail with sibling notes renders twice (one layout for narrow screens, one
    // for wide); either copy opens the same note.
    const [kickoffLink] = screen.getAllByText("Kickoff call — Linnea Harkness, Vantage Freight");
    await user.click(kickoffLink);

    expect(await screen.findByText("Loading note…")).toBeInTheDocument();

    resolveGet({
      data: {
        id: "n_4777",
        content: "Called Linnea this morning about the depot handover.",
        createdAt: "2026-11-24T11:05:00Z",
      },
      error: undefined,
      response: { status: 200, ok: true },
    });

    expect(
      await screen.findByText("Called Linnea this morning about the depot handover."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Loading note…")).not.toBeInTheDocument();
  });

  it("[AC-020] displays the full plain-text content of the note I select from the list", async () => {
    const user = userEvent.setup();
    render(<Screen />);
    getMock.mockResolvedValueOnce({
      data: {
        id: "n_4810",
        content: "Dana now owns the Mercer brief, handover notes attached.",
        createdAt: "2026-11-28T08:20:00Z",
      },
      error: undefined,
      response: { status: 200, ok: true },
    });

    const [handoverLink] = screen.getAllByText("Handover — Dana picks up the Mercer brief");
    await user.click(handoverLink);

    await waitFor(() =>
      expect(getMock).toHaveBeenCalledWith("/notes/{id}", { params: { path: { id: "n_4810" } } }),
    );
    expect(
      await screen.findByText("Dana now owns the Mercer brief, handover notes attached."),
    ).toBeInTheDocument();
  });

  it("[AC-010] shows the refusal result instead of content when the note belongs to another account", async () => {
    getMock.mockResolvedValueOnce({
      data: undefined,
      error: { message: "This note could not be found." },
      response: { status: 404, ok: false },
    });

    render(<Screen />);

    // The note's own content is never shown for a request the server refused.
    expect(
      await screen.findByText("We could not load this note. Check your connection and try again."),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Agreed with Marcus Pelham on 27 Nov. Rates hold until 30 Jun 2027.", {
        exact: false,
      }),
    ).not.toBeInTheDocument();
  });

  it("[AC-024] adds a tag to the note through the API, creating it if new, and shows it on the note", async () => {
    postMock.mockResolvedValueOnce({
      data: {
        id: "n_4821",
        content: "Agreed with Marcus Pelham on 27 Nov. Rates hold until 30 Jun 2027.",
        createdAt: "2026-11-06T09:41:00Z",
        tags: [
          { id: "t_billing", name: "billing" },
          { id: "t_pelham-reed", name: "pelham-reed" },
          { id: "t_q4", name: "q4" },
          { id: "t_handover", name: "handover" },
        ],
      },
      error: undefined,
      response: { status: 201, ok: true },
    });
    const user = userEvent.setup();
    render(<Screen />);

    const [tagInput] = await screen.findAllByLabelText("Add a tag");
    await user.type(tagInput, "handover");
    const [addButton] = screen.getAllByRole("button", { name: "Add" });
    await user.click(addButton);

    await waitFor(() =>
      expect(postMock).toHaveBeenCalledWith("/notes/{id}/tags", {
        params: { path: { id: "n_4821" } },
        body: { name: "handover" },
      }),
    );
    expect(screen.getAllByText("Tag “handover” added to this note.").length).toBeGreaterThan(0);
    expect(screen.getAllByText("handover").length).toBeGreaterThan(0);
  });

  it("[AC-024] shows an error and adds nothing when the tag cannot be saved", async () => {
    postMock.mockRejectedValueOnce(new Error("network error"));
    const user = userEvent.setup();
    render(<Screen />);

    const [tagInput] = await screen.findAllByLabelText("Add a tag");
    await user.type(tagInput, "handover");
    const [addButton] = screen.getAllByRole("button", { name: "Add" });
    await user.click(addButton);

    expect(
      (
        await screen.findAllByText(
          "We could not add this tag. Check your connection and try again.",
        )
      ).length,
    ).toBeGreaterThan(0);
    expect(screen.queryByText("handover")).not.toBeInTheDocument();
  });

  it("[AC-026] removes a tag from the note through the API and it no longer shows", async () => {
    deleteMock.mockResolvedValueOnce({
      data: {
        id: "n_4821",
        content: "Agreed with Marcus Pelham on 27 Nov. Rates hold until 30 Jun 2027.",
        createdAt: "2026-11-06T09:41:00Z",
        tags: [
          { id: "t_pelham-reed", name: "pelham-reed" },
          { id: "t_q4", name: "q4" },
        ],
      },
      error: undefined,
      response: { status: 200, ok: true },
    });
    const user = userEvent.setup();
    render(<Screen />);
    const [removeButton] = screen.getAllByRole("button", { name: "Remove tag billing" });

    await user.click(removeButton);

    await waitFor(() =>
      expect(deleteMock).toHaveBeenCalledWith("/notes/{id}/tags/{tag_id}", {
        params: { path: { id: "n_4821", tag_id: "t_billing" } },
      }),
    );
    expect(
      screen.getAllByText("Tag “billing” removed. This note will not show when you filter by it.")
        .length,
    ).toBeGreaterThan(0);
    expect(screen.queryAllByRole("button", { name: "Remove tag billing" })).toHaveLength(0);
  });

  it("[AC-026] keeps the tag and shows an error when the removal request fails", async () => {
    deleteMock.mockRejectedValueOnce(new Error("network error"));
    const user = userEvent.setup();
    render(<Screen />);
    const [removeButton] = screen.getAllByRole("button", { name: "Remove tag billing" });

    await user.click(removeButton);

    expect(
      (
        await screen.findAllByText(
          "We could not remove this tag. Check your connection and try again.",
        )
      ).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: "Remove tag billing" }).length).toBeGreaterThan(0);
  });

  it("[AC-021] fetches the signed-in user's folders as soon as this screen mounts", async () => {
    getMock.mockImplementation((path: string) => {
      if (path === "/folders") {
        return Promise.resolve({
          data: [{ id: "f_1", name: "Client work", createdAt: "2026-01-04T09:00:00Z" }],
          error: undefined,
          response: { status: 200, ok: true },
        });
      }
      return new Promise(() => {});
    });

    render(<Screen />);

    expect(getMock).toHaveBeenCalledWith("/folders");
    const [select] = await screen.findAllByLabelText("Folder for this note");
    await waitFor(() => expect(within(select).getByText("Client work")).toBeInTheDocument());
  });

  it("[AC-021] assigns the open note to a folder through the API and shows it as belonging to that folder", async () => {
    getMock.mockImplementation((path: string) => {
      if (path === "/folders") {
        return Promise.resolve({
          data: [{ id: "f_1", name: "Client work", createdAt: "2026-01-04T09:00:00Z" }],
          error: undefined,
          response: { status: 200, ok: true },
        });
      }
      return new Promise(() => {});
    });
    putMock.mockResolvedValueOnce({
      data: {
        id: "n_4821",
        content: "Agreed with Marcus Pelham on 27 Nov. Rates hold until 30 Jun 2027.",
        createdAt: "2026-11-06T09:41:00Z",
        folderId: "f_1",
      },
      error: undefined,
      response: { status: 200, ok: true },
    });
    const user = userEvent.setup();
    render(<Screen />);
    const [select] = await screen.findAllByLabelText("Folder for this note");
    await waitFor(() => expect(within(select).getByText("Client work")).toBeInTheDocument());

    await user.selectOptions(select, "f_1");

    await waitFor(() =>
      expect(putMock).toHaveBeenCalledWith("/notes/{id}", {
        params: { path: { id: "n_4821" } },
        body: { folderId: "f_1" },
      }),
    );
    expect(await screen.findByText("Moved to Client work.")).toBeInTheDocument();
    expect(select).toHaveValue("f_1");
  });

  it("[AC-023] moves the note to a different folder, updating its folder membership", async () => {
    getMock.mockImplementation((path: string) => {
      if (path === "/folders") {
        return Promise.resolve({
          data: [
            { id: "f_1", name: "Client work", createdAt: "2026-01-04T09:00:00Z" },
            { id: "f_2", name: "Archive", createdAt: "2026-01-04T09:00:00Z" },
          ],
          error: undefined,
          response: { status: 200, ok: true },
        });
      }
      return new Promise(() => {});
    });
    putMock.mockResolvedValueOnce({
      data: {
        id: "n_4821",
        content: "Agreed with Marcus Pelham on 27 Nov. Rates hold until 30 Jun 2027.",
        createdAt: "2026-11-06T09:41:00Z",
        folderId: "f_2",
      },
      error: undefined,
      response: { status: 200, ok: true },
    });
    const user = userEvent.setup();
    render(<Screen />);
    const [select] = await screen.findAllByLabelText("Folder for this note");
    await waitFor(() => expect(within(select).getByText("Archive")).toBeInTheDocument());

    await user.selectOptions(select, "f_2");

    await waitFor(() =>
      expect(putMock).toHaveBeenCalledWith("/notes/{id}", {
        params: { path: { id: "n_4821" } },
        body: { folderId: "f_2" },
      }),
    );
    expect(await screen.findByText("Moved to Archive.")).toBeInTheDocument();
  });

  it("[AC-023] removes the note from its folder when I pick No folder", async () => {
    getMock.mockImplementation((path: string) => {
      if (path === "/folders") {
        return Promise.resolve({
          data: [{ id: "f_1", name: "Client work", createdAt: "2026-01-04T09:00:00Z" }],
          error: undefined,
          response: { status: 200, ok: true },
        });
      }
      return new Promise(() => {});
    });
    putMock.mockResolvedValueOnce({
      data: {
        id: "n_4821",
        content: "Agreed with Marcus Pelham on 27 Nov. Rates hold until 30 Jun 2027.",
        createdAt: "2026-11-06T09:41:00Z",
        folderId: null,
      },
      error: undefined,
      response: { status: 200, ok: true },
    });
    const user = userEvent.setup();
    render(<Screen />);
    const [select] = await screen.findAllByLabelText("Folder for this note");
    await waitFor(() => expect(within(select).getByText("Client work")).toBeInTheDocument());

    await user.selectOptions(select, "none");

    await waitFor(() =>
      expect(putMock).toHaveBeenCalledWith("/notes/{id}", {
        params: { path: { id: "n_4821" } },
        body: { folderId: null },
      }),
    );
    expect(
      await screen.findByText("Taken out of its folder. It still shows in All notes."),
    ).toBeInTheDocument();
  });

  it("[AC-023] keeps the note's current folder and shows an error when moving it fails", async () => {
    getMock.mockImplementation((path: string) => {
      if (path === "/folders") {
        return Promise.resolve({
          data: [{ id: "f_1", name: "Client work", createdAt: "2026-01-04T09:00:00Z" }],
          error: undefined,
          response: { status: 200, ok: true },
        });
      }
      return new Promise(() => {});
    });
    putMock.mockRejectedValueOnce(new Error("network error"));
    const user = userEvent.setup();
    render(<Screen />);
    const [select] = await screen.findAllByLabelText("Folder for this note");
    await waitFor(() => expect(within(select).getByText("Client work")).toBeInTheDocument());

    await user.selectOptions(select, "f_1");

    expect(
      await screen.findByText("We could not move this note. Check your connection and try again."),
    ).toBeInTheDocument();
  });

  it("[AC-020] shows an error and lets me retry when fetching the selected note fails", async () => {
    const user = userEvent.setup();
    render(<Screen />);
    getMock.mockRejectedValueOnce(new Error("network error"));

    const [kickoffLink] = screen.getAllByText("Kickoff call — Linnea Harkness, Vantage Freight");
    await user.click(kickoffLink);

    expect(
      await screen.findByText("We could not load this note. Check your connection and try again."),
    ).toBeInTheDocument();

    getMock.mockResolvedValueOnce({
      data: {
        id: "n_4777",
        content: "Called Linnea this morning about the depot handover.",
        createdAt: "2026-11-24T11:05:00Z",
      },
      error: undefined,
      response: { status: 200, ok: true },
    });
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(
      await screen.findByText("Called Linnea this morning about the depot handover."),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("We could not load this note. Check your connection and try again."),
    ).not.toBeInTheDocument();
  });
});
