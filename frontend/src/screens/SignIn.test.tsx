import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./SignIn";

const navigateMock = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateMock,
}));

const postMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: { POST: (...args: unknown[]) => postMock(...args) },
}));

const setSessionTokenMock = vi.fn();
vi.mock("@/lib/api", () => ({
  setSessionToken: (...args: unknown[]) => setSessionTokenMock(...args),
}));

describe("Sign in screen", () => {
  beforeEach(() => {
    navigateMock.mockClear();
    postMock.mockReset();
    setSessionTokenMock.mockClear();
  });

  it("[AC-004] signs me in and takes me to my notes list", async () => {
    const token = crypto.randomUUID();
    postMock.mockResolvedValueOnce({
      data: { token },
      error: undefined,
      response: { status: 200, ok: true },
    });
    const user = userEvent.setup();
    render(<Screen />);

    await user.type(screen.getByLabelText("Email address"), "registered.user@example.com");
    await user.type(screen.getByLabelText("Password"), crypto.randomUUID());
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("notes"));
    expect(setSessionTokenMock).toHaveBeenCalledWith(token);
    expect(postMock).toHaveBeenCalledTimes(1);
    const [path, init] = postMock.mock.calls[0] as [string, { body: { email: string } }];
    expect(path).toBe("/auth/login");
    expect(init.body.email).toBe("registered.user@example.com");
  });

  it("[AC-005] shows a generic message when the email or password does not match an account", async () => {
    postMock.mockResolvedValueOnce({
      data: undefined,
      error: undefined,
      response: { status: 401, ok: false },
    });
    const user = userEvent.setup();
    render(<Screen />);

    await user.type(screen.getByLabelText("Email address"), "unknown.person@example.com");
    await user.type(screen.getByLabelText("Password"), crypto.randomUUID());
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Wrong email or password.");
    expect(navigateMock).not.toHaveBeenCalled();
    expect(setSessionTokenMock).not.toHaveBeenCalled();
  });
});
