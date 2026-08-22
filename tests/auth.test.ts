import { describe, expect, it } from "vitest";
import bcrypt from "bcryptjs";
import { createSessionToken, verifySessionToken } from "@/lib/auth/session";
import { rateLimit } from "@/lib/auth/rateLimit";

describe("session tokens", () => {
  it("round-trips a valid token", async () => {
    const token = await createSessionToken({ sub: "user-1", role: "USER" });
    const payload = await verifySessionToken(token);
    expect(payload?.sub).toBe("user-1");
    expect(payload?.role).toBe("USER");
  });

  it("rejects tampered tokens", async () => {
    const token = await createSessionToken({ sub: "user-1", role: "USER" });
    const tampered = token.slice(0, -4) + "AAAA";
    expect(await verifySessionToken(tampered)).toBeNull();
  });

  it("rejects garbage", async () => {
    expect(await verifySessionToken("not-a-jwt")).toBeNull();
  });
});

describe("password hashing", () => {
  it("verifies correct password and rejects wrong one", async () => {
    const hash = await bcrypt.hash("correct horse", 4);
    expect(await bcrypt.compare("correct horse", hash)).toBe(true);
    expect(await bcrypt.compare("wrong", hash)).toBe(false);
  });
});

describe("rate limiter", () => {
  it("blocks after the limit within a window", () => {
    const key = `test:${Math.random()}`;
    for (let i = 0; i < 3; i++) {
      expect(rateLimit(key, { limit: 3, windowMs: 60_000 }).allowed).toBe(true);
    }
    const blocked = rateLimit(key, { limit: 3, windowMs: 60_000 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });
});
