import bcrypt from "bcryptjs";
import { registerSchema } from "@/lib/validation/schemas";
import { createUser, findUserByEmail } from "@/lib/database/repositories/users";
import { ensureSeeded } from "@/lib/database/seed";
import { setSessionCookie } from "@/lib/auth/session";
import { clientKey, rateLimit } from "@/lib/auth/rateLimit";
import {
  badRequest,
  conflict,
  ok,
  readJson,
  serverError,
  tooMany,
  zodFieldErrors,
} from "@/lib/api/respond";

export async function POST(req: Request) {
  try {
    ensureSeeded();
    const rl = rateLimit(clientKey(req, "register"), {
      limit: 10,
      windowMs: 15 * 60_000,
    });
    if (!rl.allowed) return tooMany(rl.retryAfterSec);

    const body = await readJson(req);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest("Please fix the highlighted fields", zodFieldErrors(parsed.error));
    }

    const { name, email, password } = parsed.data;
    if (findUserByEmail(email)) {
      return conflict("An account with this email already exists");
    }

    const user = createUser({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 10),
    });
    await setSessionCookie({ sub: user.id, role: user.role });
    return ok({ user }, 201);
  } catch (error) {
    return serverError(error);
  }
}
