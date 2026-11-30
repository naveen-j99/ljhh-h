import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./Notes";

const navigateMock = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateMock,
}));

const postMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: { POST: (...args: unknown[]) => postMock(...args) },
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
    clearSessionTokenMock.mockClear();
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
});
