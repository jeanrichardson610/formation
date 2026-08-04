import { LoadingScreen } from "@/components/loading-screen";
import { ThemeToggle } from "@/components/theme-toggle";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { Wizard } from "@/components/wizard/wizard";

export default function Home() {
  return (
    <LoadingScreen>
      <div className="relative min-h-screen">
        <div className="grid-backdrop pointer-events-none fixed inset-0 -z-10" />

        <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-8">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-lg font-semibold tracking-tight text-ink">
              Formation
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">
              / onboarding
            </span>
          </div>
          <ThemeToggle />
        </header>

        <main className="mx-auto max-w-5xl px-6 pb-24">
          <div className="mb-10 max-w-xl">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Let&apos;s get your workspace set up.
            </h1>
            <p className="mt-2 text-[15px] text-ink-soft">
              Five short steps. Nothing here is sent anywhere — it&apos;s a
              front-end demo of a checkout-grade onboarding flow.
            </p>
          </div>
          <ErrorBoundary>
            <Wizard />
          </ErrorBoundary>
        </main>
      </div>
    </LoadingScreen>
  );
}