export type Exercise = { name: string; sets: string; reps: string };
export type RoutineDay = { day: string; exercises: Exercise[] };
export type Routine = { title: string; description: string; days: RoutineDay[] };

interface RoutineCardProps {
  routine: Routine;  
}

export default function RoutineCard({ routine }: RoutineCardProps) {
  return (
    <div className="w-full bg-white rounded-xl shadow p-6 border border-slate-200">
      <div className="mb-4">
        <h3 className="text-xl font-semibold text-slate-900">{routine.title}</h3>
        <p className="text-slate-600 mt-1">{routine.description}</p>
      </div>

      <div className="space-y-5">
        {routine.days.map((d) => (
          <div key={d.day} className="rounded-lg bg-slate-50 p-4 border border-slate-200">
            <h4 className="font-medium text-slate-800 mb-2">{d.day}</h4>
            <ul className="space-y-2">
              {d.exercises.map((ex, idx) => (
                <li key={idx} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border">
                  <span className="text-slate-800">{ex.name}</span>
                  <span className="text-sm text-slate-600">{ex.sets} x {ex.reps}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}


