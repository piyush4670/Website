import { requireAdmin } from "@/lib/auth/session";
import { carInputSchema } from "@/lib/validation/schemas";
import { createCar, getCarBySlug } from "@/lib/database/repositories/cars";
import { ensureSeeded } from "@/lib/database/seed";
import {
  badRequest,
  conflict,
  forbidden,
  ok,
  readJson,
  serverError,
  zodFieldErrors,
} from "@/lib/api/respond";

export async function POST(req: Request) {
  try {
    ensureSeeded();
    if (!(await requireAdmin())) return forbidden();
    const parsed = carInputSchema.safeParse(await readJson(req));
    if (!parsed.success) {
      return badRequest("Please fix the highlighted fields", zodFieldErrors(parsed.error));
    }
    if (getCarBySlug(parsed.data.slug)) {
      return conflict("A car with this slug already exists");
    }
    return ok(createCar(parsed.data), 201);
  } catch (error) {
    return serverError(error);
  }
}
