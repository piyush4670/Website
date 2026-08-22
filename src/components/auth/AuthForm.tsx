"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api/client";
import { loginSchema, registerSchema } from "@/lib/validation/schemas";
import type { User } from "@/types";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const { toast } = useToast();
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const isLogin = mode === "login";

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Client-side validation with the shared Zod schema.
    const schema = isLogin ? loginSchema : registerSchema;
    const parsed = schema.safeParse(
      isLogin ? { email: values.email, password: values.password } : values,
    );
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
    const res = await api<{ user: User }>(`/api/auth/${mode}`, {
      method: "POST",
      json: parsed.data,
    });
    setSubmitting(false);

    if (res.ok) {
      setUser(res.data.user);
      toast(isLogin ? `Welcome back, ${res.data.user.name.split(" ")[0]}.` : "Account created. Welcome to APEX.", "success");
      const next = searchParams.get("next");
      router.push(next && next.startsWith("/") ? next : res.data.user.role === "ADMIN" ? "/admin" : "/account");
    } else {
      if (res.error.fields) setErrors(res.error.fields);
      else toast(res.error.message, "error");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-carbon-950 px-4 pt-16">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-carbon-700 bg-carbon-900 p-8 shadow-card">
          <p className="text-eyebrow">{isLogin ? "Welcome back" : "Join APEX"}</p>
          <h1 className="text-display mt-2 text-3xl font-semibold text-steel-100">
            {isLogin ? "Sign in" : "Create your account"}
          </h1>
          <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
            {!isLogin && (
              <Field label="Full name" htmlFor="name" error={errors.name} required>
                <Input
                  id="name"
                  name="name"
                  autoComplete="name"
                  value={values.name}
                  invalid={!!errors.name}
                  onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
                  placeholder="Aarav Sharma"
                />
              </Field>
            )}
            <Field label="Email" htmlFor="email" error={errors.email} required>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={values.email}
                invalid={!!errors.email}
                onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
                placeholder="you@example.com"
              />
            </Field>
            <Field label="Password" htmlFor="password" error={errors.password} required>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={isLogin ? "current-password" : "new-password"}
                value={values.password}
                invalid={!!errors.password}
                onChange={(e) => setValues((v) => ({ ...v, password: e.target.value }))}
                placeholder={isLogin ? "Your password" : "Minimum 8 characters"}
              />
            </Field>
            <Button type="submit" className="w-full" loading={submitting} disabled={submitting}>
              {submitting ? "Please wait…" : isLogin ? "Sign in" : "Create account"}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-steel-400">
            {isLogin ? (
              <>
                New to APEX?{" "}
                <Link href="/register" className="text-accent-400 hover:underline">
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already registered?{" "}
                <Link href="/login" className="text-accent-400 hover:underline">
                  Sign in
                </Link>
              </>
            )}
          </p>
        </div>
        {isLogin && (
          <p className="mt-5 text-center text-xs leading-relaxed text-steel-500">
            Demo accounts — user: demo@apexmotors.dev / demo1234
            <br />
            admin: admin@apexmotors.dev / admin1234
          </p>
        )}
      </div>
    </div>
  );
}
