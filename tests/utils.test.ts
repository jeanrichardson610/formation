import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

describe("cn", () => {
  it("joins plain string classes", () => {
    expect(cn("a", "b", "c")).toBe("a b c");
  });

  it("drops falsy values", () => {
    expect(cn("a", false && "b", undefined, null, "c")).toBe("a c");
  });

  it("resolves conflicting Tailwind utilities to the last one wins", () => {
    // tailwind-merge's whole job: same property, later class should win
    // rather than both being emitted (which would leave the outcome up to
    // CSS source order — exactly the bug tailwind-merge exists to prevent).
    expect(cn("px-2", "px-4")).toBe("px-4");
    expect(cn("text-ink", "text-signal")).toBe("text-signal");
  });

  it("keeps non-conflicting classes from both arguments", () => {
    expect(cn("flex items-center", "gap-2")).toBe("flex items-center gap-2");
  });

  it("lets a later conditional override an earlier base class", () => {
    const invalid = true;
    expect(cn("border-line-strong", invalid && "border-danger")).toBe(
      "border-danger"
    );
  });
});
