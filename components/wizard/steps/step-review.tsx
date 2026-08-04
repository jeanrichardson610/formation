"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/field-error";
import type { FormationValues } from "@/lib/schema";

const ROLE_LABELS: Record<string, string> = {
  engineering: "Engineering",
  design: "Design",
  product: "Product",
  founder: "Founder",
  other: "Other",
};

const PLAN_LABELS: Record<string, string> = {
  free: "Free",
  pro: "Pro",
  team: "Team",
};

function Row({
  label,
  value,
  onEdit,
}: {
  label: string;
  value: string;
  onEdit: () => void;
}) {
  return (
    <div className="flex items-center justify-between border-b border-line py-3 last:border-0">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">
          {label}
        </p>
        <p className="text-[14px] text-ink">{value || "—"}</p>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="text-[13px] font-medium text-signal hover:underline"
      >
        Edit
      </button>
    </div>
  );
}

export function StepReview({ onJump }: { onJump: (index: number) => void }) {
  const { control, setValue, formState: { errors } } = useFormContext<FormationValues>();
  const values = useWatch({ control });
  const confirmTerms = useWatch({ control, name: "confirmTerms" });

  return (
    <div className="space-y-6">
      <div className="rounded-[var(--radius-field)] border border-line-strong bg-paper-raised px-4">
        <Row label="Name" value={values.fullName ?? ""} onEdit={() => onJump(0)} />
        <Row label="Email" value={values.email ?? ""} onEdit={() => onJump(0)} />
        <Row
          label="Workspace"
          value={values.workspaceName ?? ""}
          onEdit={() => onJump(1)}
        />
        <Row
          label="Role"
          value={values.role ? ROLE_LABELS[values.role] : ""}
          onEdit={() => onJump(1)}
        />
        <Row
          label="Team size"
          value={values.teamSize ?? ""}
          onEdit={() => onJump(1)}
        />
        <Row
          label="Starting with"
          value={(values.features ?? []).join(", ")}
          onEdit={() => onJump(2)}
        />
        <Row
          label="Plan"
          value={
            values.plan
              ? `${PLAN_LABELS[values.plan]} · ${values.billingCycle}`
              : ""
          }
          onEdit={() => onJump(3)}
        />
      </div>

      <div>
        <Checkbox
          checked={!!confirmTerms}
          onChange={(v) =>
            setValue("confirmTerms", v as true, { shouldValidate: true })
          }
          label="I agree to the Terms of Service and Privacy Policy"
          description="Formation will send your account confirmation to the email above."
        />
        <FieldError message={errors.confirmTerms?.message} />
      </div>
    </div>
  );
}
