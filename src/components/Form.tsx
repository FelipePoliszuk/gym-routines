import { useState } from "react";
import {
  LIMITS,
  type Experience,
  type Gender,
  type Goal,
  type RoutineRequest,
} from "../lib/routine";

interface FormProps {
  onSubmit: (request: RoutineRequest) => void;
  isSubmitting?: boolean;
}

const isInRange = (value: number, { min, max }: { min: number; max: number }) =>
  Number.isFinite(value) && value >= min && value <= max;

export default function Form({ onSubmit, isSubmitting = false }: FormProps) {
  const [age, setAge] = useState<string>("");
  const [weight, setWeight] = useState<string>("");
  const [experience, setExperience] = useState<Experience>("beginner");
  const [goal, setGoal] = useState<Goal>("strength");
  const [gender, setGender] = useState<Gender>("male");
  const [daysPerWeek, setDaysPerWeek] = useState<string>("3");
  const [observations, setObservations] = useState<string>("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    // The inputs' min, max and step attributes already block invalid values.
    const ageNum = Number(age);
    const weightNum = Number(weight);
    const daysNum = Number(daysPerWeek);

    if (
      !isInRange(ageNum, LIMITS.age) ||
      !isInRange(weightNum, LIMITS.weight) ||
      !Number.isInteger(daysNum) ||
      !isInRange(daysNum, LIMITS.daysPerWeek)
    ) {
      return;
    }

    onSubmit({
      age: ageNum,
      weight: weightNum,
      experience,
      goal,
      gender,
      daysPerWeek: daysNum,
      observations: observations.trim(),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="form-title"
      className="rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-black/5 sm:p-8"
    >
      <h2 id="form-title" className="text-xl font-semibold text-neutral-900">
        Create your routine
      </h2>
      <p className="mt-1 text-sm text-neutral-500">It takes less than a minute.</p>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col">
          <label
            htmlFor="age"
            className="text-sm font-medium text-slate-700 mb-1"
          >
            Age
          </label>
          <input
            id="age"
            type="number"
            min={LIMITS.age.min}
            max={LIMITS.age.max}
            step={1}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="rounded-lg border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 px-3 py-2"
            placeholder="e.g., 28"
            required
          />
        </div>

        <div className="flex flex-col">
          <label
            htmlFor="weight"
            className="text-sm font-medium text-slate-700 mb-1"
          >
            Weight (kg)
          </label>
          <input
            id="weight"
            type="number"
            min={LIMITS.weight.min}
            max={LIMITS.weight.max}
            step={0.1}
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="rounded-lg border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 px-3 py-2"
            placeholder="e.g., 70"
            required
          />
        </div>

        <div className="flex flex-col">
          <label
            htmlFor="gender"
            className="text-sm font-medium text-slate-700 mb-1"
          >
            Gender
          </label>
          <select
            id="gender"
            value={gender}
            onChange={(e) => setGender(e.target.value as Gender)}
            className="rounded-lg border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 px-3 py-2"
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="flex flex-col">
          <label
            htmlFor="experience"
            className="text-sm font-medium text-slate-700 mb-1"
          >
            Experience
          </label>
          <select
            id="experience"
            value={experience}
            onChange={(e) => setExperience(e.target.value as Experience)}
            className="rounded-lg border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 px-3 py-2"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>

        <div className="flex flex-col">
          <label
            htmlFor="goal"
            className="text-sm font-medium text-slate-700 mb-1"
          >
            Goal
          </label>
          <select
            id="goal"
            value={goal}
            onChange={(e) => setGoal(e.target.value as Goal)}
            className="rounded-lg border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 px-3 py-2"
          >
            <option value="strength">Strength</option>
            <option value="hypertrophy">Hypertrophy</option>
            <option value="endurance">Endurance</option>
          </select>
        </div>

        <div className="flex flex-col">
          <label
            htmlFor="daysPerWeek"
            className="text-sm font-medium text-slate-700 mb-1"
          >
            Days per week you plan to train
          </label>
          <input
            id="daysPerWeek"
            type="number"
            min={LIMITS.daysPerWeek.min}
            max={LIMITS.daysPerWeek.max}
            step={1}
            value={daysPerWeek}
            onChange={(e) => setDaysPerWeek(e.target.value)}
            className="rounded-lg border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 px-3 py-2"
            placeholder="e.g., 3"
            required
          />
        </div>
      </div>

      <div className="mt-4">
        <label
          htmlFor="observations"
          className="text-sm font-medium text-slate-700 mb-1 block"
        >
          Observations
        </label>
        <textarea
          id="observations"
          value={observations}
          onChange={(e) => setObservations(e.target.value)}
          maxLength={LIMITS.observationsMaxLength}
          aria-describedby="observations-count"
          className="w-full rounded-lg border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 px-3 py-2"
          placeholder="E.g.: I have a knee injury, back problems, etc."
          rows={4}
        />
        <p id="observations-count" className="text-xs text-slate-500 text-right">
          {observations.length}/{LIMITS.observationsMaxLength}
        </p>
      </div>

      <div className="text-center mt-6 ">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full md:w-auto px-5 py-2.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Generating..." : "Generate routine"}
        </button>
      </div>
    </form>
  );
}
