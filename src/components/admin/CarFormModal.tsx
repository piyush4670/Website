"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api/client";
import { carInputSchema } from "@/lib/validation/schemas";
import type { Car } from "@/types";

interface CarFormModalProps {
  car: Car | null;
  onClose: () => void;
  onSaved: () => void;
}

const NUMBER_FIELDS = [
  "basePrice", "accelSec", "topSpeedKmh", "rangeKm", "powerHp", "torqueNm",
  "batteryKwh", "chargeTimeMin", "seats", "lengthMm", "widthMm", "heightMm", "wheelbaseMm",
] as const;

export function CarFormModal({ car, onClose, onSaved }: CarFormModalProps) {
  const { toast } = useToast();
  const [values, setValues] = useState({
    slug: car?.slug ?? "",
    name: car?.name ?? "",
    tagline: car?.tagline ?? "",
    type: car?.type ?? "",
    description: car?.description ?? "",
    heroImage: car?.heroImage ?? "/images/cars/apex-r1.webp",
    drive: car?.drive ?? "Dual Motor AWD",
    basePrice: car?.basePrice ?? 4500000,
    accelSec: car?.accelSec ?? 3.5,
    topSpeedKmh: car?.topSpeedKmh ?? 250,
    rangeKm: car?.rangeKm ?? 600,
    powerHp: car?.powerHp ?? 500,
    torqueNm: car?.torqueNm ?? 800,
    batteryKwh: car?.batteryKwh ?? 100,
    chargeTimeMin: car?.chargeTimeMin ?? 25,
    seats: car?.seats ?? 4,
    lengthMm: car?.lengthMm ?? 4700,
    widthMm: car?.widthMm ?? 1950,
    heightMm: car?.heightMm ?? 1400,
    wheelbaseMm: car?.wheelbaseMm ?? 2850,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const set = (key: string, raw: string) => {
    const isNumber = (NUMBER_FIELDS as readonly string[]).includes(key);
    setValues((v) => ({ ...v, [key]: isNumber ? Number(raw) : raw }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const parsed = carInputSchema.safeParse(values);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      toast("Please fix the highlighted fields.", "error");
      return;
    }
    setSaving(true);
    const res = car
      ? await api<Car>(`/api/admin/cars/${car.id}`, { method: "PUT", json: parsed.data })
      : await api<Car>("/api/admin/cars", { method: "POST", json: parsed.data });
    setSaving(false);
    if (res.ok) {
      toast(car ? "Model updated." : "Model created.", "success");
      onSaved();
    } else {
      if (res.error.fields) setErrors(res.error.fields);
      toast(res.error.message, "error");
    }
  };

  const textField = (key: keyof typeof values, label: string) => (
    <Field label={label} htmlFor={`cf-${key}`} error={errors[key]} required>
      <Input
        id={`cf-${key}`}
        value={String(values[key])}
        invalid={!!errors[key]}
        onChange={(e) => set(key, e.target.value)}
      />
    </Field>
  );

  const numberField = (key: keyof typeof values, label: string, step = "1") => (
    <Field label={label} htmlFor={`cf-${key}`} error={errors[key]} required>
      <Input
        id={`cf-${key}`}
        type="number"
        step={step}
        value={String(values[key])}
        invalid={!!errors[key]}
        onChange={(e) => set(key, e.target.value)}
      />
    </Field>
  );

  return (
    <div
      className="fixed inset-0 z-[85] flex items-start justify-center overflow-y-auto bg-carbon-950/80 p-4 backdrop-blur-sm sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={car ? `Edit ${car.name}` : "Add model"}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-3xl rounded-2xl border border-carbon-700 bg-carbon-900 p-6 shadow-card sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-display text-2xl font-semibold text-steel-100">
            {car ? `Edit ${car.name}` : "Add model"}
          </h2>
          <button onClick={onClose} aria-label="Close" className="text-xl text-steel-400 hover:text-steel-100">✕</button>
        </div>
        <form onSubmit={submit} noValidate className="mt-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            {textField("name", "Name")}
            {textField("slug", "Slug")}
            {textField("tagline", "Tagline")}
            {textField("type", "Type")}
            {textField("heroImage", "Hero image URL")}
            {textField("drive", "Drivetrain")}
          </div>
          <Field label="Description" htmlFor="cf-description" error={errors.description} required>
            <Textarea
              id="cf-description"
              value={values.description}
              invalid={!!errors.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-3">
            {numberField("basePrice", "Base price (₹)")}
            {numberField("accelSec", "0–100 km/h (s)", "0.1")}
            {numberField("topSpeedKmh", "Top speed (km/h)")}
            {numberField("rangeKm", "Range (km)")}
            {numberField("powerHp", "Power (HP)")}
            {numberField("torqueNm", "Torque (Nm)")}
            {numberField("batteryKwh", "Battery (kWh)", "0.1")}
            {numberField("chargeTimeMin", "10–80% charge (min)")}
            {numberField("seats", "Seats")}
            {numberField("lengthMm", "Length (mm)")}
            {numberField("widthMm", "Width (mm)")}
            {numberField("heightMm", "Height (mm)")}
            {numberField("wheelbaseMm", "Wheelbase (mm)")}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={saving} disabled={saving}>
              {saving ? "Saving…" : car ? "Save changes" : "Create model"}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
