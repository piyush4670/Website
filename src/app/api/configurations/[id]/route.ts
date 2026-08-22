import { getCurrentUser } from "@/lib/auth/session";
import { updateConfigurationSchema } from "@/lib/validation/schemas";
import {
  deleteConfiguration,
  getConfigurationById,
  updateConfiguration,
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
  forbidden,
  notFound,
  ok,
  readJson,
  serverError,
  unauthorized,
  zodFieldErrors,
} from "@/lib/api/respond";

type Params = { params: Promise<{ id: string }> };

async function authorize(id: string) {
  const user = await getCurrentUser();
  if (!user) return { error: unauthorized() } as const;
  const configuration = getConfigurationById(id);
  if (!configuration) return { error: notFound("Configuration not found") } as const;
  if (configuration.userId !== user.id && user.role !== "ADMIN") {
    return { error: forbidden() } as const;
  }
  return { user, configuration } as const;
}

export async function GET(_req: Request, { params }: Params) {
  try {
    ensureSeeded();
    const { id } = await params;
    const result = await authorize(id);
    if ("error" in result) return result.error;
    return ok(result.configuration);
  } catch (error) {
    return serverError(error);
  }
}

export async function PUT(req: Request, { params }: Params) {
  try {
    ensureSeeded();
    const { id } = await params;
    const result = await authorize(id);
    if ("error" in result) return result.error;

    const body = await readJson(req);
    const parsed = updateConfigurationSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest("Please fix the highlighted fields", zodFieldErrors(parsed.error));
    }

    let selections = result.configuration.selections;
    let totalPrice = result.configuration.totalPrice;
    if (parsed.data.selections) {
      const car = getCarById(result.configuration.carId);
      if (!car) return notFound("Car not found");
      const options = getCarOptions(car.id);
      const check = validateSelections(options, parsed.data.selections);
      if (!check.valid) {
        return badRequest(`Invalid options: ${check.invalid.join(", ")}`);
      }
      selections = normalizeSelections(options, parsed.data.selections);
      totalPrice = computePrice(car, options, selections).total;
    }

    const updated = updateConfiguration(id, {
      name: parsed.data.name,
      selections,
      totalPrice,
    });
    return ok(updated);
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    ensureSeeded();
    const { id } = await params;
    const result = await authorize(id);
    if ("error" in result) return result.error;
    deleteConfiguration(id);
    return ok({ deleted: true });
  } catch (error) {
    return serverError(error);
  }
}
