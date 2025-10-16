// api/generate-routine.js
import { GoogleGenerativeAI } from "@google/generative-ai";

// Rate limiting con una simple cache en memoria (limitado para serverless)
const requestCounts = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutos
  const maxRequests = 15;

  if (!requestCounts.has(ip)) {
    requestCounts.set(ip, []);
  }

  const timestamps = requestCounts.get(ip).filter((t) => now - t < windowMs);

  if (timestamps.length >= maxRequests) {
    return false;
  }

  timestamps.push(now);
  requestCounts.set(ip, timestamps);
  return true;
}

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

export default async function handler(req, res) {
  // CORS headers
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET,OPTIONS,PATCH,DELETE,POST,PUT"
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version"
  );

  // Handle OPTIONS request for CORS preflight
  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  // Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Rate limiting check
    const ip =
      req.headers["x-forwarded-for"] ||
      req.connection.remoteAddress ||
      "unknown";
    if (!checkRateLimit(ip)) {
      return res.status(429).json({
        error:
          "Too many requests from this IP, please try again in 15 minutes.",
      });
    }

    // Check if API key is configured
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) {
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
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    // Build the prompt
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

    res.status(200).json(routine);
  } catch (error) {
    console.error("Error generating routine:", error);
    res.status(500).json({
      error: "There was a problem generating the routine.",
      details:
        process.env.NODE_ENV !== "production" ? error.message : undefined,
    });
  }
}
