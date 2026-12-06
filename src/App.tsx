import { useEffect, useRef, useState } from "react";
import Form from "./components/Form";
import RoutineCard from "./components/RoutineCard";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import { requestRoutine, type Routine, type RoutineRequest } from "./lib/routine";
import heroImage from "./assets/gym-hero.webp";

function App() {
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  // Bring the new routine into view: it renders below the form.
  useEffect(() => {
    if (routine) {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [routine]);

  const handleGenerate = async (request: RoutineRequest) => {
    setIsLoading(true);
    setError(null);
    setRoutine(null);

    try {
      setRoutine(await requestRoutine(request));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not generate the routine. Please try again later."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main>
        <Hero imageSrc={heroImage}>
          <Form onSubmit={handleGenerate} isSubmitting={isLoading} />
        </Hero>

        {(isLoading || error || routine) && (
          <section
            id="results"
            aria-label="Your routine"
            className="mx-auto max-w-3xl px-4 py-12 sm:px-6"
          >
            {isLoading && (
              <div role="status" className="text-center space-y-2 py-8">
                <div className="flex items-center justify-center gap-3">
                  <div
                    aria-hidden="true"
                    className="w-6 h-6 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"
                  ></div>
                  <p className="text-lg font-medium text-neutral-900 animate-pulse">
                    Generating your routine...
                  </p>
                </div>
                <p className="text-sm text-neutral-600">This usually takes a few seconds.</p>
              </div>
            )}
            {error && (
              <p role="alert" className="text-center text-red-500">
                {error}
              </p>
            )}
            {routine && !isLoading && (
              <div ref={resultRef} className="scroll-mt-6">
                <RoutineCard routine={routine} />
              </div>
            )}
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}

export default App;
