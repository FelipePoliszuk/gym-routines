import { useState, type Ref } from "react";
import ChoiceGroup from "./ChoiceGroup";
import { SpinnerIcon } from "./icons";
import {
  EXPERIENCE_LABELS,
  GENDER_LABELS,
  GOAL_LABELS,
  LIMITS,
  type Experience,
  type Gender,
  type Goal,
  type RoutineRequest,
} from "../lib/routine";

interface FormProps {
  onSubmit: (request: RoutineRequest) => void;
  isSubmitting?: boolean;
  ref?: Ref<HTMLFormElement>;
}

const toOptions = <T extends string>(labels: Record<T, string>) =>
  (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));

const GENDER_OPTIONS = toOptions(GENDER_LABELS);
const EXPERIENCE_OPTIONS = toOptions(EXPERIENCE_LABELS);
const GOAL_OPTIONS = toOptions(GOAL_LABELS);
const DAY_OPTIONS = Array.from({ length: LIMITS.daysPerWeek.max }, (_, i) => ({
  value: i + 1,
  label: String(i + 1),
}));

const EXPERIENCE_HINTS: Record<Experience, string> = {
  beginner: "New to the gym or training for less than a year.",
  intermediate: "Training regularly for one to three years.",
  advanced: "More than three years of consistent training.",
};

const GOAL_HINTS: Record<Goal, string> = {
  strength: "Lift heavier, with lower reps and longer rests.",
  hypertrophy: "Build muscle, with moderate reps and more volume.",
  endurance: "Last longer, with higher reps and short rests.",
};

const fieldClass =
  "block w-full rounded-lg border border-neutral-300 bg-white text-neutral-900 shadow-xs transition placeholder:text-neutral-400 hover:border-neutral-400 focus:border-indigo-600 focus:ring-3 focus:ring-indigo-600/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500";

const isInRange = (value: number, { min, max }: { min: number; max: number }) =>
  Number.isFinite(value) && value >= min && value <= max;

interface NumberFieldProps {
  id: string;
  label: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
  limits: { min: number; max: number };
  step: number;
  placeholder: string;
}

function NumberField({ id, label, unit, value, onChange, limits, step, placeholder }: NumberFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-neutral-800">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          type="number"
          inputMode={step < 1 ? "decimal" : "numeric"}
          min={limits.min}
          max={limits.max}
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required
          className={`${fieldClass} h-11 pr-14 pl-3 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
        />
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-neutral-500">
          {unit}
        </span>
      </div>
    </div>
  );
}

export default function Form({ onSubmit, isSubmitting = false, ref }: FormProps) {
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [gender, setGender] = useState<Gender>("male");
  const [experience, setExperience] = useState<Experience>("beginner");
  const [goal, setGoal] = useState<Goal>("strength");
  const [daysPerWeek, setDaysPerWeek] = useState(3);
  const [observations, setObservations] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    // The inputs' min, max and step attributes already block invalid values.
    const ageNum = Number(age);
    const weightNum = Number(weight);
    if (!isInRange(ageNum, LIMITS.age) || !isInRange(weightNum, LIMITS.weight)) return;

    onSubmit({
      age: ageNum,
      weight: weightNum,
      experience,
      goal,
      gender,
      daysPerWeek,
      observations: observations.trim(),
    });
  };

  return (
    <form
      ref={ref}
      onSubmit={handleSubmit}
      aria-labelledby="form-title"
      className="scroll-mt-4 rounded-2xl bg-white p-5 shadow-2xl ring-1 ring-black/5 sm:p-8"
    >
      <h2 id="form-title" className="text-xl font-semibold text-neutral-900">
        Create your routine
      </h2>
      <p className="mt-1 text-sm text-neutral-500">It takes less than a minute.</p>

      <fieldset disabled={isSubmitting} className="mt-6 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <NumberField
            id="age"
            label="Age"
            unit="years"
            value={age}
            onChange={setAge}
            limits={LIMITS.age}
            step={1}
            placeholder="e.g. 28"
          />
          <NumberField
            id="weight"
            label="Weight"
            unit="kg"
            value={weight}
            onChange={setWeight}
            limits={LIMITS.weight}
            step={0.1}
            placeholder="e.g. 70"
          />
        </div>

        <ChoiceGroup
          legend="Gender"
          name="gender"
          options={GENDER_OPTIONS}
          value={gender}
          onChange={setGender}
          columnsClassName="grid-cols-3"
        />
        <ChoiceGroup
          legend="Experience"
          name="experience"
          options={EXPERIENCE_OPTIONS}
          value={experience}
          onChange={setExperience}
          columnsClassName="grid-cols-3"
          hint={EXPERIENCE_HINTS[experience]}
        />
        <ChoiceGroup
          legend="Goal"
          name="goal"
          options={GOAL_OPTIONS}
          value={goal}
          onChange={setGoal}
          columnsClassName="grid-cols-3"
          hint={GOAL_HINTS[goal]}
        />
        <ChoiceGroup
          legend="Days per week"
          name="daysPerWeek"
          options={DAY_OPTIONS}
          value={daysPerWeek}
          onChange={setDaysPerWeek}
          columnsClassName="grid-cols-7"
        />

        <div>
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="observations" className="text-sm font-medium text-neutral-800">
              Injuries or notes <span className="font-normal text-neutral-500">(optional)</span>
            </label>
            <span id="observations-count" className="text-xs text-neutral-500 tabular-nums">
              {observations.length}/{LIMITS.observationsMaxLength}
            </span>
          </div>
          <textarea
            id="observations"
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            maxLength={LIMITS.observationsMaxLength}
            aria-describedby="observations-count"
            rows={3}
            placeholder="E.g. knee injury, lower back pain, only dumbbells at home"
            className={`${fieldClass} mt-2 resize-y px-3 py-2.5`}
          />
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-indigo-400"
      >
        {isSubmitting ? (
          <>
            <SpinnerIcon className="size-5 animate-spin" />
            Generating...
          </>
        ) : (
          "Generate my routine"
        )}
      </button>
    </form>
  );
}
