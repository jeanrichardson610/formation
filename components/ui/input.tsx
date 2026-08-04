import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, invalid, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "h-11 w-full rounded-[var(--radius-field)] border bg-paper-raised px-3.5 text-[15px] text-ink placeholder:text-ink-soft/60 transition-colors duration-150 outline-none",
          invalid
            ? "border-danger focus:border-danger"
            : "border-line-strong focus:border-signal",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
