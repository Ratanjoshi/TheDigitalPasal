"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle, LogIn } from "lucide-react";
import { notify } from "@/lib/notify";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Field, fieldClass } from "@/components/common/Shared";
import { useShop } from "@/context/ShopContext";
import { isValidEmail, isValidPassword } from "@/lib/commerce";

const DEMO_EMAIL = "roshan@example.com";
const DEMO_PASSWORD = "Demo1234";


export function LoginPage() {
  const { login } = useShop();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{
    email?: string | undefined;
    password?: string | undefined;
  }>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (!isValidEmail(email)) next.email = "Enter a valid email address.";
    if (!isValidPassword(password))
      next.password = "Use at least 8 characters with a letter and a number.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    login(email.trim(), remember);
    setLoading(false);
    notify.success("Signed in", "Welcome back to The Digital Pasal.");
    router.push("/");
  }

  function fillDemo() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setErrors({});
  }

  return (
    <AuthLayout active="login" title="Sign in to your account">
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-dashed border-primary/30 bg-accent/60 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-muted-foreground">
          <span className="block font-bold text-primary">Demo account</span>
          {DEMO_EMAIL} &middot; {DEMO_PASSWORD}
        </p>
        <button
          type="button"
          onClick={fillDemo}
          className="shrink-0 rounded-lg border border-primary bg-background px-3.5 py-2 text-xs font-bold text-primary transition hover:bg-primary hover:text-primary-foreground"
        >
          Fill demo details
        </button>
      </div>
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field label="Email Address" error={errors.email}>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setErrors((current) => ({ ...current, email: undefined }));
            }}
            className={fieldClass}
            placeholder="name@example.com"
          />
        </Field>
        <Field label="Password" error={errors.password}>
          <div className="relative">
            <input
              type={show ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setErrors((current) => ({ ...current, password: undefined }));
              }}
              className={`${fieldClass} pr-12`}
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={() => setShow((value) => !value)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-3 top-6 text-muted-foreground hover:text-primary"
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>
        <div className="flex items-center justify-between gap-4 text-sm">
          <label className="flex items-center gap-2 text-muted-foreground">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="h-4 w-4 accent-[var(--primary)]"
            />
            Remember me
          </label>
          <Link href="/forgot-password" className="font-semibold text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
        <button
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground hover:bg-navy disabled:opacity-60"
        >
          {loading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <LogIn className="h-4 w-4" />
          )}
          {loading ? "Signing in…" : "Login"}
        </button>
      </form>
    </AuthLayout>
  );
}
