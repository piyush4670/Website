import type { MetadataRoute } from "next";
import { listCars } from "@/lib/database/repositories/cars";
import { ensureSeeded } from "@/lib/database/seed";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  let carEntries: MetadataRoute.Sitemap = [];
  try {
    ensureSeeded();
    carEntries = listCars().map((car) => ({
      url: `${base}/models/${car.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    }));
  } catch {
    // sitemap still renders static entries if the db is unavailable
  }
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/models`, changeFrequency: "weekly", priority: 0.9 },
    ...carEntries,
    { url: `${base}/configure`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/technology`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/performance`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/test-drive`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.5 },
  ];
}
