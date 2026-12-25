import { useEffect, useRef } from "react";
import RoutineActions from "./RoutineActions";
import { useLanguage } from "../hooks/useLanguage";
import { describeSetsAndReps, splitDayLabel, summarizeRequest } from "../lib/routine";
import type { RoutineEntry } from "../lib/saved-routines";

interface RoutineCardProps {
  entry: RoutineEntry;
  isSaved: boolean;
  /** Returns false when the browser could not save the routine. */
  onSave: () => boolean;
  /** Takes the user back to the form, with the answers kept. */
  onEdit: () => void;
}

export default function RoutineCard({ entry, isSaved, onSave, onEdit }: RoutineCardProps) {
  const { t } = useLanguage();
  const { routine, request, language } = entry;
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the new routine, so keyboard and screen reader users start there.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <article
      aria-labelledby="routine-title"
      className="grid gap-x-6 rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] print:p-0 print:shadow-none print:ring-0"
    >
      <div>
        <p className="text-sm font-semibold text-muted">
          {request ? t.routine.eyebrow : t.routine.sharedEyebrow}
        </p>
        <h2
          ref={headingRef}
          id="routine-title"
          tabIndex={-1}
          lang={language}
          className="mt-1 text-2xl font-bold tracking-tight text-balance text-ink focus:outline-none sm:text-3xl"
        >
          {routine.title}
        </h2>
      </div>

      {/* Below the days on small screens, next to the title on large ones. */}
      <div className="order-last mt-8 border-t border-line pt-6 lg:order-none lg:mt-0 lg:self-start lg:border-0 lg:pt-0 print:hidden">
        <RoutineActions entry={entry} isSaved={isSaved} onSave={onSave} onEdit={onEdit} />
      </div>

      <div className="lg:col-span-full">
        {request && (
          <>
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
          </>
        )}
        <p lang={language} className="mt-5 max-w-3xl text-pretty text-ink-soft">
          {routine.description}
        </p>
      </div>

      <ol
        lang={language}
        className="mt-8 grid gap-4 md:grid-cols-2 lg:col-span-full lg:grid-cols-3 print:grid-cols-2"
      >
        {routine.days.map((day, dayIndex) => {
          const { label, focus } = splitDayLabel(day.day, dayIndex, language);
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
                      <span className="sr-only">{describeSetsAndReps(exercise, language)}</span>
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
