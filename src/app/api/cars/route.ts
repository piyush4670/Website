import { listCars } from "@/lib/database/repositories/cars";
import { ensureSeeded } from "@/lib/database/seed";
import { ok, serverError } from "@/lib/api/respond";

export async function GET() {
  try {
    ensureSeeded();
    return ok(listCars());
  } catch (error) {
    return serverError(error);
  }
}
