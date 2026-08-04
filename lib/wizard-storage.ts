import type { FormationValues } from "@/lib/schema";

const STORAGE_KEY = "formation:draft";
const STORAGE_VERSION = 1;
const DEBOUNCE_MS = 400;

export type WizardDraft = {
  version: number;
  step: number;
  furthestReached: number;
  /**
   * Deliberately `Partial<FormationValues>` minus password fields — a draft
   * is expected to be incomplete (that's the point), and password /
   * confirmPassword are never written to localStorage at all. Persisting a
   * password in plaintext to browser storage is a real security smell even
   * in a demo with no backend, so the save path strips it before it ever
   * reaches this type.
   */
  values: Partial<Omit<FormationValues, "password" | "confirmPassword">>;
  savedAt: string;
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Loose runtime shape check for whatever comes back out of localStorage.
 * This is intentionally NOT full zod validation — a half-filled draft is
 * supposed to fail the real form schema, that's what makes it a draft. This
 * check only guards against corrupted or foreign JSON (a stale shape from
 * an old version of the app, a value written by something else entirely)
 * so a bad blob degrades to "no draft found" instead of crashing the app.
 */
function isWizardDraft(value: unknown): value is WizardDraft {
  return (
    isPlainObject(value) &&
    typeof value.version === "number" &&
    typeof value.step === "number" &&
    typeof value.furthestReached === "number" &&
    isPlainObject(value.values) &&
    typeof value.savedAt === "string"
  );
}

/**
 * Reads the saved draft, if any. Returns null on: no draft, corrupted JSON,
 * a shape that doesn't match WizardDraft, a version mismatch (no migration
 * path exists yet, so a version bump discards rather than guesses at old
 * data), or localStorage being unavailable (private browsing, disabled
 * storage, etc).
 */
export function loadDraft(): WizardDraft | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isWizardDraft(parsed)) return null;
    if (parsed.version !== STORAGE_VERSION) return null;

    return parsed;
  } catch {
    return null;
  }
}

let pendingTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Debounced save — coalesces rapid changes (e.g. typing) into one write.
 * `onError` fires if the underlying `setItem` throws (quota exceeded,
 * storage disabled), so callers can surface that instead of silently
 * failing to save progress.
 */
export function saveDraft(
  draft: Pick<WizardDraft, "step" | "furthestReached" | "values">,
  onError?: (err: unknown) => void
) {
  if (pendingTimer) clearTimeout(pendingTimer);

  pendingTimer = setTimeout(() => {
    try {
      const full: WizardDraft = {
        ...draft,
        version: STORAGE_VERSION,
        savedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(full));
    } catch (err) {
      onError?.(err);
    }
  }, DEBOUNCE_MS);
}

/** Cancels any pending debounced save and removes the stored draft. */
export function clearDraft() {
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    pendingTimer = null;
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* best-effort — nothing meaningful to recover from here */
  }
}