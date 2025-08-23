import { useState } from 'react';

export type Experience = 'principiante' | 'intermedio' | 'avanzado';
export type Goal = 'fuerza' | 'hipertrofia' | 'resistencia';

export interface FormData {
  edad: number;
  peso: number;
  experiencia: Experience;
  objetivo: Goal;
}

interface FormProps {
  onSubmit: (data: FormData) => void;
}

export default function Form({ onSubmit }: FormProps) {
  const [edad, setEdad] = useState<string>('');
  const [peso, setPeso] = useState<string>('');
  const [experiencia, setExperiencia] = useState<Experience>('principiante');
  const [objetivo, setObjetivo] = useState<Goal>('fuerza');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const edadNum = Number(edad);
    const pesoNum = Number(peso);

    if (!edad || !peso || Number.isNaN(edadNum) || Number.isNaN(pesoNum) || edadNum <= 0 || pesoNum <= 0) {
      return;
    }

    onSubmit({
      edad: edadNum,
      peso: pesoNum,
      experiencia,
      objetivo,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full bg-white/70 backdrop-blur rounded-xl shadow p-6 border border-slate-200"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col">
          <label htmlFor="edad" className="text-sm font-medium text-slate-700 mb-1">Edad</label>
          <input
            id="edad"
            type="number"
            min={1}
            value={edad}
            onChange={(e) => setEdad(e.target.value)}
            className="rounded-lg border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 px-3 py-2"
            placeholder="Ej: 28"
            required
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="peso" className="text-sm font-medium text-slate-700 mb-1">Peso (kg)</label>
          <input
            id="peso"
            type="number"
            min={1}
            value={peso}
            onChange={(e) => setPeso(e.target.value)}
            className="rounded-lg border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 px-3 py-2"
            placeholder="Ej: 70"
            required
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="experiencia" className="text-sm font-medium text-slate-700 mb-1">Experiencia</label>
          <select
            id="experiencia"
            value={experiencia}
            onChange={(e) => setExperiencia(e.target.value as Experience)}
            className="rounded-lg border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 px-3 py-2"
          >
            <option value="principiante">Principiante</option>
            <option value="intermedio">Intermedio</option>
            <option value="avanzado">Avanzado</option>
          </select>
        </div>

        <div className="flex flex-col">
          <label htmlFor="objetivo" className="text-sm font-medium text-slate-700 mb-1">Objetivo</label>
          <select
            id="objetivo"
            value={objetivo}
            onChange={(e) => setObjetivo(e.target.value as Goal)}
            className="rounded-lg border-slate-300 focus:border-indigo-500 focus:ring-indigo-500 px-3 py-2"
          >
            <option value="fuerza">Fuerza</option>
            <option value="hipertrofia">Hipertrofia</option>
            <option value="resistencia">Resistencia</option>
          </select>
        </div>
      </div>

      <div className="text-center mt-6 ">
        <button
          type="submit"
          className="w-full md:w-auto px-5 py-2.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition"
        >
          Generar rutina
        </button>
      </div>
    </form>
  );
}


