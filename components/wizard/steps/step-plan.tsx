"use client";

import { useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { RadioCard } from "@/components/ui/radio-card";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/ui/field-error";
import type { FormationValues } from "@/lib/schema";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    value: "free",
    eyebrow: "Get started",
    title: "Free",
    monthly: "$0",
    annual: "$0",
    features: ["1 flow", "100 responses / mo", "Community support"],
  },
  {
    value: "pro",
    eyebrow: "Most teams",
    title: "Pro",
    monthly: "$24/mo",
    annual: "$19/mo",
    features: ["Unlimited flows", "10k responses / mo", "Priority support", "Custom branding"],
  },
  {
    value: "team",
    eyebrow: "Scale up",
    title: "Team",
    monthly: "$64/mo",
    annual: "$52/mo",
    features: ["Everything in Pro", "SSO & audit log", "Dedicated support"],
  },
] as const;

const ARROW_KEYS = new Set(["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"]);

export function StepPlan() {
  const { control, setValue, formState: { errors } } = useFormContext<FormationValues>();
  const plan = useWatch({ control, name: "plan" });
  const billingCycle = useWatch({ control, name: "billingCycle" }) || "monthly";
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectedIndex = PLANS.findIndex((p) => p.value === plan);
  const errorId = errors.plan ? "plan-error" : undefined;

  // WAI-ARIA APG radiogroup pattern: only one item is in the tab order at a
  // time (the selected one, or the first item if nothing's selected yet);
  // arrow keys move both focus and selection between the rest.
  function handleKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!ARROW_KEYS.has(e.key)) return;
    e.preventDefault();
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    const nextIndex = (index + dir + PLANS.length) % PLANS.length;
    const next = PLANS[nextIndex];
    setValue("plan", next.value, { shouldValidate: true });
    cardRefs.current[nextIndex]?.focus();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Label className="mb-0" id="billing-cycle-label">
          Billing cycle
        </Label>
        <div
          role="radiogroup"
          aria-labelledby="billing-cycle-label"
          className="flex rounded-full border border-line-strong bg-paper-raised p-1"
        >
          {(["monthly", "annual"] as const).map((cycle) => (
            <button
              key={cycle}
              type="button"
              role="radio"
              aria-checked={billingCycle === cycle}
              onClick={() => setValue("billingCycle", cycle)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-[13px] font-medium capitalize transition-colors duration-150",
                billingCycle === cycle
                  ? "bg-ink text-paper dark:bg-paper dark:text-ink"
                  : "text-ink-soft"
              )}
            >
              {cycle === "annual" ? "Annual — 2 mo free" : "Monthly"}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label id="plan-label" className="sr-only">
          Plan
        </Label>
        <div
          role="radiogroup"
          aria-labelledby="plan-label"
          aria-describedby={errorId}
          className="grid gap-3 sm:grid-cols-3"
        >
          {PLANS.map((p, i) => {
            const isSelected = plan === p.value;
            // Roving tabindex: selected card is tabbable; if nothing's
            // selected yet, the first card is, so Tab always lands
            // somewhere inside the group.
            const isTabbable = selectedIndex === -1 ? i === 0 : isSelected;
            return (
              <RadioCard
                key={p.value}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                selected={isSelected}
                onSelect={() => setValue("plan", p.value, { shouldValidate: true })}
                onKeyDown={(e) => handleKeyDown(e, i)}
                tabIndex={isTabbable ? 0 : -1}
                eyebrow={p.eyebrow}
                title={p.title}
                price={billingCycle === "annual" ? p.annual : p.monthly}
                features={[...p.features]}
              />
            );
          })}
        </div>
      </div>
      <FieldError id={errorId} message={errors.plan?.message} />
    </div>
  );
}