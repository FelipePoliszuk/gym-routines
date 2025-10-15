import { useState, useRef } from "react";
import Form, { type FormData } from "./components/Form";
import RoutineCard, { type Routine } from "./components/RoutineCard";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import "./App.css";
import gymMan from "./assets/gym-man.jpg";

function App() {
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generatorRef = useRef<HTMLDivElement | null>(null);

  const handleGenerate = async (data: FormData) => {
    setIsLoading(true);
    setError(null);
    setRoutine(null);

    try {
      const response = await fetch(
        "http://localhost:3001/api/generate-routine",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        throw new Error("Server response was not successful.");
      }

      const newRoutine: Routine = await response.json();
      setRoutine(newRoutine);
    } catch (err) {
      setError("Could not generate routine. Please try again later.");
      console.error(err);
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

      <section ref={generatorRef} className="relative overflow-hidden">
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

          <Form onSubmit={handleGenerate} />

          {isLoading && (
            <p className="text-center animate-pulse">
              Generating your routine...
            </p>
          )}
          {error && <p className="text-center text-red-500">{error}</p>}
          {routine && !isLoading && (
            <div className="pt-2">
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
