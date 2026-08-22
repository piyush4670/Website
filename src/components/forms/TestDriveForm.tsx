"use client";

import { useState } from "react";

/** Tomorrow's date (yyyy-mm-dd) — computed once at module load. */
const MIN_DATE = new Date(Date.now() + 24 * 60 * 60 * 1000)
  .toISOString()
  .slice(0, 10);
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api/client";
import { testDriveSchema } from "@/lib/validation/schemas";
import type { Car } from "@/types";

export function TestDriveForm({ cars }: { cars: Car[] }) {
  const { toast } = useToast();
  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    carId: cars[0]?.id ?? "",
    preferredDate: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const set = (key: keyof typeof values) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => setValues((v) => ({ ...v, [key]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const parsed = testDriveSchema.safeParse(values);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setSubmitting(true);
    const res = await api<{ id: string }>("/api/test-drive", {
      method: "POST",
      json: parsed.data,
    });
    setSubmitting(false);
    if (res.ok) {
      setSuccess(true);
      toast("Test drive request received.", "success");
    } else {
      if (res.error.fields) setErrors(res.error.fields);
      toast(res.error.message, "error");
    }
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-2xl border border-success/30 bg-carbon-900 p-10 text-center"
        role="status"
      >
        <p className="text-4xl">✓</p>
        <h2 className="text-display mt-4 text-2xl font-semibold text-steel-100">
          You&apos;re on the list.
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-steel-400">
          Our team will contact you within 24 hours to confirm your test drive
          slot in {values.city || "your city"}.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button href="/models" variant="secondary" size="sm">
            Keep exploring
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setSuccess(false);
              setValues((v) => ({ ...v, message: "" }));
            }}
          >
            Book another
          </Button>
        </div>
      </motion.div>
    );
  }

  const minDate = MIN_DATE;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-2xl border border-carbon-700 bg-carbon-900 p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" htmlFor="td-name" error={errors.name} required>
          <Input id="td-name" autoComplete="name" value={values.name} invalid={!!errors.name} onChange={set("name")} placeholder="Aarav Sharma" />
        </Field>
        <Field label="Email" htmlFor="td-email" error={errors.email} required>
          <Input id="td-email" type="email" autoComplete="email" value={values.email} invalid={!!errors.email} onChange={set("email")} placeholder="you@example.com" />
        </Field>
        <Field label="Phone" htmlFor="td-phone" error={errors.phone} required>
          <Input id="td-phone" type="tel" autoComplete="tel" value={values.phone} invalid={!!errors.phone} onChange={set("phone")} placeholder="+91 98765 43210" />
        </Field>
        <Field label="City" htmlFor="td-city" error={errors.city} required>
          <Input id="td-city" autoComplete="address-level2" value={values.city} invalid={!!errors.city} onChange={set("city")} placeholder="Mumbai" />
        </Field>
        <Field label="Preferred model" htmlFor="td-car" error={errors.carId} required>
          <Select id="td-car" value={values.carId} invalid={!!errors.carId} onChange={set("carId")}>
            {cars.map((car) => (
              <option key={car.id} value={car.id}>
                {car.name} — {car.tagline}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Preferred date" htmlFor="td-date" error={errors.preferredDate} required>
          <Input id="td-date" type="date" min={minDate} value={values.preferredDate} invalid={!!errors.preferredDate} onChange={set("preferredDate")} />
        </Field>
      </div>
      <Field label="Message (optional)" htmlFor="td-message" error={errors.message}>
        <Textarea id="td-message" value={values.message} invalid={!!errors.message} onChange={set("message")} placeholder="Anything we should know?" />
      </Field>
      <Button type="submit" className="w-full sm:w-auto" loading={submitting} disabled={submitting}>
        {submitting ? "Sending request…" : "Request test drive"}
      </Button>
    </form>
  );
}
