"use client";

import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import {
  computePrice,
  defaultSelections,
  formatINR,
} from "@/lib/pricing/engine";
import { selectionsToAppearance } from "@/components/3d/appearance";
import type {
  Car,
  CarWithDetails,
  ConfigSelections,
  Configuration,
  OptionCategory,
} from "@/types";

const CarViewer = dynamic(
  () => import("@/components/3d/CarViewer").then((m) => m.CarViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center bg-carbon-900">
        <p className="animate-pulse text-xs uppercase tracking-[0.35em] text-steel-400">
          Preparing 3D experience…
        </p>
      </div>
    ),
  },
);

/** Tab -> categories mapping. */
const TABS: { id: string; label: string; categories: OptionCategory[] }[] = [
  { id: "exterior", label: "Exterior", categories: ["paint", "finish", "wheels", "calipers"] },
  { id: "interior", label: "Interior", categories: ["interior", "seats", "dashboard"] },
  { id: "tech", label: "Technology", categories: ["tech"] },
  { id: "accessories", label: "Accessories", categories: ["spoiler", "roof", "lighting", "aero"] },
];

const CATEGORY_LABELS: Record<OptionCategory, string> = {
  paint: "Paint colour",
  finish: "Finish",
  wheels: "Wheels",
  calipers: "Brake calipers",
  interior: "Interior colour",
  seats: "Seat material",
  dashboard: "Dashboard theme",
  tech: "Technology package",
  spoiler: "Spoiler",
  roof: "Roof",
  lighting: "Lighting package",
  aero: "Aerodynamics",
};

interface CarConfiguratorProps {
  cars: Car[];
  initialCar: CarWithDetails;
  /** When editing a saved configuration. */
  existingConfig?: Configuration | null;
}

export function CarConfigurator({ cars, initialCar, existingConfig }: CarConfiguratorProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { toast } = useToast();

  const [car, setCar] = useState<CarWithDetails>(initialCar);
  const [loadingCar, setLoadingCar] = useState(false);
  const [selections, setSelections] = useState<ConfigSelections>(() =>
    existingConfig?.selections
      ? { ...defaultSelections(initialCar.options), ...existingConfig.selections }
      : defaultSelections(initialCar.options),
  );
  const [tab, setTab] = useState(TABS[0].id);
  const [saving, setSaving] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const breakdown = useMemo(
    () => computePrice(car, car.options, selections),
    [car, selections],
  );
  const appearance = useMemo(
    () => selectionsToAppearance(car.options, selections),
    [car.options, selections],
  );

  const switchCar = useCallback(
    async (slug: string) => {
      if (slug === car.slug) return;
      setLoadingCar(true);
      const res = await api<CarWithDetails>(`/api/cars/${slug}`);
      setLoadingCar(false);
      if (!res.ok) {
        toast(res.error.message, "error");
        return;
      }
      setCar(res.data);
      setSelections(defaultSelections(res.data.options));
      router.replace(`/configure?car=${slug}`, { scroll: false });
    },
    [car.slug, router, toast],
  );

  // Deep-link support: /configure?car=apex-x
  useEffect(() => {
    const slug = searchParams.get("car");
    if (slug && slug !== car.slug) switchCar(slug);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const select = (category: OptionCategory, code: string) => {
    setSelections((prev) => ({ ...prev, [category]: code }));
  };

  const save = async () => {
    if (!user) {
      toast("Sign in to save your configuration", "info");
      router.push(`/login?next=/configure?car=${car.slug}`);
      return;
    }
    setSaving(true);
    const payload = {
      carId: car.id,
      name: `${car.name} — ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`,
      selections,
    };
    const res = existingConfig
      ? await api<Configuration>(`/api/configurations/${existingConfig.id}`, {
          method: "PUT",
          json: { selections },
        })
      : await api<Configuration>("/api/configurations", { method: "POST", json: payload });
    setSaving(false);
    if (res.ok) {
      toast(existingConfig ? "Configuration updated." : "Configuration saved.", "success");
      router.push("/account");
    } else {
      toast(res.error.message, "error");
    }
  };

  const activeCategories = TABS.find((t) => t.id === tab)?.categories ?? [];

  return (
    <div className="flex min-h-screen flex-col bg-carbon-950 pt-16 lg:h-screen lg:flex-row lg:overflow-hidden">
      {/* 3D stage */}
      <div className="relative h-[46vh] min-h-[340px] flex-1 lg:h-auto">
        {loadingCar && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-carbon-950/70 backdrop-blur-sm">
            <p className="animate-pulse text-xs uppercase tracking-[0.35em] text-steel-300">
              Loading {searchParams.get("car")}…
            </p>
          </div>
        )}
        <CarViewer appearance={appearance} />
        {/* Car switcher */}
        <div className="absolute left-4 top-16 flex gap-1 rounded-full p-1 glass lg:top-4">
          {cars.map((c) => (
            <button
              key={c.id}
              onClick={() => switchCar(c.slug)}
              data-cursor="pointer"
              className={cn(
                "rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors",
                c.slug === car.slug
                  ? "bg-steel-100 text-carbon-950"
                  : "text-steel-300 hover:text-steel-100",
              )}
            >
              {c.name.replace("APEX ", "")}
            </button>
          ))}
        </div>
      </div>

      {/* Options panel */}
      <aside className="flex w-full flex-col border-t border-carbon-800 bg-carbon-900 lg:h-full lg:w-[420px] lg:border-l lg:border-t-0 xl:w-[460px]">
        <div className="border-b border-carbon-800 px-6 py-5">
          <p className="text-eyebrow">{car.type}</p>
          <h1 className="text-display mt-1 text-2xl font-semibold text-steel-100">
            {car.name}
          </h1>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-carbon-800" role="tablist" aria-label="Configuration categories">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              data-cursor="pointer"
              className={cn(
                "flex-1 px-2 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors",
                tab === t.id
                  ? "border-b-2 border-accent-500 text-steel-100"
                  : "text-steel-400 hover:text-steel-200",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Options list */}
        <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-8"
            >
              {activeCategories.map((category) => {
                const options = car.options.filter((o) => o.category === category);
                if (options.length === 0) return null;
                const isSwatch = options.some((o) => o.hex);
                return (
                  <fieldset key={category}>
                    <legend className="text-xs font-semibold uppercase tracking-[0.22em] text-steel-300">
                      {CATEGORY_LABELS[category]}
                    </legend>
                    {isSwatch ? (
                      <div className="mt-3 flex flex-wrap gap-3">
                        {options.map((option) => {
                          const active = selections[category] === option.code;
                          return (
                            <button
                              key={option.id}
                              onClick={() => select(category, option.code)}
                              data-cursor="pointer"
                              aria-pressed={active}
                              title={`${option.name}${option.price ? ` (+${formatINR(option.price)})` : ""}`}
                              className={cn(
                                "relative size-11 rounded-full border-2 transition-all",
                                active
                                  ? "scale-110 border-accent-500 shadow-glow"
                                  : "border-carbon-600 hover:border-steel-300",
                              )}
                              style={{ backgroundColor: option.hex ?? "#333" }}
                            >
                              <span className="sr-only">{option.name}</span>
                            </button>
                          );
                        })}
                        <p className="basis-full text-xs text-steel-400">
                          {options.find((o) => o.code === selections[category])?.name}
                          {(() => {
                            const price = options.find((o) => o.code === selections[category])?.price ?? 0;
                            return price > 0 ? ` · +${formatINR(price)}` : " · Included";
                          })()}
                        </p>
                      </div>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {options.map((option) => {
                          const active = selections[category] === option.code;
                          return (
                            <button
                              key={option.id}
                              onClick={() => select(category, option.code)}
                              data-cursor="pointer"
                              aria-pressed={active}
                              className={cn(
                                "w-full rounded-xl border p-4 text-left transition-all",
                                active
                                  ? "border-accent-500 bg-carbon-800"
                                  : "border-carbon-700 bg-carbon-850 hover:border-carbon-500",
                              )}
                            >
                              <span className="flex items-center justify-between gap-3">
                                <span className="text-sm font-medium text-steel-100">
                                  {option.name}
                                </span>
                                <span className={cn("text-xs", active ? "text-accent-400" : "text-steel-400")}>
                                  {option.price > 0 ? `+${formatINR(option.price)}` : "Included"}
                                </span>
                              </span>
                              {option.description && (
                                <span className="mt-1 block text-xs leading-relaxed text-steel-400">
                                  {option.description}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </fieldset>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Price summary */}
        <div className="border-t border-carbon-800 bg-carbon-850 px-6 py-5">
          <button
            className="flex w-full items-center justify-between"
            onClick={() => setSummaryOpen((v) => !v)}
            aria-expanded={summaryOpen}
            data-cursor="pointer"
          >
            <span className="text-xs uppercase tracking-[0.22em] text-steel-400">
              Total price {summaryOpen ? "▾" : "▸"}
            </span>
            <span className="text-display text-2xl font-semibold text-steel-100">
              {formatINR(breakdown.total)}
            </span>
          </button>

          <AnimatePresence>
            {summaryOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <dl className="mt-4 space-y-2 border-t border-carbon-700 pt-4 text-sm">
                  <div className="flex justify-between text-steel-300">
                    <dt>Base price</dt>
                    <dd>{formatINR(breakdown.basePrice)}</dd>
                  </div>
                  {breakdown.lines.map((line) => (
                    <div key={`${line.category}-${line.code}`} className="flex justify-between text-steel-400">
                      <dt>{line.name}</dt>
                      <dd>+{formatINR(line.price)}</dd>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-carbon-700 pt-2 font-semibold text-steel-100">
                    <dt>Total</dt>
                    <dd>{formatINR(breakdown.total)}</dd>
                  </div>
                </dl>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button onClick={save} loading={saving} disabled={saving}>
              {saving ? "Saving…" : existingConfig ? "Update" : "Save"}
            </Button>
            <Button href="/test-drive" variant="secondary">
              Test drive
            </Button>
          </div>
          {!user && (
            <p className="mt-3 text-center text-xs text-steel-400">
              Sign in to save configurations to your garage.
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
