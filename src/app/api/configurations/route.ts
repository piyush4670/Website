import { getCurrentUser } from "@/lib/auth/session";
import { createConfigurationSchema } from "@/lib/validation/schemas";
import {
  createConfiguration,
  listConfigurationsByUser,
} from "@/lib/database/repositories/configurations";
import { getCarById, getCarOptions } from "@/lib/database/repositories/cars";
import { ensureSeeded } from "@/lib/database/seed";
import {
  computePrice,
  normalizeSelections,
  validateSelections,
} from "@/lib/pricing/engine";
import {
  badRequest,
  notFound,
  ok,
  readJson,
  serverError,
  unauthorized,
  zodFieldErrors,
} from "@/lib/api/respond";

export async function GET() {
  try {
    ensureSeeded();
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    return ok(listConfigurationsByUser(user.id));
  } catch (error) {
    return serverError(error);
  }
}

export async function POST(req: Request) {
  try {
    ensureSeeded();
    const user = await getCurrentUser();
    if (!user) return unauthorized("Sign in to save your configuration");

    const body = await readJson(req);
    const parsed = createConfigurationSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest("Please fix the highlighted fields", zodFieldErrors(parsed.error));
    }

    const car = getCarById(parsed.data.carId);
    if (!car) return notFound("Car not found");

    const options = getCarOptions(car.id);
    const check = validateSelections(options, parsed.data.selections);
    if (!check.valid) {
      return badRequest(`Invalid options: ${check.invalid.join(", ")}`);
    }

    // Price is always computed server-side — never trusted from the client.
    const selections = normalizeSelections(options, parsed.data.selections);
    const breakdown = computePrice(car, options, selections);

    const configuration = createConfiguration({
      userId: user.id,
      carId: car.id,
      name: parsed.data.name,
      selections,
      totalPrice: breakdown.total,
    });
    return ok(configuration, 201);
  } catch (error) {
    return serverError(error);
  }
}
