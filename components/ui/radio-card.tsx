"use client";

import { forwardRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const RadioCard = forwardRef<
  HTMLButtonElement,
  {
    selected: boolean;
    onSelect: () => void;
    eyebrow: string;
    title: string;
    price: string;
    features: string[];
    /** Roving tabindex: only one card in a radiogroup should be in the tab
     * order at a time (per WAI-ARIA APG), arrow keys move focus between the
     * rest. The parent radiogroup owns this decision, so it's passed in. */
    tabIndex?: number;
    onKeyDown?: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
  }
>(function RadioCard(
  { selected, onSelect, eyebrow, title, price, features, tabIndex, onKeyDown },
  ref
) {
  return (
    <button
      ref={ref}
      type="button"
      role="radio"
      aria-checked={selected}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
      onClick={onSelect}
      className={cn(
        "relative w-full rounded-[var(--radius-field)] border p-4 text-left transition-colors duration-150",
        selected
          ? "border-signal bg-signal-soft"
          : "border-line-strong bg-paper-raised hover:border-signal/50"
      )}
    >
      {selected && (
        <motion.span
          layoutId="plan-highlight"
          className="pointer-events-none absolute inset-0 rounded-[var(--radius-field)] ring-2 ring-signal"
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      )}
      <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">
        {eyebrow}
      </p>
      <div className="mt-1 flex items-baseline justify-between">
        <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
        <span className="font-mono text-sm text-ink-soft">{price}</span>
      </div>
      <ul className="mt-3 space-y-1.5">
        {features.map((f) => (
          <li key={f} className="text-[13px] text-ink-soft">
            · {f}
          </li>
        ))}
      </ul>
    </button>
  );
});