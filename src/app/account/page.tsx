"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api/client";
import { formatINR } from "@/lib/pricing/engine";
import { formatDate } from "@/lib/utils";
import type { ConfigurationWithCar, Favorite, User } from "@/types";

interface ProfileData {
  user: User;
  configurations: ConfigurationWithCar[];
  favorites: Favorite[];
}

export default function AccountPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await api<ProfileData>("/api/user/profile");
    if (res.ok) setProfile(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?next=/account");
      return;
    }
    if (user) load();
  }, [authLoading, user, router, load]);

  const remove = async (id: string) => {
    setDeleting(id);
    const res = await api<{ deleted: boolean }>(`/api/configurations/${id}`, {
      method: "DELETE",
    });
    setDeleting(null);
    if (res.ok) {
      toast("Configuration deleted.", "success");
      setProfile((p) =>
        p ? { ...p, configurations: p.configurations.filter((c) => c.id !== id) } : p,
      );
    } else {
      toast(res.error.message, "error");
    }
  };

  const onLogout = async () => {
    await logout();
    toast("Signed out.", "info");
    router.push("/");
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-carbon-950 pt-28 pb-24">
        <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6">
          <div className="skeleton h-10 w-64 rounded-lg" />
          <div className="skeleton h-40 w-full rounded-2xl" />
          <div className="skeleton h-40 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-carbon-950 pt-28 pb-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-eyebrow">My garage</p>
            <h1 className="text-display mt-2 text-4xl font-semibold text-steel-100">
              {profile.user.name}
            </h1>
            <p className="mt-1 text-sm text-steel-400">{profile.user.email}</p>
          </div>
          <div className="flex gap-3">
            {profile.user.role === "ADMIN" && (
              <Button href="/admin" variant="secondary" size="sm">
                Admin dashboard
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={onLogout}>
              Sign out
            </Button>
          </div>
        </div>

        <section aria-labelledby="configs-heading" className="mt-14">
          <div className="flex items-center justify-between">
            <h2 id="configs-heading" className="text-display text-2xl font-semibold text-steel-100">
              Saved configurations
            </h2>
            <Button href="/configure" variant="secondary" size="sm">
              New configuration
            </Button>
          </div>

          {profile.configurations.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-carbon-600 p-12 text-center">
              <p className="text-steel-400">Your saved configurations will appear here.</p>
              <div className="mt-6">
                <Button href="/configure">Start configuring</Button>
              </div>
            </div>
          ) : (
            <ul className="mt-6 space-y-4">
              {profile.configurations.map((config) => (
                <li
                  key={config.id}
                  className="flex flex-col gap-4 rounded-2xl border border-carbon-700 bg-carbon-900 p-5 sm:flex-row sm:items-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={config.car.heroImage}
                    alt={config.car.name}
                    loading="lazy"
                    className="h-24 w-full rounded-xl object-cover sm:w-40"
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-steel-100">{config.name}</p>
                    <p className="mt-0.5 text-sm text-steel-400">
                      {config.car.name} · saved {formatDate(config.updatedAt)}
                    </p>
                    <p className="mt-1.5 text-display text-lg font-semibold text-accent-400">
                      {formatINR(config.totalPrice)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      href={`/configure?car=${config.car.slug}&config=${config.id}`}
                      variant="secondary"
                      size="sm"
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => remove(config.id)}
                      loading={deleting === config.id}
                      disabled={deleting === config.id}
                    >
                      Delete
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-14">
          <h2 className="text-display text-2xl font-semibold text-steel-100">Quick links</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              { href: "/models", title: "Browse models", body: "Compare the full line-up." },
              { href: "/test-drive", title: "Book a test drive", body: "Feel the acceleration in person." },
              { href: "/technology", title: "The technology", body: "Inside the 800V platform." },
            ].map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="rounded-2xl border border-carbon-700 bg-carbon-900 p-6 transition-colors hover:border-accent-600/40"
              >
                <p className="font-semibold text-steel-100">{card.title}</p>
                <p className="mt-1 text-sm text-steel-400">{card.body}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
