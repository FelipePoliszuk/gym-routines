import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./rate-limit.js";

describe("createRateLimiter", () => {
  it("limits each key separately", () => {
    const isRateLimited = createRateLimiter({ windowMs: 1000, maxRequests: 2 });

    expect(isRateLimited("a", 0)).toBe(false);
    expect(isRateLimited("a", 100)).toBe(false);
    expect(isRateLimited("a", 200)).toBe(true);
    expect(isRateLimited("b", 200)).toBe(false);
  });

  it("lets requests through again once old ones leave the window", () => {
    const isRateLimited = createRateLimiter({ windowMs: 1000, maxRequests: 2 });

    isRateLimited("a", 0);
    isRateLimited("a", 100);
    expect(isRateLimited("a", 999)).toBe(true);
    // The request made at 0 is now outside the window.
    expect(isRateLimited("a", 1000)).toBe(false);
  });
});
