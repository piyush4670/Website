import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import {
  listFavoritesByUser,
  toggleFavorite,
} from "@/lib/database/repositories/favorites";
import { getCarById } from "@/lib/database/repositories/cars";
import { ensureSeeded } from "@/lib/database/seed";
import {
  badRequest,
  notFound,
  ok,
  readJson,
  serverError,
  unauthorized,
} from "@/lib/api/respond";

export async function GET() {
  try {
    ensureSeeded();
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    return ok(listFavoritesByUser(user.id));
  } catch (error) {
    return serverError(error);
  }
}

const toggleSchema = z.object({ carId: z.string().min(1) });

export async function POST(req: Request) {
  try {
    ensureSeeded();
    const user = await getCurrentUser();
    if (!user) return unauthorized("Sign in to save favourites");
    const parsed = toggleSchema.safeParse(await readJson(req));
    if (!parsed.success) return badRequest("carId is required");
    if (!getCarById(parsed.data.carId)) return notFound("Car not found");
    return ok(toggleFavorite(user.id, parsed.data.carId));
  } catch (error) {
    return serverError(error);
  }
}
