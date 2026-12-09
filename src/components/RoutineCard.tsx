import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon, PrinterIcon, RefreshIcon } from "./icons";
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

const COPY_LABELS: Record<CopyState, string> = {
  idle: "Copy",
  copied: "Copied",
  failed: "Copy failed",
};

const COPY_MESSAGES: Record<CopyState, string> = {
  idle: "",
  copied: "Routine copied to the clipboard.",
  failed: "Could not copy the routine. Select the text and copy it instead.",
};

const actionClass =
  "inline-flex h-10 grow items-center justify-center gap-2 rounded-lg bg-white px-3.5 text-sm font-semibold text-neutral-800 shadow-xs ring-1 ring-neutral-300 transition ring-inset hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:grow-0";

export default function RoutineCard({ routine, request, onEdit }: RoutineCardProps) {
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
      className="grid gap-x-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-neutral-200 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] print:p-0 print:shadow-none print:ring-0"
    >
      <div>
        <p className="text-sm font-semibold text-neutral-500">Your routine</p>
        <h2
          ref={headingRef}
          id="routine-title"
          tabIndex={-1}
          className="mt-1 text-2xl font-bold tracking-tight text-balance text-neutral-900 focus:outline-none sm:text-3xl"
        >
          {routine.title}
        </h2>
      </div>

      {/* Below the days on small screens, next to the title on large ones. */}
      <div className="order-last mt-8 flex flex-wrap gap-2 border-t border-neutral-200 pt-6 lg:order-none lg:mt-0 lg:justify-end lg:self-start lg:border-0 lg:pt-0 print:hidden">
        {/* Wide enough for "Copied", so the title does not reflow on click. */}
        <button type="button" onClick={copy} className={`${actionClass} min-w-26`}>
          {copyState === "copied" ? (
            <CheckIcon className="size-4 text-green-600" />
          ) : (
            <CopyIcon className="size-4 text-neutral-500" />
          )}
          {COPY_LABELS[copyState]}
        </button>
        <button type="button" onClick={() => window.print()} className={actionClass}>
          <PrinterIcon className="size-4 text-neutral-500" />
          Print or save PDF
        </button>
        <button type="button" onClick={onEdit} className={actionClass}>
          <RefreshIcon className="size-4 text-neutral-500" />
          Generate another
        </button>
        <span role="status" className="sr-only">
          {COPY_MESSAGES[copyState]}
        </span>
      </div>

      <div className="lg:col-span-full">
        <ul aria-label="Your answers" className="mt-4 flex flex-wrap gap-2">
          {summarizeRequest(request).map((item, index) => (
            <li
              key={index}
              className="rounded-full bg-neutral-100 px-3 py-1 text-sm text-neutral-700 print:border print:border-neutral-300"
            >
              {item}
            </li>
          ))}
        </ul>
        {request.observations && (
          <p className="mt-3 max-w-3xl text-sm text-neutral-600">
            <span className="font-medium text-neutral-800">Your notes:</span>{" "}
            {request.observations}
          </p>
        )}
        <p className="mt-5 max-w-3xl text-pretty text-neutral-600">{routine.description}</p>
      </div>

      <ol className="mt-8 grid gap-4 md:grid-cols-2 lg:col-span-full lg:grid-cols-3 print:grid-cols-2">
        {routine.days.map((day, dayIndex) => {
          const { label, focus } = splitDayLabel(day.day, dayIndex);
          return (
            <li key={dayIndex} className="rounded-xl border border-neutral-200 p-5 break-inside-avoid">
              <h3>
                <span className="inline-block rounded-md bg-brand px-2 py-0.5 text-xs font-semibold tracking-wide text-neutral-950 uppercase">
                  {label}
                </span>{" "}
                {focus && (
                  <span className="mt-2 block font-semibold text-neutral-900">{focus}</span>
                )}
              </h3>
              <ol className="mt-3 divide-y divide-neutral-100">
                {day.exercises.map((exercise, index) => (
                  <li key={index} className="flex items-start gap-3 py-2.5">
                    <span
                      aria-hidden="true"
                      className="flex size-6 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold text-neutral-600 tabular-nums"
                    >
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1 pt-0.5 text-sm text-neutral-800">
                      {exercise.name}
                    </span>
                    <span className="mt-0.5 shrink-0 rounded-md bg-brand/25 px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-neutral-900 tabular-nums">
                      <span aria-hidden="true">
                        {exercise.sets} × {exercise.reps}
                      </span>
                      <span className="sr-only">{describeSetsAndReps(exercise)}</span>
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
