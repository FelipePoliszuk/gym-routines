import { useState, useRef } from "react";
import Form, { type FormData } from "./components/Form";
import RoutineCard, { type Routine } from "./components/RoutineCard";
import Header from "./components/Header";
import Footer from "./components/Footer";
import "./App.css";
import gymMan from "./assets/gym-man.jpg";

function generateRoutine({
  edad,
  peso,
  experiencia,
  objetivo,
}: FormData): Routine {
  const subtitle = `Perfil: ${edad} años, ${peso} kg · Objetivo: ${objetivo}`;

  const makeDay = (
    day: string,
    exercises: Array<{ name: string; sets: string; reps: string }>
  ) => ({
    day,
    exercises,
  });

  if (experiencia === "principiante") {
    if (objetivo === "fuerza") {
      return {
        title: "Rutina Full-Body (3 días) · Fuerza · Principiante",
        description: subtitle,
        days: [
          makeDay("Día 1", [
            { name: "Sentadilla", sets: "3", reps: "5" },
            { name: "Press banca", sets: "3", reps: "5" },
            { name: "Remo con barra", sets: "3", reps: "5-6" },
            { name: "Plancha", sets: "3", reps: "30-45s" },
          ]),
          makeDay("Día 2", [
            { name: "Peso muerto", sets: "3", reps: "5" },
            { name: "Press militar", sets: "3", reps: "5" },
            { name: "Dominadas / Jalón", sets: "3", reps: "6-8" },
            { name: "Hollow hold", sets: "3", reps: "20-30s" },
          ]),
          makeDay("Día 3", [
            { name: "Sentadilla frontal", sets: "3", reps: "5" },
            { name: "Press banca inclinado", sets: "3", reps: "5-6" },
            { name: "Remo con mancuernas", sets: "3", reps: "8" },
            { name: "Farmer walk", sets: "3", reps: "20-30m" },
          ]),
        ],
      };
    }
    if (objetivo === "hipertrofia") {
      return {
        title: "Rutina Full-Body (3 días) · Hipertrofia · Principiante",
        description: subtitle,
        days: [
          makeDay("Día 1", [
            { name: "Sentadilla", sets: "3", reps: "8-12" },
            { name: "Press banca", sets: "3", reps: "8-12" },
            { name: "Remo con barra", sets: "3", reps: "10-12" },
            { name: "Curl bíceps", sets: "2", reps: "12-15" },
          ]),
          makeDay("Día 2", [
            { name: "Peso muerto rumano", sets: "3", reps: "8-12" },
            { name: "Press militar", sets: "3", reps: "8-12" },
            { name: "Jalón al pecho", sets: "3", reps: "10-12" },
            { name: "Extensión tríceps", sets: "2", reps: "12-15" },
          ]),
          makeDay("Día 3", [
            { name: "Prensa", sets: "3", reps: "10-12" },
            { name: "Press banca mancuernas", sets: "3", reps: "10-12" },
            { name: "Remo en máquina", sets: "3", reps: "10-12" },
            { name: "Elevaciones laterales", sets: "2", reps: "12-15" },
          ]),
        ],
      };
    }
    // resistencia
    return {
      title: "Circuito Full-Body (3 días) · Resistencia · Principiante",
      description: subtitle,
      days: [
        makeDay("Día 1", [
          { name: "Sentadilla goblet", sets: "3", reps: "15-20" },
          { name: "Flexiones", sets: "3", reps: "12-15" },
          { name: "Remo con banda", sets: "3", reps: "15-20" },
          { name: "Bicicleta estática", sets: "10-15 min", reps: "R2-R3" },
        ]),
        makeDay("Día 2", [
          { name: "Zancadas alternas", sets: "3", reps: "12-15 c/p" },
          { name: "Press militar mancuernas", sets: "3", reps: "12-15" },
          { name: "Jalón al pecho", sets: "3", reps: "12-15" },
          { name: "Elíptica", sets: "10-15 min", reps: "R2-R3" },
        ]),
        makeDay("Día 3", [
          { name: "Peso muerto con mancuernas", sets: "3", reps: "12-15" },
          { name: "Fondos en banco", sets: "3", reps: "12-15" },
          { name: "Face pulls", sets: "3", reps: "15-20" },
          { name: "Caminata rápida", sets: "15-20 min", reps: "R2-R3" },
        ]),
      ],
    };
  }

  if (experiencia === "intermedio") {
    if (objetivo === "fuerza") {
      return {
        title: "Rutina Upper/Lower (4 días) · Fuerza · Intermedio",
        description: subtitle,
        days: [
          makeDay("Día 1 · Upper", [
            { name: "Press banca", sets: "5", reps: "3-5" },
            { name: "Remo con barra", sets: "4", reps: "5-6" },
            { name: "Press militar", sets: "4", reps: "4-6" },
            { name: "Dominadas lastradas", sets: "3", reps: "4-6" },
          ]),
          makeDay("Día 2 · Lower", [
            { name: "Sentadilla", sets: "5", reps: "3-5" },
            { name: "Peso muerto", sets: "3", reps: "3-5" },
            { name: "Hip thrust", sets: "3", reps: "6-8" },
            { name: "Gemelos", sets: "3", reps: "10-12" },
          ]),
          makeDay("Día 3 · Upper", [
            { name: "Press banca inclinado", sets: "4", reps: "4-6" },
            { name: "Remo con mancuernas", sets: "4", reps: "6-8" },
            { name: "Fondos", sets: "3", reps: "6-8" },
            { name: "Face pulls", sets: "3", reps: "12-15" },
          ]),
          makeDay("Día 4 · Lower", [
            { name: "Sentadilla frontal", sets: "4", reps: "4-6" },
            { name: "Peso muerto rumano", sets: "3", reps: "6-8" },
            { name: "Prensa", sets: "3", reps: "8-10" },
            { name: "Core (rueda)", sets: "3", reps: "8-10" },
          ]),
        ],
      };
    }
    if (objetivo === "hipertrofia") {
      return {
        title: "Rutina Push/Pull/Legs (4 días) · Hipertrofia · Intermedio",
        description: subtitle,
        days: [
          makeDay("Día 1 · Push", [
            { name: "Press banca", sets: "4", reps: "8-12" },
            { name: "Press inclinado", sets: "3", reps: "8-12" },
            { name: "Press militar", sets: "3", reps: "8-12" },
            { name: "Elevaciones laterales", sets: "3", reps: "12-15" },
          ]),
          makeDay("Día 2 · Pull", [
            { name: "Jalón al pecho", sets: "4", reps: "8-12" },
            { name: "Remo con barra", sets: "3", reps: "8-12" },
            { name: "Face pulls", sets: "3", reps: "12-15" },
            { name: "Curl bíceps", sets: "3", reps: "10-12" },
          ]),
          makeDay("Día 3 · Legs", [
            { name: "Sentadilla", sets: "4", reps: "8-12" },
            { name: "Peso muerto rumano", sets: "3", reps: "8-12" },
            { name: "Prensa", sets: "3", reps: "10-12" },
            { name: "Gemelos", sets: "3", reps: "12-15" },
          ]),
          makeDay("Día 4 · Full", [
            { name: "Press banca mancuernas", sets: "3", reps: "10-12" },
            { name: "Remo en máquina", sets: "3", reps: "10-12" },
            { name: "Zancadas", sets: "3", reps: "10-12 c/p" },
            { name: "Core (plancha)", sets: "3", reps: "45-60s" },
          ]),
        ],
      };
    }
    // resistencia
    return {
      title: "Rutina Full + Cardio (4 días) · Resistencia · Intermedio",
      description: subtitle,
      days: [
        makeDay("Día 1", [
          { name: "Sentadilla goblet", sets: "4", reps: "12-15" },
          { name: "Flexiones", sets: "4", reps: "12-15" },
          { name: "Remo con banda", sets: "4", reps: "15-20" },
          { name: "Cardio (carrera suave)", sets: "20-25 min", reps: "R3" },
        ]),
        makeDay("Día 2", [
          { name: "Zancadas", sets: "3", reps: "12-15 c/p" },
          { name: "Press militar", sets: "3", reps: "12-15" },
          { name: "Jalón al pecho", sets: "3", reps: "12-15" },
          { name: "Cardio (bicicleta)", sets: "20-25 min", reps: "R3" },
        ]),
        makeDay("Día 3", [
          { name: "Peso muerto con mancuernas", sets: "3", reps: "12-15" },
          { name: "Fondos en paralelas", sets: "3", reps: "10-12" },
          { name: "Face pulls", sets: "3", reps: "15-20" },
          { name: "Cardio (remo)", sets: "15-20 min", reps: "R3" },
        ]),
        makeDay("Día 4", [
          { name: "Full-body circuito", sets: "3", reps: "12-15" },
          { name: "Core (variante)", sets: "3", reps: "45-60s" },
          { name: "Caminata inclinada", sets: "20-30 min", reps: "R2-R3" },
          { name: "Movilidad", sets: "5-10 min", reps: "—" },
        ]),
      ],
    };
  }

  // Avanzado
  if (objetivo === "fuerza") {
    return {
      title: "Rutina 5 días · Fuerza · Avanzado",
      description: subtitle,
      days: [
        makeDay("Día 1 · Sentadilla", [
          { name: "Sentadilla", sets: "6", reps: "2-4" },
          { name: "Prensa", sets: "4", reps: "5-6" },
          { name: "Core pesado", sets: "3", reps: "6-8" },
        ]),
        makeDay("Día 2 · Press banca", [
          { name: "Press banca", sets: "6", reps: "2-4" },
          { name: "Press inclinado", sets: "4", reps: "5-6" },
          { name: "Fondos lastrados", sets: "3", reps: "4-6" },
        ]),
        makeDay("Día 3 · Peso muerto", [
          { name: "Peso muerto", sets: "5", reps: "2-4" },
          { name: "Peso muerto rumano", sets: "3", reps: "5-6" },
          { name: "Hip thrust", sets: "3", reps: "6-8" },
        ]),
        makeDay("Día 4 · Pull", [
          { name: "Dominadas lastradas", sets: "5", reps: "3-5" },
          { name: "Remo con barra", sets: "4", reps: "4-6" },
          { name: "Face pulls", sets: "3", reps: "10-12" },
        ]),
        makeDay("Día 5 · Push", [
          { name: "Press militar", sets: "5", reps: "3-5" },
          { name: "Press mancuernas", sets: "4", reps: "6-8" },
          { name: "Elevaciones laterales", sets: "3", reps: "12-15" },
        ]),
      ],
    };
  }
  if (objetivo === "hipertrofia") {
    return {
      title: "Rutina 5 días · Hipertrofia · Avanzado",
      description: subtitle,
      days: [
        makeDay("Día 1 · Pecho/Tríceps", [
          { name: "Press banca", sets: "4", reps: "8-12" },
          { name: "Press inclinado", sets: "3", reps: "8-12" },
          { name: "Aperturas", sets: "3", reps: "12-15" },
          { name: "Extensión tríceps", sets: "3", reps: "12-15" },
        ]),
        makeDay("Día 2 · Espalda/Bíceps", [
          { name: "Dominadas", sets: "4", reps: "8-10" },
          { name: "Remo con barra", sets: "3", reps: "8-12" },
          { name: "Pullover", sets: "3", reps: "12-15" },
          { name: "Curl bíceps", sets: "3", reps: "10-12" },
        ]),
        makeDay("Día 3 · Piernas", [
          { name: "Sentadilla", sets: "4", reps: "8-12" },
          { name: "Peso muerto rumano", sets: "3", reps: "8-12" },
          { name: "Prensa", sets: "3", reps: "10-12" },
          { name: "Gemelos", sets: "3", reps: "12-15" },
        ]),
        makeDay("Día 4 · Hombro/Tren superior", [
          { name: "Press militar", sets: "4", reps: "8-12" },
          { name: "Elevaciones laterales", sets: "4", reps: "12-15" },
          { name: "Remo al mentón", sets: "3", reps: "10-12" },
          { name: "Face pulls", sets: "3", reps: "12-15" },
        ]),
        makeDay("Día 5 · Full/Accesorios", [
          { name: "Press banca mancuernas", sets: "3", reps: "10-12" },
          { name: "Remo en máquina", sets: "3", reps: "10-12" },
          { name: "Zancadas", sets: "3", reps: "10-12 c/p" },
          { name: "Core", sets: "3", reps: "45-60s" },
        ]),
      ],
    };
  }
  // resistencia
  return {
    title: "Rutina 5 días · Resistencia · Avanzado",
    description: subtitle,
    days: [
      makeDay("Día 1", [
        { name: "Circuito full", sets: "4", reps: "12-15" },
        { name: "Core variado", sets: "4", reps: "45-60s" },
        { name: "Cardio (intervalos)", sets: "20-25 min", reps: "R3-R4" },
      ]),
      makeDay("Día 2", [
        { name: "Piernas resistencia", sets: "4", reps: "12-15" },
        { name: "Gemelos", sets: "3", reps: "15-20" },
        { name: "Cardio (zona 2-3)", sets: "25-30 min", reps: "R2-R3" },
      ]),
      makeDay("Día 3", [
        { name: "Tren superior resistencia", sets: "4", reps: "12-15" },
        { name: "Face pulls", sets: "3", reps: "15-20" },
        { name: "Remo ergómetro", sets: "15-20 min", reps: "R3" },
      ]),
      makeDay("Día 4", [
        { name: "Full-body circuito", sets: "4", reps: "12-15" },
        { name: "Core", sets: "3", reps: "45-60s" },
        { name: "Caminata inclinada", sets: "25-30 min", reps: "R2-R3" },
      ]),
      makeDay("Día 5", [
        { name: "Movilidad + técnica", sets: "—", reps: "—" },
        { name: "Cardio (mixto)", sets: "20-30 min", reps: "R2-R3" },
        { name: "Estiramientos", sets: "5-10 min", reps: "—" },
      ]),
    ],
  };
}

function App() {
  const [routine, setRoutine] = useState<Routine | null>(null);
  const generatorRef = useRef<HTMLDivElement | null>(null);

  const handleGenerate = (data: FormData) => {
    const r = generateRoutine(data);
    setRoutine(r);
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
      <section className="min-h-screen flex items-center px-4 pt-24 md:pt-28 pb-16 overflow-hidden relative">
        <img
          src={gymMan}
          alt="Entrenamiento en gimnasio"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-70"
        />
        <div className="relative z-10 max-w-6xl ml-25 flex justify-center">
          <div className="backdrop-blur-sm rounded-2xl p-6 md:p-8 shadow-2xl">
            <h1 className="mt-2 text-3xl md:text-6xl font-extrabold leading-tight text-slate-900 max-w-2xl">
              Don't stop until you make it
            </h1>
            <p className="mt-6 text-slate-800">
              Design a simple routine to start today. Take the first step and
              improve each week.
            </p>
            <div className="mt-6">
              <button
                onClick={scrollToGenerator}
                className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 shadow"
              >
                Create your routine
              </button>
            </div>
          </div>
        </div>
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20">
          <button
            onClick={scrollToGenerator}
            aria-label="Desplazarse hacia abajo"
            className="p-3 rounded-full bg-white/70 backdrop-blur shadow-lg hover:bg-white transition animate-pulse"
          >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-900">
              <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-bounce" />
            </svg>
          </button>
        </div>
      </section>

      <section
        ref={generatorRef}
        id="generador"
        className="max-w-3xl mx-auto px-4 pb-12 space-y-6"
      >
        <header className="text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
            Routine Generator
          </h2>
          <p className="text-slate-600 mt-1">
            Complete the form and generate a base routine.
          </p>
        </header>

        <Form onSubmit={handleGenerate} />

        {routine && (
          <div className="pt-2">
            <RoutineCard routine={routine} />
          </div>
        )}
      </section>
      <Footer />
    </>
  );
}

export default App;

