"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Check, Mail } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { DemoNotice, Field, fieldClass } from "@/components/common/Shared";
import { isValidEmail } from "@/lib/commerce";


export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!isValidEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setSent(true);
  }
  return (
    <AuthLayout title="Reset your password">
      {sent ? (
        <div className="rounded-2xl bg-success/10 p-6 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success text-primary-foreground">
            <Check className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-primary">Demo instructions prepared</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            In a real backend flow, reset instructions would be sent to{" "}
            <strong className="text-foreground">{email}</strong>. No email was sent here.
          </p>
          <button
            onClick={() => {
              setSent(false);
              setEmail("");
            }}
            className="mt-5 text-sm font-semibold text-primary hover:underline"
          >
            Try another email
          </button>
        </div>
      ) : (
        <>
          <DemoNotice>
            No reset email is sent because this project does not use a real authentication server.
          </DemoNotice>
          <form onSubmit={submit} noValidate className="mt-6">
            <Field label="Email Address" error={error}>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                className={fieldClass}
                placeholder="name@example.com"
              />
            </Field>
            <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground">
              <Mail className="h-4 w-4" />
              Preview Reset Instructions
            </button>
          </form>
        </>
      )}
      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Back to login
        </Link>
      </p>
    </AuthLayout>
  );
}
