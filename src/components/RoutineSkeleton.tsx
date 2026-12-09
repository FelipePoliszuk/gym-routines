import { SpinnerIcon } from "./icons";

interface RoutineSkeletonProps {
  /** Number of day cards to draw, the same as the requested days. */
  days: number;
}

const CHIP_WIDTHS = ["w-20", "w-16", "w-24", "w-28"];

/** Placeholder with the shape of the routine, shown while it is generated. */
export default function RoutineSkeleton({ days }: RoutineSkeletonProps) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-neutral-200 sm:p-8">
      <p role="status" className="flex items-center gap-3 text-sm font-medium text-neutral-700">
        <SpinnerIcon strokeWidth={2.5} className="size-5 shrink-0 animate-spin text-brand" />
        Generating your routine. This usually takes a few seconds.
      </p>

      <div aria-hidden="true" className="mt-8 animate-pulse motion-reduce:animate-none">
        <div className="h-8 w-2/3 max-w-md rounded-lg bg-neutral-200" />
        <div className="mt-4 flex flex-wrap gap-2">
          {CHIP_WIDTHS.map((width) => (
            <div key={width} className={`h-7 rounded-full bg-neutral-100 ${width}`} />
          ))}
        </div>
        <div className="mt-5 max-w-3xl space-y-2">
          <div className="h-4 rounded bg-neutral-100" />
          <div className="h-4 w-5/6 rounded bg-neutral-100" />
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: days }, (_, day) => (
            <div key={day} className="rounded-xl border border-neutral-200 p-5">
              <div className="h-3 w-14 rounded bg-neutral-200" />
              <div className="mt-2 h-5 w-3/4 rounded bg-neutral-200" />
              <div className="mt-5 space-y-4">
                {Array.from({ length: 4 }, (_, row) => (
                  <div key={row} className="flex items-center gap-3">
                    <div className="size-6 shrink-0 rounded-full bg-neutral-100" />
                    <div className="h-4 flex-1 rounded bg-neutral-100" />
                    <div className="h-5 w-14 rounded-md bg-neutral-100" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
