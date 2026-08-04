"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, PartyPopper, RotateCcw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StepRail, type StepMeta } from "@/components/wizard/step-rail";
import { StepAccount } from "@/components/wizard/steps/step-account";
import { StepProfile } from "@/components/wizard/steps/step-profile";
import { StepPreferences } from "@/components/wizard/steps/step-preferences";
import { StepPlan } from "@/components/wizard/steps/step-plan";
import { StepReview } from "@/components/wizard/steps/step-review";
import {
  defaultValues,
  formationSchema,
  stepFieldMap,
  type FormationValues,
} from "@/lib/schema";
import { clearDraft, loadDraft, saveDraft, type WizardDraft } from "@/lib/wizard-storage";
import { flushSync } from "react-dom";

const STEP_META: StepMeta[] = [
  { label: "Account", hint: "Who's signing up" },
  { label: "Profile", hint: "Your workspace" },
  { label: "Preferences", hint: "Notifications & tools" },
  { label: "Plan", hint: "Pick what fits" },
  { label: "Review", hint: "Confirm & finish" },
];

export function Wizard() {
  const [step, setStep] = useState(0);
  const [furthestReached, setFurthestReached] = useState(0);
  const [direction, setDirection] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [draftBanner, setDraftBanner] = useState<WizardDraft | null>(null);
  const [persistFailed, setPersistFailed] = useState(false);

  const methods = useForm<FormationValues>({
    resolver: zodResolver(formationSchema),
    defaultValues,
    mode: "onChange",
  });

  const { trigger, handleSubmit, reset: resetForm, control } = methods;

  const isLastStep = step === STEP_META.length - 1;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasMountedRef = useRef(false);

  // Check for a saved draft once, on mount. A banner (not a silent
  // auto-restore) so a returning visitor sees explicitly what's happening
  // rather than the form quietly filling itself in around them.
  useEffect(() => {
    const draft = loadDraft();
    if (draft && (draft.step > 0 || Object.keys(draft.values).length > 0)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- draft is read from localStorage post-mount
      setDraftBanner(draft);
    }
  }, []);

  // Debounced persistence of everything except password fields (see
  // lib/wizard-storage.ts for why those are excluded). Skipped while a
  // draft banner is pending so an unrelated in-progress save can't
  // overwrite the exact draft the person hasn't decided on yet.
  const watchedValues = useWatch({ control });
  useEffect(() => {
    if (submitted || draftBanner) return;
    const { password: _password, confirmPassword: _confirmPassword, ...persistable } = watchedValues;
    saveDraft(
      { step, furthestReached, values: persistable },
      () => setPersistFailed(true)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(watchedValues), step, furthestReached, submitted, draftBanner]);

  // Move focus to the step heading on every step change so screen reader
  // users get an announcement of where they landed — skipped on first
  // mount so it doesn't steal focus from normal page load.
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const goToStep = (index: number) => {
    if (index === step) return;
    setDirection(index > step ? 1 : -1);
    setStep(index);
    setFurthestReached((f) => Math.max(f, index));
  };

  const next = async () => {
    const fields = stepFieldMap[step as keyof typeof stepFieldMap];
    const valid = await trigger(fields as unknown as (keyof FormationValues)[]);
    if (!valid) return;
    if (isLastStep) {
      handleSubmit(() => {
        clearDraft();
        setSubmitted(true);
      })();
      return;
    }
    goToStep(step + 1);
  };

  const back = () => {
    if (step === 0) return;
    goToStep(step - 1);
  };

  const startOver = () => {
    clearDraft();
    resetForm(defaultValues);
    setDirection(-1);
    setStep(0);
    setFurthestReached(0);
    setSubmitted(false);
    setDraftBanner(null);
  };

  const requestStartOver = () => {
  const values = methods.getValues();

  const hasProgress =
    furthestReached > 0 ||
    step > 0 ||
    JSON.stringify(values) !== JSON.stringify(defaultValues);

  if (hasProgress) {
    const confirmed = window.confirm(
      "Start over? This will clear everything you've entered."
    );
    if (!confirmed) return;
  }

  startOver();
};

 const resumeDraft = () => {
  if (!draftBanner) return;

  const draft = draftBanner;

  resetForm(
    {
      ...defaultValues,
      ...draft.values,
      password: "",
      confirmPassword: "",
    },
    {
      keepDirty: false,
      keepTouched: false,
    }
  );

  flushSync(() => {
    setDirection(1);
    setStep(draft.step);
    setFurthestReached(draft.furthestReached);
    setDraftBanner(null);
  });
};

  const discardDraft = () => {
    clearDraft();
    setDraftBanner(null);
  };

  const renderCurrentStep = () => {
  switch (step) {
    case 0:
      return <StepAccount />;
    case 1:
      return <StepProfile />;
    case 2:
      return <StepPreferences />;
    case 3:
      return <StepPlan />;
    case 4:
      return <StepReview onJump={goToStep} />;
    default:
      return null;
  }
};

  if (submitted) {
    return <SuccessScreen name={methods.getValues("workspaceName")} onReset={startOver} />;
  }

  return (
    <FormProvider {...methods}>
      {/* Announces step changes to screen readers independent of the
          animated panel below, since AnimatePresence removing/adding DOM
          nodes isn't reliably announced on its own. */}
      <div aria-live="polite" className="sr-only">
        Step {step + 1} of {STEP_META.length}: {STEP_META[step].label}
      </div>

      {draftBanner && (
        <div className="mb-4 flex flex-col gap-3 rounded-[var(--radius-field)] border border-signal/40 bg-signal-soft px-4 py-3 text-[13px] text-ink sm:flex-row sm:items-center sm:justify-between">
          <p>
            Picked up a saved draft from step {draftBanner.step + 1} — passwords
            aren&apos;t saved, so you&apos;ll need to re-enter those.
          </p>
          <div className="flex shrink-0 gap-2">
            <Button type="button" variant="signal" size="sm" onClick={resumeDraft}>
              Resume
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={discardDraft}>
              Discard
            </Button>
          </div>
        </div>
      )}

      {persistFailed && (
        <div className="mb-4 flex items-center gap-2 rounded-[var(--radius-field)] border border-amber/40 bg-amber/10 px-4 py-2.5 text-[13px] text-ink">
          <TriangleAlert className="h-4 w-4 shrink-0 text-amber" />
          Your progress isn&apos;t being saved this session (browser storage is
          unavailable) — it&apos;ll be lost on refresh.
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
        <StepRail
          steps={STEP_META}
          current={step}
          furthestReached={furthestReached}
          onJump={goToStep}
        />

        <div className="min-w-0">
          <div className="relative overflow-hidden rounded-[calc(var(--radius-field)*2)] border border-line-strong bg-paper-raised p-6 sm:p-8">
            <AnimatePresence custom={direction} initial={false}>
              <motion.div
                key={step}
                custom={direction}
                initial={{ opacity: 0, x: direction * 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -24 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
              >
                <div className="mb-1 flex items-center justify-between">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-signal">
                    {String(step + 1).padStart(2, "0")} / {String(STEP_META.length).padStart(2, "0")}
                  </p>
                  <button
                    type="button"
                    onClick={requestStartOver}
                    className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-ink-soft transition-colors duration-150 hover:text-ink"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Start over
                  </button>
                </div>
                <h2
                  ref={headingRef}
                  tabIndex={-1}
                  className="mb-6 font-display text-2xl font-semibold text-ink outline-none"
                >
                  {STEP_META[step].label}
                </h2>
                {renderCurrentStep()}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <Button
              type="button"
              variant="ghost"
              onClick={back}
              disabled={step === 0}
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <Button type="button" variant="signal" onClick={next}>
              {isLastStep ? "Create account" : "Continue"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </FormProvider>
  );
}

function SuccessScreen({
  name,
  onReset,
}: {
  name?: string;
  onReset: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center rounded-[calc(var(--radius-field)*2)] border border-line-strong bg-paper-raised px-8 py-20 text-center"
    >
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
        className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-signal-soft text-signal"
      >
        <PartyPopper className="h-6 w-6" />
      </motion.div>
      <motion.h2
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="font-display text-2xl font-semibold text-ink"
      >
        {name ? `${name} is set up.` : "You're all set."}
      </motion.h2>
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28 }}
        className="mt-2 max-w-sm text-[14px] text-ink-soft"
      >
        Every step just fell into formation. This is a front-end demo, so
        nothing was actually sent anywhere — but that&apos;s exactly what it
        would feel like.
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.36 }}
        className="mt-7"
      >
        <Button type="button" variant="outline" onClick={onReset}>
          <RotateCcw className="h-4 w-4" />
          Start over
        </Button>
      </motion.div>
    </motion.div>
  );
}