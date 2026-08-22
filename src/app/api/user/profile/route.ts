import { getCurrentUser } from "@/lib/auth/session";
import { listConfigurationsByUser } from "@/lib/database/repositories/configurations";
import { listFavoritesByUser } from "@/lib/database/repositories/favorites";
import { ensureSeeded } from "@/lib/database/seed";
import { ok, serverError, unauthorized } from "@/lib/api/respond";

export async function GET() {
  try {
    ensureSeeded();
    const user = await getCurrentUser();
    if (!user) return unauthorized();
    return ok({
      user,
      configurations: listConfigurationsByUser(user.id),
      favorites: listFavoritesByUser(user.id),
    });
  } catch (error) {
    return serverError(error);
  }
}
