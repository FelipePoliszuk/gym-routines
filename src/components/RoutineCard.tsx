import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon, PrinterIcon, RefreshIcon } from "./icons";
import { useLanguage } from "../hooks/useLanguage";
import {
  describeSetsAndReps,
  routineToText,
  splitDayLabel,
  summarizeRequest,
  type Routine,
  type RoutineRequest,
} from "../lib/routine";

interface RoutineCardProps {
  routine: Routine;
  /** The answers the routine was generated from. */
  request: RoutineRequest;
  /** Takes the user back to the form, with the answers kept. */
  onEdit: () => void;
}

type CopyState = "idle" | "copied" | "failed";

const actionClass =
  "inline-flex h-10 grow items-center justify-center gap-2 rounded-lg bg-surface px-3.5 text-sm font-semibold text-ink shadow-xs ring-1 ring-line-strong transition ring-inset hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline sm:grow-0";

export default function RoutineCard({ routine, request, onEdit }: RoutineCardProps) {
  const { t } = useLanguage();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const resetTimer = useRef<number | undefined>(undefined);
  const [copyState, setCopyState] = useState<CopyState>("idle");

  // Move focus to the new routine, so keyboard and screen reader users start there.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  const copy = async () => {
    let next: CopyState = "copied";
    try {
      await navigator.clipboard.writeText(routineToText(routine));
    } catch {
      next = "failed";
    }
    setCopyState(next);
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopyState("idle"), 3000);
  };

  return (
    <article
      aria-labelledby="routine-title"
      className="grid gap-x-6 rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] print:p-0 print:shadow-none print:ring-0"
    >
      <div>
        <p className="text-sm font-semibold text-muted">{t.routine.eyebrow}</p>
        <h2
          ref={headingRef}
          id="routine-title"
          tabIndex={-1}
          lang={request.language}
          className="mt-1 text-2xl font-bold tracking-tight text-balance text-ink focus:outline-none sm:text-3xl"
        >
          {routine.title}
        </h2>
      </div>

      {/* Below the days on small screens, next to the title on large ones. */}
      <div className="order-last mt-8 flex flex-wrap gap-2 border-t border-line pt-6 lg:order-none lg:mt-0 lg:justify-end lg:self-start lg:border-0 lg:pt-0 print:hidden">
        {/* Wide enough for "Copied", so the title does not reflow on click. */}
        <button type="button" onClick={copy} className={`${actionClass} min-w-26`}>
          {copyState === "copied" ? (
            <CheckIcon className="size-4 text-green-600 dark:text-green-400" />
          ) : (
            <CopyIcon className="size-4 text-muted" />
          )}
          {copyState === "copied" ? t.routine.copied : t.routine.copy}
        </button>
        <button type="button" onClick={() => window.print()} className={actionClass}>
          <PrinterIcon className="size-4 text-muted" />
          {t.routine.print}
        </button>
        <button type="button" onClick={onEdit} className={actionClass}>
          <RefreshIcon className="size-4 text-muted" />
          {t.routine.another}
        </button>
        <p
          role="status"
          className={copyState === "failed" ? "basis-full text-sm text-ink-soft lg:text-right" : "sr-only"}
        >
          {copyState === "copied" && t.routine.copyDone}
          {copyState === "failed" && t.routine.copyFailed}
        </p>
      </div>

      <div className="lg:col-span-full">
        <ul aria-label={t.routine.answers} className="mt-4 flex flex-wrap gap-2">
          {summarizeRequest(request, t).map((item, index) => (
            <li
              key={index}
              className="rounded-full bg-subtle px-3 py-1 text-sm text-ink-soft print:border print:border-neutral-300"
            >
              {item}
            </li>
          ))}
        </ul>
        {request.observations && (
          <p className="mt-3 max-w-3xl text-sm text-ink-soft">
            <span className="font-medium text-ink">{t.routine.notes}</span>{" "}
            {request.observations}
          </p>
        )}
        <p lang={request.language} className="mt-5 max-w-3xl text-pretty text-ink-soft">
          {routine.description}
        </p>
      </div>

      <ol
        lang={request.language}
        className="mt-8 grid gap-4 md:grid-cols-2 lg:col-span-full lg:grid-cols-3 print:grid-cols-2"
      >
        {routine.days.map((day, dayIndex) => {
          const { label, focus } = splitDayLabel(day.day, dayIndex, request.language);
          return (
            <li key={dayIndex} className="rounded-xl border border-line p-5 break-inside-avoid">
              <h3>
                <span className="inline-block rounded-md bg-brand px-2 py-0.5 text-xs font-semibold tracking-wide text-neutral-950 uppercase">
                  {label}
                </span>{" "}
                {focus && <span className="mt-2 block font-semibold text-ink">{focus}</span>}
              </h3>
              <ol className="mt-3 divide-y divide-line/60">
                {day.exercises.map((exercise, index) => (
                  <li key={index} className="flex items-start gap-3 py-2.5">
                    <span
                      aria-hidden="true"
                      className="flex size-6 shrink-0 items-center justify-center rounded-full bg-subtle text-xs font-semibold text-ink-soft tabular-nums"
                    >
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1 pt-0.5 text-sm text-ink">
                      {exercise.name}
                    </span>
                    <span className="mt-0.5 shrink-0 rounded-md bg-badge px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-badge-ink tabular-nums">
                      <span aria-hidden="true">
                        {exercise.sets} × {exercise.reps}
                      </span>
                      <span className="sr-only">{describeSetsAndReps(exercise, request.language)}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </li>
          );
        })}
      </ol>
    </article>
  );
}
