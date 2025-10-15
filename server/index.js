// server/index.js

import express from "express";
import cors from "cors";
import "dotenv/config";
import { GoogleGenerativeAI } from "@google/generative-ai";
import rateLimit from "express-rate-limit"; // Asegúrate de que esta línea esté presente

const app = express();
app.use(express.json());
app.use(cors());

// --- CAPA DE SEGURIDAD ---
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message:
    "Demasiadas peticiones desde esta IP, por favor intenta de nuevo en 15 minutos.",
  standardHeaders: true,
  legacyHeaders: false,
});

// Extraemos la API Key de las variables de entorno.
const rawKey = (process.env.GOOGLE_API_KEY || "").trim();
if (!rawKey) {
  console.error(
    "ERROR: No se encontró la GOOGLE_API_KEY en las variables de entorno."
  );
}
const genAI = new GoogleGenerativeAI(rawKey);
const isDev = process.env.NODE_ENV !== "production";
const MODEL_NAME = "gemini-2.5-flash";

// Endpoint de salud
app.get("/health", (req, res) => {
  res.json({ ok: true, hasKey: Boolean(rawKey), keyLen: rawKey.length });
});
// Config actual (modelo activo)
app.get("/config", (req, res) => {
  res.json({ model: MODEL_NAME });
});

// Aplicamos el limitador a la ruta que genera la rutina.
app.post("/api/generate-routine", limiter, async (req, res) => {
  try {
    if (!rawKey) {
      return res
        .status(500)
        .json({ error: "El servidor no tiene configurada una API key." });
    }
    const { age, weight, experience, goal, genre, daysPerWeek, observations } =
      req.body;

    const model = genAI.getGenerativeModel({
      model: MODEL_NAME,
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const genreText =
      genre === "male" ? "masculino" : genre === "female" ? "femenino" : "otro";
    const experienceText =
      experience === "beginner"
        ? "principiante"
        : experience === "intermediate"
        ? "intermedio"
        : "avanzado";
    const goalText =
      goal === "strength"
        ? "fuerza"
        : goal === "hypertrophy"
        ? "hipertrofia"
        : "resistencia";

    let prompt = `
      Crea una rutina de gimnasio detallada para una persona con las siguientes características:
      - Edad: ${age} años
      - Peso: ${weight} kg
      - Género: ${genreText}
      - Experiencia en el gimnasio: ${experienceText}
      - Objetivo principal: ${goalText}
      - Días disponibles por semana: ${daysPerWeek}
    `;

    if (observations && observations.trim()) {
      prompt += `
      
      ⚠️ OBSERVACIONES MUY IMPORTANTES - DEBES ADAPTAR LA RUTINA SEGÚN ESTAS INDICACIONES:
      ${observations}
      
      INSTRUCCIONES CRÍTICAS:
      - DEBES leer cuidadosamente las observaciones anteriores
      - EVITA ejercicios que puedan agravar las lesiones o condiciones mencionadas
      - SUSTITUYE ejercicios peligrosos por alternativas seguras
      - ADAPTA el volumen y la intensidad según las limitaciones del usuario
      - INCLUYE ejercicios de rehabilitación o fortalecimiento si es pertinente
      - Menciona en la descripción de la rutina que ha sido adaptada según las observaciones
      `;
    }

    prompt += `

      IMPORTANTE: La rutina debe estar diseñada para exactamente ${daysPerWeek} días por semana.
      
      Tu respuesta DEBE ser únicamente un objeto JSON válido, sin ningún texto o formato adicional.
      El JSON debe seguir esta estructura exacta:
      {
        "title": "Un título descriptivo para la rutina",
        "description": "Un resumen del perfil y objetivo del usuario (menciona las adaptaciones si hay observaciones)",
        "days": [
          {
            "day": "Día 1 - Enfoque en Pecho y Tríceps",
            "exercises": [
              { "name": "Press de banca plano", "sets": "4", "reps": "8-12" },
              { "name": "Fondos en paralelas", "sets": "3", "reps": "Al fallo" }
            ]
          }
        ]
      }
    `;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const routineText = response.text();

    // Tu lógica para parsear el JSON es muy buena, la conservamos
    let routine;
    try {
      routine = JSON.parse(routineText);
    } catch (e) {
      const match = routineText.match(/\{[\s\S]*\}/);
      if (!match) {
        console.error(
          "La respuesta de la IA no contenía un JSON válido:",
          routineText
        );
        throw new Error("Respuesta inválida de la IA");
      }
      routine = JSON.parse(match[0]);
    }

    res.json(routine);
  } catch (error) {
    console.error("Error al generar la rutina:", error);
    res.status(500).json({
      error: "Hubo un problema al generar la rutina.",
      ...(isDev ? { details: error && (error.message || String(error)) } : {}),
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(
    `Servidor escuchando en el puerto ${PORT} · modelo: ${MODEL_NAME}`
  );
});
