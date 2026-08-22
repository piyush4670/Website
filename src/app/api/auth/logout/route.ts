import { clearSessionCookie } from "@/lib/auth/session";
import { ok, serverError } from "@/lib/api/respond";

export async function POST() {
  try {
    await clearSessionCookie();
    return ok({ loggedOut: true });
  } catch (error) {
    return serverError(error);
  }
}
