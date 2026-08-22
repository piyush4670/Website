import { NextResponse } from "next/server";
import { ZodError } from "zod";
import type { ApiFailure, ApiSuccess } from "@/types";

/** Consistent JSON envelope for every API route. */

export function ok<T>(data: T, status = 200): NextResponse<ApiSuccess<T>> {
  return NextResponse.json({ ok: true as const, data }, { status });
}

export function fail(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>,
): NextResponse<ApiFailure> {
  return NextResponse.json(
    { ok: false as const, error: { code, message, ...(fields ? { fields } : {}) } },
    { status },
  );
}

export const badRequest = (message = "Invalid request", fields?: Record<string, string>) =>
  fail(400, "BAD_REQUEST", message, fields);
export const unauthorized = (message = "Please sign in to continue") =>
  fail(401, "UNAUTHORIZED", message);
export const forbidden = (message = "You do not have access to this resource") =>
  fail(403, "FORBIDDEN", message);
export const notFound = (message = "Not found") => fail(404, "NOT_FOUND", message);
export const conflict = (message = "Conflict") => fail(409, "CONFLICT", message);
export const tooMany = (retryAfterSec: number) =>
  fail(429, "RATE_LIMITED", `Too many requests. Try again in ${retryAfterSec}s.`);

/** Never leaks internals: logs server-side, returns a generic message. */
export function serverError(error: unknown) {
  console.error("[api] internal error:", error);
  return fail(500, "INTERNAL", "Something went wrong. Please try again.");
}

export function zodFieldErrors(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}

export async function readJson(req: Request): Promise<unknown | null> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}
