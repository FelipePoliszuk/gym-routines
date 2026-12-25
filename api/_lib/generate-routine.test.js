// Tests for api/generate-routine.js. They live in _lib because Vercel turns
// every other file in api/ into a function.
import { ApiError } from "@google/genai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import handler from "../generate-routine.js";
import { DEFAULT_MODEL, generateRoutine } from "./gemini.js";

vi.mock("./gemini.js", async (importOriginal) => ({
  ...(await importOriginal()),
  generateRoutine: vi.fn(),
}));

const validBody = {
  age: 30,
  weight: 75,
  experience: "beginner",
  goal: "strength",
  gender: "male",
  daysPerWeek: 3,
};

const routine = {
  title: "Plan",
  description: "Desc",
  days: [
    { day: "Day 1", exercises: [{ name: "Squat", sets: "4", reps: "8-12" }] },
  ],
};

// Each call gets its own IP so the rate limiter does not interfere, unless
// the test passes one.
let ipCount = 0;

async function callHandler({ method = "POST", body, ip, malformedBody = false } = {}) {
  const req = {
    method,
    headers: { "x-forwarded-for": ip ?? `192.0.2.${++ipCount}` },
    socket: {},
  };
  Object.defineProperty(req, "body", {
    get() {
      if (malformedBody) throw new SyntaxError("Unexpected token");
      return body;
    },
  });

  const res = {
    statusCode: 200,
    headers: {},
    body: undefined,
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  };

  await handler(req, res);
  return res;
}

beforeEach(() => {
  vi.stubEnv("GOOGLE_API_KEY", "test-key");
  vi.stubEnv("GEMINI_MODEL", "");
  vi.mocked(generateRoutine).mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("POST /api/generate-routine", () => {
  it("returns the generated routine", async () => {
    vi.mocked(generateRoutine).mockResolvedValue(routine);

    const res = await callHandler({ body: validBody });

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(routine);
    expect(generateRoutine).toHaveBeenCalledWith(
      { ...validBody, observations: "", language: "en" },
      { apiKey: "test-key", model: DEFAULT_MODEL }
    );
  });

  it("asks for the routine in the requested language", async () => {
    vi.mocked(generateRoutine).mockResolvedValue(routine);

    await callHandler({ body: { ...validBody, language: "es" } });

    expect(generateRoutine).toHaveBeenCalledWith(
      expect.objectContaining({ language: "es" }),
      expect.anything()
    );
  });

  it("uses GEMINI_MODEL when it is set", async () => {
    vi.stubEnv("GEMINI_MODEL", "gemini-test");
    vi.mocked(generateRoutine).mockResolvedValue(routine);

    await callHandler({ body: validBody });

    expect(generateRoutine).toHaveBeenCalledWith(expect.anything(), {
      apiKey: "test-key",
      model: "gemini-test",
    });
  });

  it("sends no CORS headers", async () => {
    vi.mocked(generateRoutine).mockResolvedValue(routine);

    const res = await callHandler({ body: validBody });

    expect(Object.keys(res.headers).filter((h) => h.startsWith("access-control-"))).toEqual(
      []
    );
  });

  it("only accepts POST", async () => {
    const res = await callHandler({ method: "GET" });

    expect(res.statusCode).toBe(405);
    expect(res.headers.allow).toBe("POST");
  });

  it("rejects invalid input without calling Gemini", async () => {
    const res = await callHandler({ body: { ...validBody, observations: 123 } });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/observations/i);
    expect(generateRoutine).not.toHaveBeenCalled();
  });

  it("rejects a malformed JSON body", async () => {
    const res = await callHandler({ malformedBody: true });

    expect(res.statusCode).toBe(400);
  });

  it("fails clearly when the API key is missing", async () => {
    vi.stubEnv("GOOGLE_API_KEY", "");

    const res = await callHandler({ body: validBody });

    expect(res.statusCode).toBe(500);
    expect(res.body.error).toMatch(/not configured/);
  });

  it("returns 502 when the AI response has the wrong format", async () => {
    vi.mocked(generateRoutine).mockResolvedValue(null);

    const res = await callHandler({ body: validBody });

    expect(res.statusCode).toBe(502);
  });

  it("returns 503 when Gemini is out of quota", async () => {
    vi.mocked(generateRoutine).mockRejectedValue(
      new ApiError({ message: "Quota exceeded", status: 429 })
    );

    const res = await callHandler({ body: validBody });

    expect(res.statusCode).toBe(503);
  });

  it("returns 502 when the Gemini call fails", async () => {
    vi.mocked(generateRoutine).mockRejectedValue(new Error("network down"));

    const res = await callHandler({ body: validBody });

    expect(res.statusCode).toBe(502);
  });

  it("allows 15 requests per IP every 15 minutes", async () => {
    vi.mocked(generateRoutine).mockResolvedValue(routine);

    for (let i = 0; i < 15; i++) {
      const res = await callHandler({ body: validBody, ip: "198.51.100.1" });
      expect(res.statusCode).toBe(200);
    }

    const blocked = await callHandler({ body: validBody, ip: "198.51.100.1" });
    expect(blocked.statusCode).toBe(429);

    const otherIp = await callHandler({ body: validBody, ip: "198.51.100.2" });
    expect(otherIp.statusCode).toBe(200);
  });
});
