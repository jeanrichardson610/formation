"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/ui/field-error";
import type { FormationValues } from "@/lib/schema";

const FEATURES = [
  { id: "forms", label: "Forms & flows", description: "Multi-step forms with validation baked in." },
  { id: "analytics", label: "Analytics", description: "Drop-off and completion tracking per step." },
  { id: "automations", label: "Automations", description: "Trigger emails and webhooks on completion." },
  { id: "collab", label: "Collaboration", description: "Comment and review flows with your team." },
];

export function StepPreferences() {
  const { control, setValue, formState: { errors } } = useFormContext<FormationValues>();

  const notifyProduct = useWatch({ control, name: "notifyProduct" });
  const notifyBilling = useWatch({ control, name: "notifyBilling" });
  const notifyTips = useWatch({ control, name: "notifyTips" });
  const features = useWatch({ control, name: "features" }) || [];

  const toggleFeature = (id: string) => {
    const next = features.includes(id)
      ? features.filter((f) => f !== id)
      : [...features, id];
    setValue("features", next, { shouldValidate: true });
  };

  return (
    <div className="space-y-7">
      <div>
        <Label>Notifications</Label>
        <div className="divide-y divide-line rounded-[var(--radius-field)] border border-line-strong bg-paper-raised px-4">
          <Switch
            checked={!!notifyProduct}
            onChange={(v) => setValue("notifyProduct", v)}
            label="Product updates"
            description="New features and changes worth knowing about."
          />
          <Switch
            checked={!!notifyBilling}
            onChange={(v) => setValue("notifyBilling", v)}
            label="Billing alerts"
            description="Receipts, renewals, and payment issues."
          />
          <Switch
            checked={!!notifyTips}
            onChange={(v) => setValue("notifyTips", v)}
            label="Tips & best practices"
            description="Occasional emails on getting more from Formation."
          />
        </div>
      </div>

      <div>
        <Label>Start with</Label>
        <div className="grid gap-2 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <Checkbox
              key={f.id}
              checked={features.includes(f.id)}
              onChange={() => toggleFeature(f.id)}
              label={f.label}
              description={f.description}
            />
          ))}
        </div>
        <FieldError message={errors.features?.message as string | undefined} />
      </div>
    </div>
  );
}
