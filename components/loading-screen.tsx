"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

const STORAGE_KEY = "formation:last-loader-date";
const WORDMARK = "FORMATION";

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

/**
 * Wraps the app. On the first visit of the calendar day it plays a GSAP
 * intro where the wordmark marches in letter by letter, left to right,
 * then the whole overlay fades to reveal the app underneath.
 * Subsequent visits the same day skip straight to the app.
 * Clearing localStorage (or waiting for a new day) brings it back.
 */
export function LoadingScreen({ children }: { children: React.ReactNode }) {
  // "pending" avoids a flash of either state before we've checked storage
  const [phase, setPhase] = useState<"pending" | "playing" | "done">("pending");
  const overlayRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useLayoutEffect(() => {
    let seenToday = false;
    try {
      seenToday = window.localStorage.getItem(STORAGE_KEY) === todayKey();
    } catch {
      seenToday = false;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable client-side, post-mount
    setPhase(seenToday ? "done" : "playing");
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;

    const letters = letterRefs.current.filter(Boolean) as HTMLSpanElement[];
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          try {
            window.localStorage.setItem(STORAGE_KEY, todayKey());
          } catch {
            /* storage unavailable — animation still plays each visit */
          }
          setPhase("done");
        },
      });

      gsap.set(letters, { x: -48, opacity: 0 });
      gsap.set(overlayRef.current, { opacity: 1 });

      tl.to(letters, {
        x: 0,
        opacity: 1,
        duration: 0.55,
        stagger: 0.055,
      })
        .to(
          ".loader-rule",
          { scaleX: 1, duration: 0.4, ease: "power2.inOut" },
          "-=0.25"
        )
        .to({}, { duration: 0.35 }) // hold on the assembled wordmark
        .to(overlayRef.current, {
          opacity: 0,
          duration: 0.5,
          ease: "power2.inOut",
        });
    });

    return () => ctx.revert();
  }, [phase]);

  return (
    <>
      {phase !== "done" && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-paper opacity-0"
          aria-hidden={phase !== "playing"}
        >
          <div className="flex" aria-label="Formation">
            {WORDMARK.split("").map((letter, i) => (
              <span
                key={i}
                ref={(el) => {
                  letterRefs.current[i] = el;
                }}
                className="font-display text-4xl font-semibold tracking-tight text-ink sm:text-6xl"
              >
                {letter}
              </span>
            ))}
          </div>
          <div className="loader-rule mt-5 h-px w-40 origin-left scale-x-0 bg-signal sm:w-56" />
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.3em] text-ink-soft">
            Falling into place
          </p>
        </div>
      )}
      <div style={{ visibility: phase === "pending" ? "hidden" : "visible" }}>
        {children}
      </div>
    </>
  );
}