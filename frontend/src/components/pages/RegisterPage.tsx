"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle, UserPlus } from "lucide-react";
import { notify } from "@/lib/notify";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Field, fieldClass } from "@/components/common/Shared";
import { useShop } from "@/context/ShopContext";
import { isValidEmail, isValidPassword, isValidPhone } from "@/lib/commerce";

type Form = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirm: string;
  terms: boolean;
};


export function RegisterPage() {
  const { register } = useShop();
  const [form, setForm] = useState<Form>({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    terms: false,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (form.fullName.trim().length < 3) next.fullName = "Enter your full name.";
    if (!isValidEmail(form.email)) next.email = "Enter a valid email address.";
    if (!isValidPhone(form.phone)) next.phone = "Enter a valid Nepali phone number.";
    if (!isValidPassword(form.password))
      next.password = "Use 8+ characters with at least one letter and number.";
    if (form.confirm !== form.password) next.confirm = "Passwords do not match.";
    if (!form.terms) next.terms = "You must accept the demo terms to continue.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    register({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: "",
    });
    setLoading(false);
    notify.success("Account created", "Your demo profile is saved in this browser.");
    router.push("/");
  }

  return (
    <AuthLayout active="register" title="Create your account">
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label="Full Name" error={errors.fullName}>
          <input
            autoComplete="name"
            value={form.fullName}
            onChange={(event) => set("fullName", event.target.value)}
            className={fieldClass}
            placeholder="Your full name"
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => set("email", event.target.value)}
              className={fieldClass}
              placeholder="name@example.com"
            />
          </Field>
          <Field label="Phone" error={errors.phone}>
            <input
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(event) => set("phone", event.target.value)}
              className={fieldClass}
              placeholder="9841234567"
            />
          </Field>
        </div>
        <Field label="Password" error={errors.password}>
          <div className="relative">
            <input
              type={show ? "text" : "password"}
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => set("password", event.target.value)}
              className={`${fieldClass} pr-12`}
              placeholder="8+ characters, letter and number"
            />
            <button
              type="button"
              onClick={() => setShow((value) => !value)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-3 top-6 text-muted-foreground"
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>
        <Field label="Confirm Password" error={errors.confirm}>
          <input
            type={show ? "text" : "password"}
            autoComplete="new-password"
            value={form.confirm}
            onChange={(event) => set("confirm", event.target.value)}
            className={fieldClass}
            placeholder="Repeat your password"
          />
        </Field>
        <label className="block">
          <span className="flex items-start gap-3 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={form.terms}
              onChange={(event) => set("terms", event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="font-semibold text-primary hover:underline">
                Terms and Conditions
              </Link>{" "}
              and understand this is a frontend demo.
            </span>
          </span>
          {errors.terms && (
            <span role="alert" className="mt-2 block text-xs text-destructive">
              {errors.terms}
            </span>
          )}
        </label>
        <button
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground hover:bg-navy disabled:opacity-60"
        >
          {loading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <UserPlus className="h-4 w-4" />
          )}
          {loading ? "Creating profile…" : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
