import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Wizard } from "@/components/wizard/wizard";

const STORAGE_KEY = "formation:draft";

function seedDraft(overrides: Partial<Record<string, unknown>> = {}) {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      version: 1,
      step: 1,
      furthestReached: 1,
      values: { fullName: "Ada Lovelace", workspaceName: "Northwind" },
      savedAt: new Date().toISOString(),
      ...overrides,
    })
  );
}

describe("Wizard draft persistence", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows no resume banner on a first-time visit with no saved draft", () => {
    render(<Wizard />);

    expect(
      screen.queryByText(/picked up a saved draft/i)
    ).not.toBeInTheDocument();
  });

  it("shows a resume banner when a draft exists, and does not silently auto-fill the form", () => {
    seedDraft();
    render(<Wizard />);

    expect(
      screen.getByText(/picked up a saved draft from step 2/i)
    ).toBeInTheDocument();

    // Still on step 1 (Account) — the draft is offered, not auto-applied.
    expect(
      screen.getByRole("heading", { name: "Account" })
    ).toBeInTheDocument();
  });

  it("resuming applies the saved values and jumps to the saved step", async () => {
    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });

    seedDraft();
    render(<Wizard />);

    await user.click(screen.getByRole("button", { name: /resume/i }));

    expect(
  await screen.findByLabelText(/workspace name/i)
).toHaveValue("Northwind");

    expect(
      screen.queryByText(/picked up a saved draft/i)
    ).not.toBeInTheDocument();
  });

  it("discarding clears the stored draft and dismisses the banner without changing the form", async () => {
    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });

    seedDraft();
    render(<Wizard />);

    await user.click(screen.getByRole("button", { name: /discard/i }));

    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();

    expect(
      screen.queryByText(/picked up a saved draft/i)
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Account" })
    ).toBeInTheDocument();
  });

  it("never restores password fields from a draft, even if one were somehow present in storage", async () => {
    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });

    seedDraft({
      values: {
        fullName: "Ada",
        password: "leaked-if-this-worked",
        confirmPassword: "also-leaked",
      },
    });

    render(<Wizard />);

    await user.click(screen.getByRole("button", { name: /resume/i }));

    expect(
      screen.getByLabelText(/^password$/i)
    ).toHaveValue("");

    expect(
      screen.getByLabelText(/^confirm password$/i)
    ).toHaveValue("");
  });

  it("start over clears any saved draft along with the form", async () => {
    const user = userEvent.setup({
      advanceTimers: vi.advanceTimersByTime,
    });

    const confirmSpy = vi
      .spyOn(window, "confirm")
      .mockReturnValue(true);

    render(<Wizard />);

    await user.type(
      screen.getByLabelText(/full name/i),
      "Grace Hopper"
    );

    await vi.advanceTimersByTimeAsync(500);

    expect(
      window.localStorage.getItem(STORAGE_KEY)
    ).not.toBeNull();

    await user.click(
      screen.getByRole("button", { name: /start over/i })
    );

    expect(confirmSpy).toHaveBeenCalled();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();

    expect(
      screen.getByLabelText(/full name/i)
    ).toHaveValue("");

    confirmSpy.mockRestore();
  });

  it("does not prompt for confirmation when starting over at the initial state", async () => {
  const user = userEvent.setup({
    advanceTimers: vi.advanceTimersByTime,
  });

  const confirmSpy = vi
    .spyOn(window, "confirm")
    .mockReturnValue(true);

  window.localStorage.removeItem(STORAGE_KEY);

  render(<Wizard />);

  await vi.runOnlyPendingTimersAsync();

  await user.click(
    screen.getByRole("button", { name: /start over/i })
  );

  expect(confirmSpy).not.toHaveBeenCalled();

  confirmSpy.mockRestore();
});
});