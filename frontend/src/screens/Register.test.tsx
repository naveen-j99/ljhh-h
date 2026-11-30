import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Screen from "./Register";

const navigateMock = vi.fn();
vi.mock("@/lib/navigate", () => ({
  useNavigate: () => navigateMock,
}));

const postMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: { POST: (...args: unknown[]) => postMock(...args) },
}));

// Meets the screen's stated minimum requirements (8+ chars, a letter and a number)
// without ever typing a fixed literal.
function validPassword(): string {
  return `Aa${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`;
}

describe("Register screen", () => {
  beforeEach(() => {
    navigateMock.mockClear();
    postMock.mockReset();
  });

  it("[AC-001] creates the account and takes me to my empty notes area", async () => {
    postMock.mockResolvedValueOnce({
      data: { message: "Check your email to confirm your account." },
      error: undefined,
      response: { status: 201, ok: true },
    });
    const user = userEvent.setup();
    render(<Screen />);

    await user.type(screen.getByLabelText("Email address"), "new.user@example.com");
    await user.type(screen.getByLabelText("Password"), validPassword());
    await user.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("notes"));
    expect(postMock).toHaveBeenCalledTimes(1);
    const [path, init] = postMock.mock.calls[0] as [string, { body: { email: string } }];
    expect(path).toBe("/auth/register");
    expect(init.body.email).toBe("new.user@example.com");
  });

  it("[AC-002] tells me the email is already registered, and nothing more", async () => {
    postMock.mockResolvedValueOnce({
      data: undefined,
      error: undefined,
      response: { status: 409, ok: false },
    });
    const user = userEvent.setup();
    render(<Screen />);

    await user.type(screen.getByLabelText("Email address"), "already.has.an.account@example.com");
    await user.type(screen.getByLabelText("Password"), validPassword());
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("This email is already registered.");
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("[AC-003] shows the email field needs correcting on an invalid format", async () => {
    const user = userEvent.setup();
    render(<Screen />);

    await user.type(screen.getByLabelText("Email address"), "not-an-email");
    await user.type(screen.getByLabelText("Password"), validPassword());
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText("Enter a valid email address, like name@example.com."),
    ).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it("[AC-003] shows the password field needs correcting when it misses the minimum requirements", async () => {
    const user = userEvent.setup();
    render(<Screen />);

    await user.type(screen.getByLabelText("Email address"), "new.user@example.com");
    await user.type(screen.getByLabelText("Password"), "short1");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByText(
        "Password must be at least 8 characters long and include a letter and a number.",
      ),
    ).toBeInTheDocument();
    expect(postMock).not.toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
  });
});
