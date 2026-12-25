import { useEffect, useRef, useState } from "react";
import ErrorAlert from "./components/ErrorAlert";
import Footer from "./components/Footer";
import Form from "./components/Form";
import Header from "./components/Header";
import Hero from "./components/Hero";
import RoutineCard from "./components/RoutineCard";
import RoutineSkeleton from "./components/RoutineSkeleton";
import { useLanguage } from "./hooks/useLanguage";
import {
  RoutineError,
  requestRoutine,
  type Routine,
  type RoutineErrorCode,
  type RoutineRequest,
} from "./lib/routine";
import heroImage from "./assets/gym-hero.webp";

type Status = "idle" | "loading" | "error" | "success";

/** Scrolls smoothly, unless the user asked the system to reduce motion. */
function scrollToElement(element: HTMLElement | null) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

function App() {
  const { t } = useLanguage();
  const [status, setStatus] = useState<Status>("idle");
  const [request, setRequest] = useState<RoutineRequest | null>(null);
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [error, setError] = useState<RoutineErrorCode>("unknown");
  const resultsRef = useRef<HTMLElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  // The results area is below the form: bring it into view as soon as a request starts.
  useEffect(() => {
    if (status === "loading") scrollToElement(resultsRef.current);
  }, [status]);

  const generate = async (next: RoutineRequest) => {
    setRequest(next);
    setRoutine(null);
    setStatus("loading");

    try {
      setRoutine(await requestRoutine(next));
      setStatus("success");
    } catch (err) {
      setError(err instanceof RoutineError ? err.code : "unknown");
      setStatus("error");
    }
  };

  // Back to the form, with the previous answers still filled in.
  const editAnswers = () => {
    const form = formRef.current;
    if (!form) return;
    scrollToElement(form);
    form.querySelector("input")?.focus({ preventScroll: true });
  };

  return (
    <>
      <Header />
      <main>
        <Hero imageSrc={heroImage}>
          <Form ref={formRef} onSubmit={generate} isSubmitting={status === "loading"} />
        </Hero>

        {status !== "idle" && request && (
          <section
            id="results"
            ref={resultsRef}
            aria-label={t.routine.eyebrow}
            className="mx-auto max-w-6xl scroll-mt-4 px-4 py-12 sm:px-6 print:max-w-none print:p-0"
          >
            {status === "loading" && <RoutineSkeleton days={request.daysPerWeek} />}
            {status === "error" && (
              <ErrorAlert message={t.errors.messages[error]} onRetry={() => generate(request)} />
            )}
            {status === "success" && routine && (
              <RoutineCard routine={routine} request={request} onEdit={editAnswers} />
            )}
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}

export default App;
