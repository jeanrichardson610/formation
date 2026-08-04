import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearDraft, loadDraft, saveDraft } from "@/lib/wizard-storage";

const STORAGE_KEY = "formation:draft";

describe("wizard-storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns null when nothing has been saved", () => {
    expect(loadDraft()).toBeNull();
  });

  it("round-trips a draft after the debounce window elapses", () => {
    saveDraft({ step: 2, furthestReached: 3, values: { fullName: "Ada" } });

    // Nothing written yet — save is debounced.
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();

    vi.advanceTimersByTime(400);

    const draft = loadDraft();
    expect(draft).not.toBeNull();
    expect(draft?.step).toBe(2);
    expect(draft?.furthestReached).toBe(3);
    expect(draft?.values).toEqual({ fullName: "Ada" });
  });

  it("coalesces rapid successive saves into a single write", () => {
    const setItemSpy = vi.spyOn(Storage.prototype, "setItem");

    saveDraft({ step: 0, furthestReached: 0, values: { fullName: "A" } });
    vi.advanceTimersByTime(100);
    saveDraft({ step: 0, furthestReached: 0, values: { fullName: "Ad" } });
    vi.advanceTimersByTime(100);
    saveDraft({ step: 0, furthestReached: 0, values: { fullName: "Ada" } });
    vi.advanceTimersByTime(400);

    expect(setItemSpy).toHaveBeenCalledTimes(1);
    expect(loadDraft()?.values).toEqual({ fullName: "Ada" });

    setItemSpy.mockRestore();
  });

  it("discards a draft whose version does not match the current schema version", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 999,
        step: 1,
        furthestReached: 1,
        values: {},
        savedAt: new Date().toISOString(),
      })
    );

    expect(loadDraft()).toBeNull();
  });

  it("discards corrupted JSON instead of throwing", () => {
    window.localStorage.setItem(STORAGE_KEY, "{not valid json");
    expect(() => loadDraft()).not.toThrow();
    expect(loadDraft()).toBeNull();
  });

  it("discards a value that doesn't match the expected shape", () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ hello: "world" }));
    expect(loadDraft()).toBeNull();
  });

  it("clearDraft removes any saved draft and cancels a pending save", () => {
    saveDraft({ step: 1, furthestReached: 1, values: {} });
    clearDraft();
    vi.advanceTimersByTime(400);

    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("calls onError instead of throwing when localStorage.setItem fails", () => {
    const setItemSpy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new DOMException("QuotaExceededError");
      });

    const onError = vi.fn();
    saveDraft({ step: 0, furthestReached: 0, values: {} }, onError);
    vi.advanceTimersByTime(400);

    expect(onError).toHaveBeenCalledTimes(1);

    setItemSpy.mockRestore();
  });

  it("stores exactly the values object it's given — the type signature is what prevents password fields at compile time, not runtime filtering", () => {
    // wizard-storage.ts intentionally does NOT strip password fields at
    // runtime — the WizardDraft["values"] type statically excludes them,
    // so `saveDraft({ values: { password: "x" } })` fails to compile.
    // Responsibility for never constructing that object lives in the
    // caller (components/wizard/wizard.tsx), not here. This test just
    // confirms the module is a faithful pass-through of whatever valid
    // shape it's given.
    saveDraft({ step: 0, furthestReached: 0, values: { fullName: "Ada" } });
    vi.advanceTimersByTime(400);
    expect(loadDraft()?.values).toEqual({ fullName: "Ada" });
  });
});