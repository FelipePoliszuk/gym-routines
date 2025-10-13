import { useState } from "react";

export type Experience = "beginner" | "intermediate" | "advanced";
export type Goal = "strength" | "hypertrophy" | "endurance";

export interface FormData {
  age: number;
  weight: number;
  experience: Experience;
  goal: Goal;
}

interface FormProps {
  onSubmit: (data: FormData) => void;
}

export default function Form({ onSubmit }: FormProps) {
  const [age, setAge] = useState<string>("");
  const [weight, setWeight] = useState<string>("");
  const [experience, setExperience] = useState<Experience>("beginner");
  const [goal, setGoal] = useState<Goal>("strength");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ageNum = Number(age);
    const weightNum = Number(weight);

    if (
      !age ||
      !weight ||
      Number.isNaN(ageNum) ||
      Number.isNaN(weightNum) ||
      ageNum <= 0 ||
      weightNum <= 0
    ) {
      return;
    }

    onSubmit({
      age: ageNum,
      weight: weightNum,
      experience,
      goal,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full bg-white/70 backdrop-blur rounded-xl shadow p-6 border border-slate-200"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            min={1}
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
            min={1}
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="rounded-lg border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 px-3 py-2"
            placeholder="e.g., 70"
            required
          />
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
      </div>

      <div className="text-center mt-6 ">
        <button
          type="submit"
          className="w-full md:w-auto px-5 py-2.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition"
        >
          Generate routine
        </button>
      </div>
    </form>
  );
}
