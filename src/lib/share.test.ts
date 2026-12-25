import { describe, expect, it } from "vitest";
import { decodeShareHash, encodeShareHash, isShareHash, type SharedRoutine } from "./share";

const shared: SharedRoutine = {
  language: "es",
  routine: {
    title: "Plan de fuerza ¡para vos!",
    description: "Sin saltos, por la lesión de rodilla.",
    days: [
      {
        day: "Día 1 - Pecho y Tríceps",
        exercises: [{ name: "Press de banca plano", sets: "4", reps: "8-12" }],
      },
    ],
  },
};

describe("share links", () => {
  it("carry the routine and its language", async () => {
    const hash = await encodeShareHash(shared);

    expect(isShareHash(hash)).toBe(true);
    await expect(decodeShareHash(hash)).resolves.toEqual(shared);
  });

  it("only use characters that are safe in a link", async () => {
    await expect(encodeShareHash(shared)).resolves.toMatch(/^#r=[\w-]+$/);
  });

  it("leave out everything that is not the routine", async () => {
    const entry = { ...shared, createdAt: 1, request: { age: 30, observations: "knee" } };

    await expect(encodeShareHash(entry)).resolves.toBe(await encodeShareHash(shared));
  });

  it("stay short enough for a message", async () => {
    const names = ["Sentadilla", "Peso muerto", "Remo con barra", "Press militar", "Dominadas", "Plancha"];
    const day = (n: number) => ({
      day: `Día ${n} - Cuerpo completo`,
      exercises: names.map((name, i) => ({ name: `${name} ${n}`, sets: "4", reps: `${i + 6}-12` })),
    });
    const routine = { ...shared.routine, days: [1, 2, 3, 4, 5, 6, 7].map(day) };

    expect((await encodeShareHash({ language: "es", routine })).length).toBeLessThan(2000);
  });

  it("give nothing when they are cut, changed or something else", async () => {
    const hash = await encodeShareHash(shared);

    await expect(decodeShareHash(hash.slice(0, -10))).resolves.toBeNull();
    await expect(decodeShareHash("#r=not*base64")).resolves.toBeNull();
    await expect(decodeShareHash("#r=")).resolves.toBeNull();
    await expect(decodeShareHash("#saved")).resolves.toBeNull();
    await expect(decodeShareHash(`#r=${"A".repeat(20_000)}`)).resolves.toBeNull();
  });

  it("give nothing when the content is not a routine in a known language", async () => {
    const pack = (value: unknown) => encodeShareHash(value as SharedRoutine);

    await expect(decodeShareHash(await pack({ ...shared, language: "fr" }))).resolves.toBeNull();
    await expect(decodeShareHash(await pack({ ...shared, routine: {} }))).resolves.toBeNull();
  });
});
