"use client";

import { useState, type FormEvent } from "react";

import { Facebook, Instagram, Mail, MapPin, Phone, Send, Youtube } from "lucide-react";
import { notify } from "@/lib/notify";
import { Field, PageHeader, fieldClass } from "@/components/common/Shared";
import { isValidEmail, isValidPhone } from "@/lib/commerce";
import { writeStorage } from "@/lib/storage";

type ContactForm = { name: string; email: string; phone: string; subject: string; message: string };


export function ContactPage() {
  const [form, setForm] = useState<ContactForm>({
    name: "",
    email: "",
    phone: "",
    subject: "General enquiry",
    message: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactForm, string>>>({});
  function set<K extends keyof ContactForm>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (form.name.trim().length < 3) next.name = "Enter your name.";
    if (!isValidEmail(form.email)) next.email = "Enter a valid email.";
    if (form.phone && !isValidPhone(form.phone)) next.phone = "Enter a valid Nepali phone number.";
    if (form.message.trim().length < 10)
      next.message = "Tell us a little more (at least 10 characters).";
    setErrors(next);
    if (Object.keys(next).length) return;
    writeStorage("tdp-last-contact-enquiry", { ...form, createdAt: new Date().toISOString() });
    setForm({ name: "", email: "", phone: "", subject: "General enquiry", message: "" });
    notify.success("Message saved", "This demo keeps your message in this browser only.");
  }
  return (
    <>
      <PageHeader
        title="Contact Us"
        description="Have a question about the demo storefront? Try the enquiry form below. Business contact details are samples until the owner supplies them."
      />
      <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[360px_1fr]">
        <aside className="space-y-4">
          <ContactCard
            icon={Mail}
            title="Email"
            text="hello@thedigitalpasal.com"
            note="Sample address"
          />
          <ContactCard
            icon={Phone}
            title="Phone"
            text="Business phone to be added"
            note="No placeholder call links"
          />
          <ContactCard
            icon={MapPin}
            title="Business Address"
            text="New Road, Kathmandu, Nepal"
            note="Sample location"
          />
          <div className="rounded-2xl bg-secondary p-6">
            <h2 className="font-bold text-primary">Follow the brand</h2>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              External platform links are placeholders until official brand profiles are supplied.
            </p>
            <div className="mt-4 flex gap-2">
              {[
                { icon: Facebook, label: "Facebook", url: "https://www.facebook.com/" },
                { icon: Instagram, label: "Instagram", url: "https://www.instagram.com/" },
                { icon: Youtube, label: "YouTube", url: "https://www.youtube.com/" },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-primary shadow-card hover:bg-primary hover:text-primary-foreground"
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </aside>
        <form onSubmit={submit} noValidate className="rounded-2xl border border-border p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-primary">Send a demo enquiry</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your latest submission is stored in this browser only. No message is emailed.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label="Full Name" error={errors.name}>
              <input
                value={form.name}
                onChange={(event) => set("name", event.target.value)}
                className={fieldClass}
              />
            </Field>
            <Field label="Email Address" error={errors.email}>
              <input
                type="email"
                value={form.email}
                onChange={(event) => set("email", event.target.value)}
                className={fieldClass}
              />
            </Field>
            <Field label="Phone Number" optional error={errors.phone}>
              <input
                type="tel"
                value={form.phone}
                onChange={(event) => set("phone", event.target.value)}
                className={fieldClass}
              />
            </Field>
            <Field label="Subject">
              <select
                value={form.subject}
                onChange={(event) => set("subject", event.target.value)}
                className={fieldClass}
              >
                <option>General enquiry</option>
                <option>Product question</option>
                <option>Order support</option>
                <option>Returns and refunds</option>
              </select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Message" error={errors.message}>
                <textarea
                  rows={5}
                  value={form.message}
                  onChange={(event) => set("message", event.target.value)}
                  className={`${fieldClass} h-auto py-3`}
                  placeholder="How can we help?"
                />
              </Field>
            </div>
          </div>
          <button className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
            <Send className="h-4 w-4" />
            Save Demo Enquiry
          </button>
        </form>
      </div>
    </>
  );
}

function ContactCard({
  icon: Icon,
  title,
  text,
  note,
}: {
  icon: typeof Mail;
  title: string;
  text: string;
  note: string;
}) {
  return (
    <div className="flex gap-4 rounded-2xl border border-border p-5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/5 text-primary">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <h2 className="font-semibold text-primary">{title}</h2>
        <p className="mt-1 text-sm">{text}</p>
        <p className="mt-1 text-xs text-muted-foreground">{note}</p>
      </div>
    </div>
  );
}
