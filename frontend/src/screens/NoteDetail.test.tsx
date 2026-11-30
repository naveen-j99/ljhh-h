import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./NoteDetail";

vi.mock("@/lib/navigate", () => ({
  useNavigate: () => vi.fn(),
}));

const postMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: { POST: (...args: unknown[]) => postMock(...args) },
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
});
