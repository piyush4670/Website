import { getSession } from "@/lib/auth/session";
import { testDriveSchema } from "@/lib/validation/schemas";
import { createTestDriveRequest } from "@/lib/database/repositories/testDrives";
import { getCarById } from "@/lib/database/repositories/cars";
import { ensureSeeded } from "@/lib/database/seed";
import { clientKey, rateLimit } from "@/lib/auth/rateLimit";
import {
  badRequest,
  notFound,
  ok,
  readJson,
  serverError,
  tooMany,
  zodFieldErrors,
} from "@/lib/api/respond";

export async function POST(req: Request) {
  try {
    ensureSeeded();
    const rl = rateLimit(clientKey(req, "test-drive"), {
      limit: 5,
      windowMs: 10 * 60_000,
    });
    if (!rl.allowed) return tooMany(rl.retryAfterSec);

    const body = await readJson(req);
    const parsed = testDriveSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest("Please fix the highlighted fields", zodFieldErrors(parsed.error));
    }

    const car = getCarById(parsed.data.carId);
    if (!car) return notFound("Selected model was not found");

    const session = await getSession();
    const request = createTestDriveRequest({
      userId: session?.sub ?? null,
      carId: car.id,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      city: parsed.data.city,
      preferredDate: parsed.data.preferredDate,
      message: parsed.data.message || null,
    });
    return ok({ id: request.id, status: request.status }, 201);
  } catch (error) {
    return serverError(error);
  }
}
