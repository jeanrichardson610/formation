import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

// jsdom doesn't implement matchMedia. framer-motion's internal
// useReducedMotion() hook calls window.matchMedia("(prefers-reduced-motion)")
// on mount, so any test that renders a motion.* component crashes without
// this — not obvious from the failure message, which just says
// "matchMedia is not a function".
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: vi.fn(),
});

afterEach(() => {
  cleanup();
});
}
