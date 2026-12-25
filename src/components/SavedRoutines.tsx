import { useEffect, useRef, useState } from "react";
import { TrashIcon } from "./icons";
import { useLanguage } from "../hooks/useLanguage";
import { MAX_SAVED_ROUTINES, type RoutineEntry } from "../lib/saved-routines";

interface SavedRoutinesProps {
  routines: RoutineEntry[];
  onOpen: (entry: RoutineEntry) => void;
  onRemove: (entry: RoutineEntry) => void;
  /** Puts back a routine that was just deleted. */
  onRestore: (entry: RoutineEntry) => void;
  disabled?: boolean;
}

export default function SavedRoutines({
  routines,
  onOpen,
  onRemove,
  onRestore,
  disabled = false,
}: SavedRoutinesProps) {
  const { language, t } = useLanguage();
  const [removed, setRemoved] = useState<RoutineEntry | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);

  // The button the user pressed is gone, so give the focus a place to go.
  useEffect(() => {
    if (removed) undoRef.current?.focus();
  }, [removed]);

  if (routines.length === 0 && !removed) return null;

  const formatDate = new Intl.DateTimeFormat(language, { dateStyle: "medium" });

  const remove = (entry: RoutineEntry) => {
    onRemove(entry);
    setRemoved(entry);
  };

  const undo = () => {
    if (!removed) return;
    onRestore(removed);
    setRemoved(null);
    headingRef.current?.focus();
  };

  return (
    <section
      id="saved"
      aria-labelledby="saved-title"
      className="mx-auto max-w-6xl scroll-mt-4 px-4 py-12 sm:px-6 print:hidden"
    >
      <h2
        ref={headingRef}
        id="saved-title"
        tabIndex={-1}
        className="text-xl font-semibold text-ink focus:outline-none"
      >
        {t.saved.title}
      </h2>
      <p className="mt-1 text-sm text-muted">{t.saved.subtitle(MAX_SAVED_ROUTINES)}</p>

      {removed && (
        <p className="mt-4 text-sm text-ink-soft">
          <span role="status">{t.saved.removed(removed.routine.title)}</span>{" "}
          <button
            ref={undoRef}
            type="button"
            onClick={undo}
            className="cursor-pointer rounded-sm font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline"
          >
            {t.saved.undo}
          </button>
        </p>
      )}

      <ul className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
        {routines.map((entry) => (
          <li
            key={entry.createdAt}
            className="flex items-center rounded-xl bg-surface shadow-xs ring-1 ring-line transition hover:ring-line-strong"
          >
            <button
              type="button"
              onClick={() => onOpen(entry)}
              disabled={disabled}
              className="min-w-0 grow cursor-pointer rounded-xl p-4 text-left focus-visible:outline-2 focus-visible:outline-outline disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span lang={entry.language} className="block truncate font-semibold text-ink">
                {entry.routine.title}
              </span>{" "}
              <span className="mt-1 block text-sm text-muted">
                {[
                  formatDate.format(entry.createdAt),
                  entry.request && t.goals[entry.request.goal],
                  t.daysAWeek(entry.routine.days.length),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </button>
            <button
              type="button"
              onClick={() => remove(entry)}
              aria-label={t.saved.remove(entry.routine.title)}
              className="mr-2 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted transition hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-outline"
            >
              <TrashIcon className="size-5" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
