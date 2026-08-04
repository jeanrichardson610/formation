"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Checkbox({
  checked,
  onChange,
  label,
  description,
  className,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex w-full items-start gap-3 rounded-[var(--radius-field)] border border-line-strong bg-paper-raised p-3.5 text-left transition-colors duration-150 hover:border-signal/60",
        checked && "border-signal bg-signal-soft",
        className
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border transition-colors duration-150",
          checked ? "border-signal bg-signal" : "border-line-strong bg-transparent"
        )}
      >
        <motion.span
          initial={false}
          animate={{ scale: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
          transition={{ duration: 0.15 }}
        >
          <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
        </motion.span>
      </span>
      <span>
        <span className="block text-[14px] font-medium text-ink">{label}</span>
        {description ? (
          <span className="block text-[13px] text-ink-soft">{description}</span>
        ) : null}
      </span>
    </button>
  );
}
