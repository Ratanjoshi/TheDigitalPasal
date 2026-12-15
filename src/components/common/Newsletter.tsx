"use client";

import { useState, type FormEvent } from "react";
import { notify } from "@/lib/notify";
import { isValidEmail } from "@/lib/commerce";
import { writeStorage } from "@/lib/storage";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!isValidEmail(email)) {
      setError("Enter a valid email address, such as name@example.com.");
      notify.error("Check your email address", "Enter a valid email to subscribe.");
      return;
    }
    writeStorage("tdp-newsletter", { email: email.trim(), subscribedAt: new Date().toISOString() });
    setError("");
    setSubscribed(true);
    notify.success("You are subscribed", "Your subscription is saved on this device only.");
  }

  return (
    <div className="flex w-full max-w-md flex-col">
      <form
        className="flex w-full gap-2 rounded-2xl border border-primary-foreground/15 bg-background p-1.5 shadow-card"
        onSubmit={submit}
        noValidate
      >
        <input
          type="email"
          aria-label="Email address"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError("");
            setSubscribed(false);
          }}
          placeholder="Your email address"
          className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none"
        />
        <button className="rounded-xl bg-gold px-6 py-3 text-sm font-extrabold text-gold-foreground transition hover:bg-gold-hover active:scale-[0.98]">
          Subscribe
        </button>
      </form>
      <div aria-live="polite" className="min-h-6 px-4 pt-2 text-left text-xs">
        {error && <p className="font-semibold text-gold">{error}</p>}
        {subscribed && (
          <p className="text-primary-foreground/80">
            Saved on this device. No email is sent in this demo.
          </p>
        )}
      </div>
    </div>
  );
}
