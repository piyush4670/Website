import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { ensureSeeded } from "@/lib/database/seed";

/**
 * Server-side admin gate. Every /admin page is wrapped by this layout, and
 * every /api/admin route ALSO re-verifies the role — never rely on the UI.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  ensureSeeded();
  const admin = await requireAdmin();
  if (!admin) redirect("/login?next=/admin");
  return <>{children}</>;
}
