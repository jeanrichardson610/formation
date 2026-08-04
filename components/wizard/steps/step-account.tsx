"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/ui/field-error";
import type { FormationValues } from "@/lib/schema";
import { cn } from "@/lib/utils";

function scorePassword(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

const LABELS = ["Weak", "Fair", "Good", "Strong"];

export function StepAccount() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<FormationValues>();

  const password = useWatch({ control, name: "password" }) || "";
  const score = scorePassword(password);

  return (
    <div className="space-y-5">
      <div>
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          placeholder="Ada Lovelace"
          invalid={!!errors.fullName}
          aria-invalid={!!errors.fullName}
          aria-describedby={errors.fullName ? "fullName-error" : undefined}
          {...register("fullName")}
        />
        <FieldError id="fullName-error" message={errors.fullName?.message} />
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="ada@formation.co"
          invalid={!!errors.email}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
        />
        <FieldError id="email-error" message={errors.email?.message} />
      </div>

      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          placeholder="At least 8 characters"
          invalid={!!errors.password}
          aria-invalid={!!errors.password}
          aria-describedby={["password-strength", errors.password ? "password-error" : null]
            .filter(Boolean)
            .join(" ")}
          {...register("password")}
        />
        {password.length > 0 && (
          <div className="mt-2" id="password-strength">
            <div className="flex gap-1" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  className={cn(
                    "h-1 flex-1 rounded-full",
                    i < score ? "bg-signal" : "bg-line"
                  )}
                  initial={false}
                  animate={{ opacity: i < score ? 1 : 0.5 }}
                  transition={{ duration: 0.2 }}
                />
              ))}
            </div>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-ink-soft">
              Password strength: {LABELS[Math.max(score - 1, 0)]}
            </p>
          </div>
        )}
        <FieldError id="password-error" message={errors.password?.message} />
      </div>

      <div>
        <Label htmlFor="confirmPassword">Confirm password</Label>
        <Input
          id="confirmPassword"
          type="password"
          placeholder="Type it again"
          invalid={!!errors.confirmPassword}
          aria-invalid={!!errors.confirmPassword}
          aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
          {...register("confirmPassword")}
        />
        <FieldError id="confirmPassword-error" message={errors.confirmPassword?.message} />
      </div>
    </div>
  );
}