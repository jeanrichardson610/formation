"use client";

import { Component, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  children: ReactNode;
  /** Called when the person clicks "Reload wizard" — use this to reset any
   * app-level state that might have caused or be tangled up in the crash,
   * rather than relying on the boundary alone to recover cleanly. */
  onReset?: () => void;
};

type State = {
  hasError: boolean;
};

/**
 * Top-level crash recovery. React error boundaries must be class components
 * — getDerivedStateFromError / componentDidCatch have no Hook equivalent —
 * so this is deliberately the one class component in an otherwise
 * function-component codebase.
 *
 * Draft form progress lives in localStorage independent of the React tree
 * (see lib/wizard-storage.ts), so a render crash here doesn't take that
 * with it — reloading recovers the last successfully saved step.
 */
export class ErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  override componentDidCatch(error: unknown, info: { componentStack?: string | null }) {
    // A real deployment would forward this to an error-reporting service.
    // Logged rather than swallowed so a crash is never silent.
    console.error("Formation crashed:", error, info.componentStack);
  }

  private handleReset = () => {
    this.props.onReset?.();
    this.setState({ hasError: false });
  };

  override render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        role="alert"
        className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-[calc(var(--radius-field)*2)] border border-line-strong bg-paper-raised px-8 py-16 text-center"
      >
        <p className="font-display text-xl font-semibold text-ink">
          Something went wrong.
        </p>
        <p className="text-[14px] text-ink-soft">
          The wizard hit an unexpected error. Your progress up to the last
          saved step is still in your browser — reloading should recover it.
        </p>
        <Button type="button" variant="outline" onClick={this.handleReset}>
          <RotateCcw className="h-4 w-4" />
          Reload wizard
        </Button>
      </div>
    );
  }
}
