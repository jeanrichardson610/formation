"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle } from "lucide-react";

export function FieldError({
  message,
  id,
}: {
  message?: string;
  /** Pass the field's `<id>-error` here and set the input's
   * `aria-describedby` to the same value, so assistive tech announces the
   * error text alongside the field rather than leaving it undiscoverable. */
  id?: string;
}) {
  return (
    <AnimatePresence mode="wait">
      {message ? (
        <motion.p
          key={message}
          id={id}
          role="alert"
          initial={{ opacity: 0, y: -4, height: 0 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={{ opacity: 0, y: -4, height: 0 }}
          transition={{ duration: 0.15 }}
          className="mt-1.5 flex items-center gap-1.5 text-[13px] text-danger overflow-hidden"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {message}
        </motion.p>
      ) : null}
    </AnimatePresence>
  );
}
