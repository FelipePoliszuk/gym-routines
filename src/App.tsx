import { useState, useRef } from "react";
import Form, { type FormData } from "./components/Form";
import RoutineCard, { type Routine } from "./components/RoutineCard";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import "./App.css";
import gymMan from "./assets/gym-man.jpg";

function generateRoutine({
  age,
  weight,
  experience,
  goal,
}: FormData): Routine {
  const subtitle = `Profile: ${age} years, ${weight} kg · Goal: ${goal}`;

  const makeDay = (
    day: string,
    exercises: Array<{ name: string; sets: string; reps: string }>
  ) => ({
    day,
    exercises,
  });

  if (experience === "beginner") {
    if (goal === "strength") {
      return {
        title: "Full-Body (3 days) · Strength · Beginner",
        description: subtitle,
        days: [
          makeDay("Day 1", [
            { name: "Back squat", sets: "3", reps: "5" },
            { name: "Bench press", sets: "3", reps: "5" },
            { name: "Barbell row", sets: "3", reps: "5-6" },
            { name: "Plank", sets: "3", reps: "30-45s" },
          ]),
          makeDay("Day 2", [
            { name: "Deadlift", sets: "3", reps: "5" },
            { name: "Overhead press", sets: "3", reps: "5" },
            { name: "Pull-ups / Lat pulldown", sets: "3", reps: "6-8" },
            { name: "Hollow hold", sets: "3", reps: "20-30s" },
          ]),
          makeDay("Day 3", [
            { name: "Front squat", sets: "3", reps: "5" },
            { name: "Incline bench press", sets: "3", reps: "5-6" },
            { name: "Dumbbell row", sets: "3", reps: "8" },
            { name: "Farmer walk", sets: "3", reps: "20-30m" },
          ]),
        ],
      };
    }
    if (goal === "hypertrophy") {
      return {
        title: "Full-Body (3 days) · Hypertrophy · Beginner",
        description: subtitle,
        days: [
          makeDay("Day 1", [
            { name: "Back squat", sets: "3", reps: "8-12" },
            { name: "Bench press", sets: "3", reps: "8-12" },
            { name: "Barbell row", sets: "3", reps: "10-12" },
            { name: "Biceps curl", sets: "2", reps: "12-15" },
          ]),
          makeDay("Day 2", [
            { name: "Romanian deadlift", sets: "3", reps: "8-12" },
            { name: "Overhead press", sets: "3", reps: "8-12" },
            { name: "Lat pulldown", sets: "3", reps: "10-12" },
            { name: "Triceps extension", sets: "2", reps: "12-15" },
          ]),
          makeDay("Day 3", [
            { name: "Leg press", sets: "3", reps: "10-12" },
            { name: "Dumbbell bench press", sets: "3", reps: "10-12" },
            { name: "Seated row", sets: "3", reps: "10-12" },
            { name: "Lateral raises", sets: "2", reps: "12-15" },
          ]),
        ],
      };
    }
    // endurance
    return {
      title: "Full-Body Circuit (3 days) · Endurance · Beginner",
      description: subtitle,
      days: [
        makeDay("Day 1", [
          { name: "Goblet squat", sets: "3", reps: "15-20" },
          { name: "Push-ups", sets: "3", reps: "12-15" },
          { name: "Band row", sets: "3", reps: "15-20" },
          { name: "Bike", sets: "10-15 min", reps: "Z2-Z3" },
        ]),
        makeDay("Day 2", [
          { name: "Alternating lunges", sets: "3", reps: "12-15 ea" },
          { name: "Dumbbell overhead press", sets: "3", reps: "12-15" },
          { name: "Lat pulldown", sets: "3", reps: "12-15" },
          { name: "Elliptical", sets: "10-15 min", reps: "Z2-Z3" },
        ]),
        makeDay("Day 3", [
          { name: "Dumbbell deadlift", sets: "3", reps: "12-15" },
          { name: "Bench dips", sets: "3", reps: "12-15" },
          { name: "Face pulls", sets: "3", reps: "15-20" },
          { name: "Fast walk", sets: "15-20 min", reps: "Z2-Z3" },
        ]),
      ],
    };
  }

  if (experience === "intermediate") {
    if (goal === "strength") {
      return {
        title: "Upper/Lower (4 days) · Strength · Intermediate",
        description: subtitle,
        days: [
          makeDay("Day 1 · Upper", [
            { name: "Bench press", sets: "5", reps: "3-5" },
            { name: "Barbell row", sets: "4", reps: "5-6" },
            { name: "Overhead press", sets: "4", reps: "4-6" },
            { name: "Weighted pull-ups", sets: "3", reps: "4-6" },
          ]),
          makeDay("Day 2 · Lower", [
            { name: "Back squat", sets: "5", reps: "3-5" },
            { name: "Deadlift", sets: "3", reps: "3-5" },
            { name: "Hip thrust", sets: "3", reps: "6-8" },
            { name: "Calves", sets: "3", reps: "10-12" },
          ]),
          makeDay("Day 3 · Upper", [
            { name: "Incline bench press", sets: "4", reps: "4-6" },
            { name: "Dumbbell row", sets: "4", reps: "6-8" },
            { name: "Dips", sets: "3", reps: "6-8" },
            { name: "Face pulls", sets: "3", reps: "12-15" },
          ]),
          makeDay("Day 4 · Lower", [
            { name: "Front squat", sets: "4", reps: "4-6" },
            { name: "Romanian deadlift", sets: "3", reps: "6-8" },
            { name: "Leg press", sets: "3", reps: "8-10" },
            { name: "Core (ab wheel)", sets: "3", reps: "8-10" },
          ]),
        ],
      };
    }
    if (goal === "hypertrophy") {
      return {
        title: "Push/Pull/Legs (4 days) · Hypertrophy · Intermediate",
        description: subtitle,
        days: [
          makeDay("Day 1 · Push", [
            { name: "Bench press", sets: "4", reps: "8-12" },
            { name: "Incline press", sets: "3", reps: "8-12" },
            { name: "Overhead press", sets: "3", reps: "8-12" },
            { name: "Lateral raises", sets: "3", reps: "12-15" },
          ]),
          makeDay("Day 2 · Pull", [
            { name: "Lat pulldown", sets: "4", reps: "8-12" },
            { name: "Barbell row", sets: "3", reps: "8-12" },
            { name: "Face pulls", sets: "3", reps: "12-15" },
            { name: "Biceps curl", sets: "3", reps: "10-12" },
          ]),
          makeDay("Day 3 · Legs", [
            { name: "Back squat", sets: "4", reps: "8-12" },
            { name: "Romanian deadlift", sets: "3", reps: "8-12" },
            { name: "Leg press", sets: "3", reps: "10-12" },
            { name: "Calves", sets: "3", reps: "12-15" },
          ]),
          makeDay("Day 4 · Full", [
            { name: "Dumbbell bench press", sets: "3", reps: "10-12" },
            { name: "Machine row", sets: "3", reps: "10-12" },
            { name: "Lunges", sets: "3", reps: "10-12 ea" },
            { name: "Core (plank)", sets: "3", reps: "45-60s" },
          ]),
        ],
      };
    }
    // endurance
    return {
      title: "Full + Cardio (4 days) · Endurance · Intermediate",
      description: subtitle,
      days: [
        makeDay("Day 1", [
          { name: "Goblet squat", sets: "4", reps: "12-15" },
          { name: "Push-ups", sets: "4", reps: "12-15" },
          { name: "Band row", sets: "4", reps: "15-20" },
          { name: "Cardio (easy run)", sets: "20-25 min", reps: "Z3" },
        ]),
        makeDay("Day 2", [
          { name: "Lunges", sets: "3", reps: "12-15 ea" },
          { name: "Overhead press", sets: "3", reps: "12-15" },
          { name: "Lat pulldown", sets: "3", reps: "12-15" },
          { name: "Cardio (bike)", sets: "20-25 min", reps: "Z3" },
        ]),
        makeDay("Day 3", [
          { name: "Dumbbell deadlift", sets: "3", reps: "12-15" },
          { name: "Parallel bar dips", sets: "3", reps: "10-12" },
          { name: "Face pulls", sets: "3", reps: "15-20" },
          { name: "Cardio (rower)", sets: "15-20 min", reps: "Z3" },
        ]),
        makeDay("Day 4", [
          { name: "Full-body circuit", sets: "3", reps: "12-15" },
          { name: "Core (variant)", sets: "3", reps: "45-60s" },
          { name: "Incline walk", sets: "20-30 min", reps: "Z2-Z3" },
          { name: "Mobility", sets: "5-10 min", reps: "—" },
        ]),
      ],
    };
  }

  // Advanced
  if (goal === "strength") {
    return {
      title: "5 days · Strength · Advanced",
      description: subtitle,
      days: [
        makeDay("Day 1 · Squat", [
          { name: "Back squat", sets: "6", reps: "2-4" },
          { name: "Leg press", sets: "4", reps: "5-6" },
          { name: "Heavy core", sets: "3", reps: "6-8" },
        ]),
        makeDay("Day 2 · Bench press", [
          { name: "Bench press", sets: "6", reps: "2-4" },
          { name: "Incline press", sets: "4", reps: "5-6" },
          { name: "Weighted dips", sets: "3", reps: "4-6" },
        ]),
        makeDay("Day 3 · Deadlift", [
          { name: "Deadlift", sets: "5", reps: "2-4" },
          { name: "Romanian deadlift", sets: "3", reps: "5-6" },
          { name: "Hip thrust", sets: "3", reps: "6-8" },
        ]),
        makeDay("Day 4 · Pull", [
          { name: "Weighted pull-ups", sets: "5", reps: "3-5" },
          { name: "Barbell row", sets: "4", reps: "4-6" },
          { name: "Face pulls", sets: "3", reps: "10-12" },
        ]),
        makeDay("Day 5 · Push", [
          { name: "Overhead press", sets: "5", reps: "3-5" },
          { name: "Dumbbell press", sets: "4", reps: "6-8" },
          { name: "Lateral raises", sets: "3", reps: "12-15" },
        ]),
      ],
    };
  }
  if (goal === "hypertrophy") {
    return {
      title: "5 days · Hypertrophy · Advanced",
      description: subtitle,
      days: [
        makeDay("Day 1 · Chest/Triceps", [
          { name: "Bench press", sets: "4", reps: "8-12" },
          { name: "Incline press", sets: "3", reps: "8-12" },
          { name: "Flyes", sets: "3", reps: "12-15" },
          { name: "Triceps extension", sets: "3", reps: "12-15" },
        ]),
        makeDay("Day 2 · Back/Biceps", [
          { name: "Pull-ups", sets: "4", reps: "8-10" },
          { name: "Barbell row", sets: "3", reps: "8-12" },
          { name: "Pullover", sets: "3", reps: "12-15" },
          { name: "Biceps curl", sets: "3", reps: "10-12" },
        ]),
        makeDay("Day 3 · Legs", [
          { name: "Back squat", sets: "4", reps: "8-12" },
          { name: "Romanian deadlift", sets: "3", reps: "8-12" },
          { name: "Leg press", sets: "3", reps: "10-12" },
          { name: "Calves", sets: "3", reps: "12-15" },
        ]),
        makeDay("Day 4 · Shoulders/Upper", [
          { name: "Overhead press", sets: "4", reps: "8-12" },
          { name: "Lateral raises", sets: "4", reps: "12-15" },
          { name: "Upright row", sets: "3", reps: "10-12" },
          { name: "Face pulls", sets: "3", reps: "12-15" },
        ]),
        makeDay("Day 5 · Full/Accessories", [
          { name: "Dumbbell bench press", sets: "3", reps: "10-12" },
          { name: "Machine row", sets: "3", reps: "10-12" },
          { name: "Lunges", sets: "3", reps: "10-12 ea" },
          { name: "Core", sets: "3", reps: "45-60s" },
        ]),
      ],
    };
  }
  // endurance
  return {
    title: "5 days · Endurance · Advanced",
    description: subtitle,
    days: [
      makeDay("Day 1", [
        { name: "Full circuit", sets: "4", reps: "12-15" },
        { name: "Core mix", sets: "4", reps: "45-60s" },
        { name: "Cardio (intervals)", sets: "20-25 min", reps: "Z3-Z4" },
      ]),
      makeDay("Day 2", [
        { name: "Legs endurance", sets: "4", reps: "12-15" },
        { name: "Calves", sets: "3", reps: "15-20" },
        { name: "Cardio (Z2-3)", sets: "25-30 min", reps: "Z2-Z3" },
      ]),
      makeDay("Day 3", [
        { name: "Upper endurance", sets: "4", reps: "12-15" },
        { name: "Face pulls", sets: "3", reps: "15-20" },
        { name: "Row ergometer", sets: "15-20 min", reps: "Z3" },
      ]),
      makeDay("Day 4", [
        { name: "Full-body circuit", sets: "4", reps: "12-15" },
        { name: "Core", sets: "3", reps: "45-60s" },
        { name: "Incline walk", sets: "25-30 min", reps: "Z2-Z3" },
      ]),
      makeDay("Day 5", [
        { name: "Mobility + technique", sets: "—", reps: "—" },
        { name: "Cardio (mixed)", sets: "20-30 min", reps: "Z2-Z3" },
        { name: "Stretching", sets: "5-10 min", reps: "—" },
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
      <Hero imageSrc={gymMan} onCtaClick={scrollToGenerator} />

      <section  ref={generatorRef}  className="relative overflow-hidden">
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

          {routine && (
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

