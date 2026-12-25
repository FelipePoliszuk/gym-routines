import { useEffect, useRef, useState } from "react";
import ErrorAlert from "./components/ErrorAlert";
import Footer from "./components/Footer";
import Form from "./components/Form";
import Header from "./components/Header";
import Hero from "./components/Hero";
import RoutineCard from "./components/RoutineCard";
import RoutineSkeleton from "./components/RoutineSkeleton";
import SavedRoutines from "./components/SavedRoutines";
import { useLanguage } from "./hooks/useLanguage";
import { useSavedRoutines } from "./hooks/useSavedRoutines";
import {
  RoutineError,
  requestRoutine,
  type RoutineErrorCode,
  type RoutineRequest,
} from "./lib/routine";
import { findRoutine, loadSavedRoutines, type RoutineEntry } from "./lib/saved-routines";
import { decodeShareHash, isShareHash } from "./lib/share";
import heroImage from "./assets/gym-hero.webp";

/** What the results area shows. */
type View =
  | { status: "idle" }
  | { status: "loading"; request: RoutineRequest }
  | { status: "error"; request: RoutineRequest; code: RoutineErrorCode }
  | { status: "badLink" }
  | { status: "success"; entry: RoutineEntry };

/** Scrolls smoothly, unless the user asked the system to reduce motion. */
function scrollToElement(element: HTMLElement | null) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

/** Takes a shared routine out of the address once another one is on screen. */
function clearShareHash() {
  if (isShareHash(window.location.hash)) {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }
}

function App() {
  const { t } = useLanguage();
  const { routines, save, remove } = useSavedRoutines();
  const [view, setView] = useState<View>({ status: "idle" });
  const previousStatus = useRef<View["status"]>("idle");
  const resultsRef = useRef<HTMLElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  // The results area is below the form: bring it into view when it gets
  // something new. A finished request needs no scroll, because its
  // placeholder was already there.
  useEffect(() => {
    if (view.status !== "idle" && previousStatus.current !== "loading") {
      scrollToElement(resultsRef.current);
    }
    previousStatus.current = view.status;
  }, [view]);

  // Shows the routine of a shared link, both on load and when one is pasted
  // in a tab that already has the app open.
  useEffect(() => {
    let isActive = true;
    const openSharedRoutine = async () => {
      const { hash } = window.location;
      if (!isShareHash(hash)) return;
      const shared = await decodeShareHash(hash);
      if (!isActive) return;
      if (!shared) {
        setView({ status: "badLink" });
        return;
      }
      const saved = findRoutine(loadSavedRoutines(), shared.routine);
      const entry = saved ?? { ...shared, request: null, createdAt: Date.now() };
      setView({ status: "success", entry });
    };

    void openSharedRoutine();
    window.addEventListener("hashchange", openSharedRoutine);
    return () => {
      isActive = false;
      window.removeEventListener("hashchange", openSharedRoutine);
    };
  }, []);

  const generate = async (request: RoutineRequest) => {
    clearShareHash();
    setView({ status: "loading", request });

    try {
      const routine = await requestRoutine(request);
      const entry = { createdAt: Date.now(), language: request.language, request, routine };
      save(entry);
      setView({ status: "success", entry });
    } catch (error) {
      const code = error instanceof RoutineError ? error.code : "unknown";
      setView({ status: "error", request, code });
    }
  };

  const openSaved = (entry: RoutineEntry) => {
    clearShareHash();
    setView({ status: "success", entry });
  };

  // Back to the form, with the previous answers still filled in.
  const editAnswers = () => {
    const form = formRef.current;
    if (!form) return;
    scrollToElement(form);
    form.querySelector("input")?.focus({ preventScroll: true });
  };

  const isLoading = view.status === "loading";

  return (
    <>
      <Header hasSavedRoutines={routines.length > 0} />
      <main>
        <Hero imageSrc={heroImage}>
          <Form ref={formRef} onSubmit={generate} isSubmitting={isLoading} />
        </Hero>

        {view.status !== "idle" && (
          <section
            id="results"
            ref={resultsRef}
            aria-label={t.routine.section}
            className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-12 last:pb-12 sm:px-6 print:max-w-none print:p-0"
          >
            {view.status === "loading" && <RoutineSkeleton days={view.request.daysPerWeek} />}
            {view.status === "error" && (
              <ErrorAlert
                title={t.errors.title}
                message={t.errors.messages[view.code]}
                onRetry={() => generate(view.request)}
              />
            )}
            {view.status === "badLink" && (
              <ErrorAlert title={t.errors.badLinkTitle} message={t.errors.badLink} />
            )}
            {view.status === "success" && (
              <RoutineCard
                key={view.entry.createdAt}
                entry={view.entry}
                isSaved={routines.some(({ createdAt }) => createdAt === view.entry.createdAt)}
                onSave={() => save(view.entry)}
                onEdit={editAnswers}
              />
            )}
          </section>
        )}

        <SavedRoutines
          routines={routines}
          onOpen={openSaved}
          onRemove={remove}
          onRestore={save}
          disabled={isLoading}
        />
      </main>
      <Footer />
    </>
  );
}

export default App;
