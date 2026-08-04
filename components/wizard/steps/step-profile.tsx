"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/ui/field-error";
import type { FormationValues } from "@/lib/schema";
import { cn } from "@/lib/utils";

const ROLES = [
  { value: "engineering", label: "Engineering" },
  { value: "design", label: "Design" },
  { value: "product", label: "Product" },
  { value: "founder", label: "Founder" },
  { value: "other", label: "Other" },
] as const;

const TEAM_SIZES = [
  { value: "solo", label: "Just me" },
  { value: "2-10", label: "2–10" },
  { value: "11-50", label: "11–50" },
  { value: "50+", label: "50+" },
] as const;

const ACCENTS = ["#3a5bf0", "#e0473e", "#f2a93b", "#1f9d6f", "#a458e8", "#14171c"];

export function StepProfile() {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext<FormationValues>();

  const role = useWatch({ control, name: "role" });
  const teamSize = useWatch({ control, name: "teamSize" });
  const accentColor = useWatch({ control, name: "accentColor" });

  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="workspaceName">Workspace name</Label>
        <Input
          id="workspaceName"
          placeholder="Northwind Studio"
          invalid={!!errors.workspaceName}
          aria-invalid={!!errors.workspaceName}
          aria-describedby={errors.workspaceName ? "workspaceName-error" : undefined}
          {...register("workspaceName")}
        />
        <FieldError id="workspaceName-error" message={errors.workspaceName?.message} />
      </div>

      <div>
        <Label id="role-label">What do you do?</Label>
        <div
          role="radiogroup"
          aria-labelledby="role-label"
          aria-describedby={errors.role ? "role-error" : undefined}
          className="grid grid-cols-2 gap-2 sm:grid-cols-3"
        >
          {ROLES.map((r) => (
            <button
              key={r.value}
              type="button"
              role="radio"
              aria-checked={role === r.value}
              onClick={() =>
                setValue("role", r.value, { shouldValidate: true })
              }
              className={cn(
                "rounded-[var(--radius-field)] border px-3 py-2.5 text-[14px] transition-colors duration-150",
                role === r.value
                  ? "border-signal bg-signal-soft text-signal"
                  : "border-line-strong bg-paper-raised text-ink-soft hover:border-signal/50"
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
        <FieldError id="role-error" message={errors.role?.message} />
      </div>

      <div>
        <Label id="team-size-label">Team size</Label>
        <div
          role="radiogroup"
          aria-labelledby="team-size-label"
          aria-describedby={errors.teamSize ? "teamSize-error" : undefined}
          className="grid grid-cols-4 gap-2"
        >
          {TEAM_SIZES.map((t) => (
            <button
              key={t.value}
              type="button"
              role="radio"
              aria-checked={teamSize === t.value}
              onClick={() =>
                setValue("teamSize", t.value, { shouldValidate: true })
              }
              className={cn(
                "rounded-[var(--radius-field)] border px-2 py-2.5 text-center text-[13px] transition-colors duration-150",
                teamSize === t.value
                  ? "border-signal bg-signal-soft text-signal"
                  : "border-line-strong bg-paper-raised text-ink-soft hover:border-signal/50"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <FieldError id="teamSize-error" message={errors.teamSize?.message} />
      </div>

      <div>
        <Label id="accent-label">Accent color</Label>
        <div role="radiogroup" aria-labelledby="accent-label" className="flex gap-2.5">
          {ACCENTS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={accentColor === c}
              aria-label={c}
              onClick={() => setValue("accentColor", c, { shouldValidate: true })}
              className="relative flex h-9 w-9 items-center justify-center rounded-full ring-offset-2 ring-offset-paper transition-shadow"
              style={{ backgroundColor: c }}
            >
              {accentColor === c && (
                <motion.span
                  layoutId="accent-check"
                  className="absolute inset-0 rounded-full ring-2 ring-ink dark:ring-paper"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
              {accentColor === c && (
                <Check className="h-4 w-4 text-white" strokeWidth={3} />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}