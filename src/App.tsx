import { useEffect, useRef, useState } from "react";
import Form from "./components/Form";
import RoutineCard from "./components/RoutineCard";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import { requestRoutine, type Routine, type RoutineRequest } from "./lib/routine";
import gymMan from "./assets/gym-man.jpg";

function App() {
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generatorRef = useRef<HTMLElement | null>(null);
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

  const scrollToGenerator = () => {
    generatorRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <>
      <Header />
      <Hero imageSrc={gymMan} onCtaClick={scrollToGenerator} />

      <section
        id="generator"
        ref={generatorRef}
        className="relative overflow-hidden scroll-mt-16"
      >
        <div className="absolute inset-0">
          <img
            src={gymMan}
            alt=""
            className="w-full h-full object-cover object-center opacity-30 blur-sm"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/70 to-white" />
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 md:h-40 bg-gradient-to-b from-white to-transparent z-10" />
        <div className="relative z-20 max-w-3xl mx-auto px-4 py-12 space-y-6">
          <header className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
              Routine Generator
            </h2>
            <p className="text-slate-600 mt-1">
              Complete the form and generate a base routine.
            </p>
          </header>

          <Form onSubmit={handleGenerate} isSubmitting={isLoading} />

          {isLoading && (
            <div role="status" className="text-center space-y-2 py-8">
              <div className="flex items-center justify-center gap-3">
                <div
                  aria-hidden="true"
                  className="w-6 h-6 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"
                ></div>
                <p className="text-lg font-medium text-slate-900 animate-pulse">
                  Generating your routine...
                </p>
              </div>
              <p className="text-sm text-slate-600">
                This usually takes a few seconds.
              </p>
            </div>
          )}
          {error && (
            <p role="alert" className="text-center text-red-500">
              {error}
            </p>
          )}
          {routine && !isLoading && (
            <div ref={resultRef} className="pt-2 scroll-mt-20">
              <RoutineCard routine={routine} />
            </div>
          )}
        </div>
      </section>
      <Footer />
    </>
  );
}

export default App;
