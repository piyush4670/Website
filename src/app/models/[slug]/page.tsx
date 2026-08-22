import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCarWithDetails, listCars } from "@/lib/database/repositories/cars";
import { ensureSeeded } from "@/lib/database/seed";
import { CarDetailExperience } from "@/components/cards/CarDetailExperience";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  ensureSeeded();
  const { slug } = await params;
  const car = getCarWithDetails(slug);
  if (!car) return { title: "Model not found" };
  return {
    title: `${car.name} — ${car.tagline}`,
    description: `${car.name}: 0–100 km/h in ${car.accelSec}s, ${car.rangeKm} km range, ${car.powerHp} HP. ${car.description.slice(0, 140)}`,
    openGraph: {
      title: `${car.name} | APEX Motors`,
      description: car.tagline,
      images: [{ url: car.heroImage }],
    },
  };
}

export default async function CarDetailPage({ params }: Props) {
  ensureSeeded();
  const { slug } = await params;
  const car = getCarWithDetails(slug);
  if (!car) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: car.name,
    description: car.tagline,
    brand: { "@type": "Brand", name: "APEX Motors" },
    vehicleEngine: { "@type": "EngineSpecification", enginePower: `${car.powerHp} HP` },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: car.basePrice,
      availability: "https://schema.org/PreOrder",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CarDetailExperience car={car} />
    </>
  );
}

export function generateStaticParams() {
  try {
    ensureSeeded();
    return listCars().map((car) => ({ slug: car.slug }));
  } catch {
    return [];
  }
}
