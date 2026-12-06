import type { ReactNode } from "react";
import { CheckCircleIcon } from "./icons";

interface HeroProps {
  imageSrc: string;
  /** The form, shown beside the text on large screens and below it on small ones. */
  children: ReactNode;
}

const HIGHLIGHTS = ["Free, no sign-up", "Adapts to injuries", "Fits the days you can train"];

export default function Hero({ imageSrc, children }: HeroProps) {
  return (
    <section className="relative isolate overflow-hidden bg-neutral-950 print:hidden">
      <img
        src={imageSrc}
        alt=""
        fetchPriority="high"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_30%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-neutral-950/75 lg:bg-transparent lg:bg-linear-to-r lg:from-neutral-950 lg:via-neutral-950/85 lg:to-neutral-950/40"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 pt-24 pb-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:gap-16 lg:pt-36 lg:pb-24">
        <div className="text-white">
          <p className="inline-flex rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-indigo-200 ring-1 ring-white/15 ring-inset">
            AI workout planner
          </p>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Your gym routine, ready in seconds
          </h1>
          <p className="mt-4 max-w-xl text-base text-pretty text-neutral-300 sm:mt-5 sm:text-lg">
            Tell us about yourself and how often you can train. You get a weekly plan built
            around your goal, your level and any injuries.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-neutral-200 sm:mt-8">
            {HIGHLIGHTS.map((text) => (
              <li key={text} className="flex items-center gap-2">
                <CheckCircleIcon className="size-5 text-indigo-400" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        {children}
      </div>
    </section>
  );
}
