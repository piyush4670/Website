import { requireAdmin } from "@/lib/auth/session";
import { listAllConfigurations } from "@/lib/database/repositories/configurations";
import { ensureSeeded } from "@/lib/database/seed";
import { forbidden, ok, serverError } from "@/lib/api/respond";

export async function GET() {
  try {
    ensureSeeded();
    if (!(await requireAdmin())) return forbidden();
    return ok(listAllConfigurations());
  } catch (error) {
    return serverError(error);
  }
}
