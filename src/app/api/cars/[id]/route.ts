import { getCarWithDetails } from "@/lib/database/repositories/cars";
import { ensureSeeded } from "@/lib/database/seed";
import { notFound, ok, serverError } from "@/lib/api/respond";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    ensureSeeded();
    const { id } = await params;
    const car = getCarWithDetails(id);
    if (!car) return notFound("Car not found");
    return ok(car);
  } catch (error) {
    return serverError(error);
  }
}
