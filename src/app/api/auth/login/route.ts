import bcrypt from "bcryptjs";
import { loginSchema } from "@/lib/validation/schemas";
import { findUserByEmail, toPublicUser } from "@/lib/database/repositories/users";
import { ensureSeeded } from "@/lib/database/seed";
import { setSessionCookie } from "@/lib/auth/session";
import { clientKey, rateLimit } from "@/lib/auth/rateLimit";
import {
  badRequest,
  fail,
  ok,
  readJson,
  serverError,
  tooMany,
  zodFieldErrors,
} from "@/lib/api/respond";

export async function POST(req: Request) {
  try {
    ensureSeeded();
    const rl = rateLimit(clientKey(req, "login"), {
      limit: 20,
      windowMs: 15 * 60_000,
    });
    if (!rl.allowed) return tooMany(rl.retryAfterSec);

    const body = await readJson(req);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest("Please fix the highlighted fields", zodFieldErrors(parsed.error));
    }

    const user = findUserByEmail(parsed.data.email);
    const valid =
      user && (await bcrypt.compare(parsed.data.password, user.passwordHash));
    if (!valid) {
      return fail(401, "INVALID_CREDENTIALS", "Incorrect email or password");
    }

    await setSessionCookie({ sub: user.id, role: user.role });
    return ok({ user: toPublicUser(user) });
  } catch (error) {
    return serverError(error);
  }
}
