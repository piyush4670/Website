import { requireAdmin } from "@/lib/auth/session";
import { testDriveStatusSchema } from "@/lib/validation/schemas";
import { updateTestDriveStatus } from "@/lib/database/repositories/testDrives";
import { ensureSeeded } from "@/lib/database/seed";
import {
  badRequest,
  forbidden,
  notFound,
  ok,
  readJson,
  serverError,
} from "@/lib/api/respond";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    ensureSeeded();
    if (!(await requireAdmin())) return forbidden();
    const { id } = await params;
    const parsed = testDriveStatusSchema.safeParse(await readJson(req));
    if (!parsed.success) return badRequest("Invalid status");
    if (!updateTestDriveStatus(id, parsed.data.status)) {
      return notFound("Request not found");
    }
    return ok({ id, status: parsed.data.status });
  } catch (error) {
    return serverError(error);
  }
}
