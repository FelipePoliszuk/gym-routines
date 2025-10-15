// server/index.js

import express from "express";
import cors from "cors";
import "dotenv/config";
import { GoogleGenerativeAI } from "@google/generative-ai";
import rateLimit from "express-rate-limit";

const app = express();
app.use(express.json());
app.use(cors());

// --- SECURITY LAYER ---
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: "Too many requests from this IP, please try again in 15 minutes.",
  standardHeaders: true,
  legacyHeaders: false,
});

// Extract API Key from environment variables
const rawKey = (process.env.GOOGLE_API_KEY || "").trim();
if (!rawKey) {
  console.error("ERROR: GOOGLE_API_KEY not found in environment variables.");
}
const genAI = new GoogleGenerativeAI(rawKey);
const isDev = process.env.NODE_ENV !== "production";
const MODEL_NAME = "gemini-2.5-flash";

// --- HELPER FUNCTIONS ---
function validateRoutineInput(data) {
  const { age, weight, experience, goal, genre, daysPerWeek } = data;

  if (!age || !weight || !experience || !goal || !genre || !daysPerWeek) {
    return { valid: false, error: "Missing required fields" };
  }

  if (typeof age !== "number" || age < 1 || age > 120) {
    return { valid: false, error: "Invalid age value" };
  }

  if (typeof weight !== "number" || weight < 1 || weight > 500) {
    return { valid: false, error: "Invalid weight value" };
  }

  if (typeof daysPerWeek !== "number" || daysPerWeek < 1 || daysPerWeek > 7) {
    return {
      valid: false,
      error: "Invalid daysPerWeek value (must be between 1 and 7)",
    };
  }

  if (!["beginner", "intermediate", "advanced"].includes(experience)) {
    return { valid: false, error: "Invalid experience level" };
  }

  if (!["strength", "hypertrophy", "endurance"].includes(goal)) {
    return { valid: false, error: "Invalid goal" };
  }

  if (!["male", "female", "other"].includes(genre)) {
    return { valid: false, error: "Invalid genre" };
  }

  return { valid: true };
}

function buildPrompt(userData) {
  const { age, weight, experience, goal, genre, daysPerWeek, observations } =
    userData;

  let prompt = `
    Create a detailed gym routine for a person with the following characteristics:
    - Age: ${age} years
    - Weight: ${weight} kg
    - Gender: ${genre}
    - Gym experience: ${experience}
    - Main goal: ${goal}
    - Available days per week: ${daysPerWeek}
  `;

  if (observations && observations.trim()) {
    prompt += `
    
    ⚠️ VERY IMPORTANT OBSERVATIONS - YOU MUST ADAPT THE ROUTINE ACCORDING TO THESE INSTRUCTIONS:
    ${observations}
    
    CRITICAL INSTRUCTIONS:
    - You MUST carefully read the above observations
    - AVOID exercises that could aggravate the mentioned injuries or conditions
    - SUBSTITUTE dangerous exercises with safe alternatives
    - ADAPT the volume and intensity according to the user's limitations
    - INCLUDE rehabilitation or strengthening exercises if relevant
    - Mention in the routine description that it has been adapted according to the observations
    `;
  }

  prompt += `

    IMPORTANT: The routine must be designed for exactly ${daysPerWeek} days per week.
    
    Your response MUST be only a valid JSON object, without any additional text or formatting.
    The JSON must follow this exact structure:
    {
      "title": "A descriptive title for the routine",
      "description": "A summary of the user's profile and goal (mention adaptations if there are observations)",
      "days": [
        {
          "day": "Day 1 - Focus on Chest and Triceps",
          "exercises": [
            { "name": "Flat bench press", "sets": "4", "reps": "8-12" },
            { "name": "Parallel bar dips", "sets": "3", "reps": "To failure" }
          ]
        }
      ]
    }
  `;

  return prompt;
}

// Health endpoint
app.get("/health", (req, res) => {
  res.json({ ok: true, hasKey: Boolean(rawKey), keyLen: rawKey.length });
});

// Current config endpoint (active model)
app.get("/config", (req, res) => {
  res.json({ model: MODEL_NAME });
});

// Apply rate limiter to the routine generation endpoint
app.post("/api/generate-routine", limiter, async (req, res) => {
  try {
    // Check if API key is configured
    if (!rawKey) {
      return res
        .status(500)
        .json({ error: "Server does not have an API key configured." });
    }

    // Validate input data
    const validation = validateRoutineInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    // Get the generative model
    const model = genAI.getGenerativeModel({
      model: MODEL_NAME,
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    // Build the prompt using the helper function
    const prompt = buildPrompt(req.body);

    // Generate content with AI
    const result = await model.generateContent(prompt);
    const response = result.response;
    const routineText = response.text();

    // Parse the JSON response
    let routine;
    try {
      routine = JSON.parse(routineText);
    } catch (e) {
      const match = routineText.match(/\{[\s\S]*\}/);
      if (!match) {
        console.error("AI response did not contain valid JSON:", routineText);
        throw new Error("Invalid AI response");
      }
      routine = JSON.parse(match[0]);
    }

    res.json(routine);
  } catch (error) {
    console.error("Error generating routine:", error);
    res.status(500).json({
      error: "There was a problem generating the routine.",
      ...(isDev ? { details: error && (error.message || String(error)) } : {}),
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT} · model: ${MODEL_NAME}`);
});
