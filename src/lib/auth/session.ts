import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { findUserById, toPublicUser } from "@/lib/database/repositories/users";
import type { User } from "@/types";

/**
 * Stateless session handling: a signed JWT stored in an httpOnly cookie.
 * Passwords are hashed with bcrypt (see auth API routes); this module never
 * touches raw passwords.
 */

const COOKIE_NAME = "apex_session";
const SESSION_DAYS = 7;

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production" && process.env.AUTH_SECRET_REQUIRED === "1") {
      throw new Error("AUTH_SECRET must be set in production");
    }
    // Deterministic dev fallback — never use in a real deployment.
    return new TextEncoder().encode("apex-dev-secret-change-me-in-production");
  }
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  sub: string; // user id
  role: "USER" | "ADMIN";
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(getSecret());
}

export async function verifySessionToken(
  token: string,
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (!payload.sub) return null;
    return { sub: payload.sub, role: (payload.role as "USER" | "ADMIN") ?? "USER" };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await createSessionToken(payload);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
}

/** Reads + verifies the session cookie. Returns null when not signed in. */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

/** Loads the full user for the current session (fresh from the database). */
export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession();
  if (!session) return null;
  const user = findUserById(session.sub);
  return user ? toPublicUser(user) : null;
}

/** Server-side admin check — role is re-read from the database, not the token. */
export async function requireAdmin(): Promise<User | null> {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") return null;
  return user;
}
