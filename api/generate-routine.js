import { GoogleGenerativeAI } from "@google/generative-ai";
import { createRateLimiter } from "./_lib/rate-limit.js";
import {
  buildPrompt,
  parseRoutine,
  validateRoutineInput,
} from "./_lib/routine.js";

const MODEL_NAME = "gemini-2.5-flash";

// 15 requests per IP every 15 minutes.
const isRateLimited = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 15,
});

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  const value = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const firstIp = (value ?? "").split(",")[0].trim();
  return firstIp || req.socket?.remoteAddress || "unknown";
}

// The app calls this endpoint from its own domain, so it sends no CORS
// headers: browsers do not let other sites use it.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  if (isRateLimited(getClientIp(req))) {
    return res
      .status(429)
      .json({ error: "Too many requests. Please try again in 15 minutes." });
  }

  const apiKey = process.env.GOOGLE_API_KEY?.trim();
  if (!apiKey) {
    console.error("GOOGLE_API_KEY is not set.");
    return res
      .status(500)
      .json({ error: "The server is not configured to generate routines." });
  }

  let body;
  try {
    // Vercel parses the JSON body when it is read and throws if it is malformed.
    body = req.body;
  } catch {
    return res
      .status(400)
      .json({ error: "The request body must be valid JSON." });
  }

  const input = validateRoutineInput(body);
  if (!input.ok) {
    return res.status(400).json({ error: input.error });
  }

  try {
    const model = new GoogleGenerativeAI(apiKey).getGenerativeModel({
      model: MODEL_NAME,
      generationConfig: { responseMimeType: "application/json" },
    });
    const result = await model.generateContent(buildPrompt(input.value));
    const routine = parseRoutine(result.response.text());

    if (!routine) {
      console.error("The AI response does not match the routine format.");
      return res.status(502).json({
        error: "The AI returned an unexpected response. Please try again.",
      });
    }

    return res.status(200).json(routine);
  } catch (error) {
    console.error("Error generating routine:", error);
    return res.status(502).json({
      error: "There was a problem generating the routine. Please try again.",
    });
  }
}
