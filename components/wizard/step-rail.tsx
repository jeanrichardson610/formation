"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type StepMeta = { label: string; hint: string };

export function StepRail({
  steps,
  current,
  furthestReached,
  onJump,
}: {
  steps: StepMeta[];
  current: number;
  furthestReached: number;
  onJump: (index: number) => void;
}) {
  return (
    <nav aria-label="Progress" className="w-full">
      {/* desktop: vertical schematic rail */}
      <ol className="hidden flex-col gap-0 lg:flex">
        {steps.map((step, i) => {
          const complete = i < current;
          const active = i === current;
          const reachable = i <= furthestReached;
          const status = complete
            ? "completed"
            : active
              ? "current step"
              : reachable
                ? "not yet visited"
                : "not yet available";
          return (
            <li key={step.label} className="flex gap-4">
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => onJump(i)}
                  aria-current={active ? "step" : undefined}
                  aria-label={`${step.label}: ${status}`}
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-mono text-[13px] transition-colors duration-200 disabled:cursor-not-allowed",
                    complete && "border-signal bg-signal text-white",
                    active && "border-signal text-signal",
                    !complete && !active && "border-line-strong text-ink-soft"
                  )}
                >
                  {complete ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                </button>
                {i < steps.length - 1 && (
                  <div className="relative my-1 h-12 w-px bg-line">
                    <motion.div
                      className="absolute inset-x-0 top-0 w-px bg-signal"
                      initial={false}
                      animate={{ height: complete ? "100%" : "0%" }}
                      transition={{ duration: 0.35, ease: "easeInOut" }}
                    />
                  </div>
                )}
              </div>
              <div className={cn("pb-10 pt-1", i === steps.length - 1 && "pb-0")}>
                <p
                  className={cn(
                    "text-[14px] font-medium",
                    active || complete ? "text-ink" : "text-ink-soft"
                  )}
                >
                  {step.label}
                </p>
                <p className="text-[12px] text-ink-soft">{step.hint}</p>
              </div>
            </li>
          );
        })}
      </ol>

      {/* mobile: horizontal bar. Purely decorative — the text line below
          already conveys the same progress to screen readers, so the bar
          itself is hidden from assistive tech to avoid redundant noise. */}
      <div className="flex items-center gap-2 lg:hidden" aria-hidden="true">
        {steps.map((step, i) => (
          <div key={step.label} className="flex flex-1 flex-col gap-1.5">
            <div className="h-1 overflow-hidden rounded-full bg-line">
              <motion.div
                className="h-full bg-signal"
                initial={false}
                animate={{ width: i <= current ? "100%" : "0%" }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-ink-soft lg:hidden">
        Step {current + 1} / {steps.length} — {steps[current].label}
      </p>
    </nav>
  );
}