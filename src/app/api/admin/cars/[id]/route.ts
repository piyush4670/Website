import { requireAdmin } from "@/lib/auth/session";
import { carInputSchema } from "@/lib/validation/schemas";
import {
  deleteCar,
  getCarById,
  getCarBySlug,
  updateCar,
} from "@/lib/database/repositories/cars";
import { ensureSeeded } from "@/lib/database/seed";
import {
  badRequest,
  conflict,
  forbidden,
  notFound,
  ok,
  readJson,
  serverError,
  zodFieldErrors,
} from "@/lib/api/respond";

type Params = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Params) {
  try {
    ensureSeeded();
    if (!(await requireAdmin())) return forbidden();
    const { id } = await params;
    if (!getCarById(id)) return notFound("Car not found");
    const parsed = carInputSchema.partial().safeParse(await readJson(req));
    if (!parsed.success) {
      return badRequest("Please fix the highlighted fields", zodFieldErrors(parsed.error));
    }
    if (parsed.data.slug) {
      const existing = getCarBySlug(parsed.data.slug);
      if (existing && existing.id !== id) {
        return conflict("A car with this slug already exists");
      }
    }
    return ok(updateCar(id, parsed.data));
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    ensureSeeded();
    if (!(await requireAdmin())) return forbidden();
    const { id } = await params;
    if (!deleteCar(id)) return notFound("Car not found");
    return ok({ deleted: true });
  } catch (error) {
    return serverError(error);
  }
}
