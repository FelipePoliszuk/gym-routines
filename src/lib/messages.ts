import type { Experience, Gender, Goal, RoutineErrorCode } from "./routine";

export const LANGUAGES = ["en", "es"] as const;
export type Language = (typeof LANGUAGES)[number];

export const isLanguage = (value: unknown): value is Language =>
  LANGUAGES.includes(value as Language);

/** The first of the browser's languages that the app speaks, or English. */
export function matchLanguage(preferred: readonly string[]): Language {
  const codes = preferred.map((tag) => tag.toLowerCase().split("-")[0]);
  return codes.find(isLanguage) ?? "en";
}

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

const en = {
  pageTitle: "Gym Routines - Your gym routine, ready in seconds",
  header: {
    navigation: "Main",
    contact: "Contact",
    saved: "My routines",
    lightTheme: "Switch to light theme",
    darkTheme: "Switch to dark theme",
  },
  hero: {
    badge: "AI workout planner",
    title: "Your gym routine, ready in seconds",
    text: "Tell us about yourself and how often you can train. You get a weekly plan built around your goal, your level and any injuries.",
    highlights: ["Free, no sign-up", "Adapts to injuries", "Fits the days you can train"],
  },
  form: {
    title: "Create your routine",
    subtitle: "It takes less than a minute.",
    age: "Age",
    ageUnit: "years",
    agePlaceholder: "e.g. 28",
    weight: "Weight",
    weightPlaceholder: "e.g. 70",
    gender: "Gender",
    experience: "Experience",
    goal: "Goal",
    daysPerWeek: "Days per week",
    notes: "Injuries or notes",
    optional: "(optional)",
    notesPlaceholder: "E.g. knee injury, lower back pain, only dumbbells at home",
    submit: "Generate my routine",
    submitting: "Generating...",
  },
  genders: { male: "Male", female: "Female", other: "Other" } as Record<Gender, string>,
  experiences: {
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
  } as Record<Experience, string>,
  experienceHints: {
    beginner: "New to the gym or training for less than a year.",
    intermediate: "Training regularly for one to three years.",
    advanced: "More than three years of consistent training.",
  } as Record<Experience, string>,
  goals: {
    strength: "Strength",
    hypertrophy: "Hypertrophy",
    endurance: "Endurance",
  } as Record<Goal, string>,
  goalHints: {
    strength: "Lift heavier, with lower reps and longer rests.",
    hypertrophy: "Build muscle, with moderate reps and more volume.",
    endurance: "Last longer, with higher reps and short rests.",
  } as Record<Goal, string>,
  years: (count: number) => plural(count, "year", "years"),
  kilos: (weight: number) => `${weight} kg`,
  daysAWeek: (count: number) => `${plural(count, "day", "days")} a week`,
  routine: {
    section: "Routine",
    eyebrow: "Your routine",
    sharedEyebrow: "Shared routine",
    generating: "Generating your routine. This usually takes a few seconds.",
    answers: "Your answers",
    notes: "Your notes:",
    copy: "Copy",
    copied: "Routine copied to the clipboard.",
    copyFailed: "Could not copy the routine. Select the text and copy it instead.",
    share: "Share",
    linkCopied: "Link copied.",
    linkContents: "It includes the title, the description and the exercises, not your answers.",
    linkNotesWarning: "Check the description first: it may mention your notes.",
    linkFailed: "Could not copy the link. Copy the routine instead.",
    save: "Save",
    saved: "Saved in My routines.",
    saveFailed: "This browser did not let the app save the routine.",
    print: "Print or PDF",
    another: "Generate another",
    createYours: "Create your own",
    day: (number: number) => `Day ${number}`,
    sets: (sets: string) => `${sets} ${sets === "1" ? "set" : "sets"}`,
    reps: (reps: string) => `${reps} ${reps === "1" ? "rep" : "reps"}`,
  },
  errors: {
    title: "We couldn't generate your routine",
    retry: "Try again",
    badLinkTitle: "This link does not work",
    badLink: "It may be incomplete. Ask for it again, or create your own routine above.",
    messages: {
      network: "Could not reach the server. Check your connection and try again.",
      rateLimit: "Too many requests. Please try again in 15 minutes.",
      busy: "The AI service is busy right now. Please try again in a minute.",
      format: "The routine came back in an unexpected format. Please try again.",
      unknown: "There was a problem generating the routine. Please try again later.",
    } as Record<RoutineErrorCode, string>,
  },
  saved: {
    title: "My routines",
    subtitle: (max: number) => `Saved only in this browser, up to ${max}.`,
    remove: (title: string) => `Delete ${title}`,
    removed: (title: string) => `Deleted "${title}".`,
    undo: "Undo",
  },
  footer: { builtBy: "Built by", sourceCode: "Source code" },
};

export type Messages = typeof en;

const es: Messages = {
  pageTitle: "Gym Routines - Tu rutina de gimnasio, lista en segundos",
  header: {
    navigation: "Principal",
    contact: "Contacto",
    saved: "Mis rutinas",
    lightTheme: "Cambiar a tema claro",
    darkTheme: "Cambiar a tema oscuro",
  },
  hero: {
    badge: "Rutinas con IA",
    title: "Tu rutina de gimnasio, lista en segundos",
    text: "Contanos sobre vos y cuántos días podés entrenar. Recibís un plan semanal pensado para tu objetivo, tu nivel y tus lesiones, si tenés alguna.",
    highlights: ["Gratis, sin registro", "Se adapta a lesiones", "Según los días que podés entrenar"],
  },
  form: {
    title: "Armá tu rutina",
    subtitle: "Te lleva menos de un minuto.",
    age: "Edad",
    ageUnit: "años",
    agePlaceholder: "ej. 28",
    weight: "Peso",
    weightPlaceholder: "ej. 70",
    gender: "Género",
    experience: "Experiencia",
    goal: "Objetivo",
    daysPerWeek: "Días por semana",
    notes: "Lesiones o notas",
    optional: "(opcional)",
    notesPlaceholder: "Ej.: lesión de rodilla, dolor lumbar, solo mancuernas en casa",
    submit: "Generar mi rutina",
    submitting: "Generando...",
  },
  genders: { male: "Masculino", female: "Femenino", other: "Otro" },
  experiences: {
    beginner: "Principiante",
    intermediate: "Intermedio",
    advanced: "Avanzado",
  },
  experienceHints: {
    beginner: "Recién empezás o entrenás hace menos de un año.",
    intermediate: "Entrenás con regularidad hace uno a tres años.",
    advanced: "Más de tres años de entrenamiento constante.",
  },
  goals: { strength: "Fuerza", hypertrophy: "Hipertrofia", endurance: "Resistencia" },
  goalHints: {
    strength: "Levantar más peso, con menos repeticiones y descansos largos.",
    hypertrophy: "Ganar músculo, con repeticiones moderadas y más volumen.",
    endurance: "Aguantar más, con muchas repeticiones y descansos cortos.",
  },
  years: (count) => plural(count, "año", "años"),
  kilos: (weight) => `${String(weight).replace(".", ",")} kg`,
  daysAWeek: (count) => `${plural(count, "día", "días")} por semana`,
  routine: {
    section: "Rutina",
    eyebrow: "Tu rutina",
    sharedEyebrow: "Rutina compartida",
    generating: "Generando tu rutina. Suele tardar unos segundos.",
    answers: "Tus respuestas",
    notes: "Tus notas:",
    copy: "Copiar",
    copied: "Rutina copiada al portapapeles.",
    copyFailed: "No se pudo copiar la rutina. Seleccioná el texto y copialo a mano.",
    share: "Compartir",
    linkCopied: "Link copiado.",
    linkContents: "Incluye el título, la descripción y los ejercicios, no tus respuestas.",
    linkNotesWarning: "Revisá antes la descripción: puede mencionar tus notas.",
    linkFailed: "No se pudo copiar el link. Copiá la rutina en su lugar.",
    save: "Guardar",
    saved: "Guardada en Mis rutinas.",
    saveFailed: "El navegador no dejó guardar la rutina.",
    print: "Imprimir o PDF",
    another: "Generar otra",
    createYours: "Crear la mía",
    day: (number) => `Día ${number}`,
    sets: (sets) => `${sets} ${sets === "1" ? "serie" : "series"}`,
    reps: (reps) => `${reps} ${reps === "1" ? "repetición" : "repeticiones"}`,
  },
  errors: {
    title: "No pudimos generar tu rutina",
    retry: "Reintentar",
    badLinkTitle: "Este link no funciona",
    badLink: "Puede estar incompleto. Pedilo de nuevo, o armá tu propia rutina arriba.",
    messages: {
      network: "No se pudo conectar con el servidor. Revisá tu conexión y probá de nuevo.",
      rateLimit: "Demasiados pedidos. Probá de nuevo en 15 minutos.",
      busy: "El servicio de IA está ocupado. Probá de nuevo en un minuto.",
      format: "La rutina llegó con un formato inesperado. Probá de nuevo.",
      unknown: "Hubo un problema al generar la rutina. Probá de nuevo más tarde.",
    },
  },
  saved: {
    title: "Mis rutinas",
    subtitle: (max) => `Se guardan solo en este navegador, hasta ${max}.`,
    remove: (title) => `Borrar ${title}`,
    removed: (title) => `Se borró "${title}".`,
    undo: "Deshacer",
  },
  footer: { builtBy: "Hecho por", sourceCode: "Código fuente" },
};

export const MESSAGES: Record<Language, Messages> = { en, es };
