import { requireAdmin } from "@/lib/auth/session";
import { listTestDriveRequests } from "@/lib/database/repositories/testDrives";
import { ensureSeeded } from "@/lib/database/seed";
import { forbidden, ok, serverError } from "@/lib/api/respond";

export async function GET() {
  try {
    ensureSeeded();
    if (!(await requireAdmin())) return forbidden();
    return ok(listTestDriveRequests());
  } catch (error) {
    return serverError(error);
  }
}
