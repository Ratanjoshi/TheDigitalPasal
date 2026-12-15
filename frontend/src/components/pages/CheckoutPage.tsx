"use client";

import { FallbackImage } from "@/components/common/FallbackImage";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Banknote, CreditCard, LoaderCircle, LockKeyhole, Truck, Zap } from "lucide-react";
import { notify } from "@/lib/notify";
import { useShop, type CustomerDetails } from "@/context/ShopContext";
import { isValidEmail, isValidPhone, type DeliveryMethod } from "@/lib/commerce";
import { formatNpr } from "@/data/catalog";
import {
  DemoNotice,
  EmptyState,
  Field,
  PageHeader,
  PriceSummary,
  fieldClass,
} from "@/components/common/Shared";

const provinces = ["Koshi", "Madhesh", "Bagmati", "Gandaki", "Lumbini", "Karnali", "Sudurpashchim"];
const initialForm: CustomerDetails = {
  fullName: "",
  email: "",
  phone: "",
  province: "",
  district: "",
  city: "",
  address: "",
  notes: "",
};


export function CheckoutPage() {
  const { cartProducts, user, placeOrder, ready } = useShop();
  const [form, setForm] = useState<CustomerDetails>(() =>
    user
      ? {
          ...initialForm,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          address: user.address,
        }
      : initialForm,
  );
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerDetails, string>>>({});
  const [delivery, setDelivery] = useState<DeliveryMethod>("standard");
  const [payment, setPayment] = useState<"cod" | "online">("cod");
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  function set(field: keyof CustomerDetails, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validate() {
    const next: typeof errors = {};
    if (form.fullName.trim().length < 3)
      next.fullName = "Enter your full name (at least 3 characters).";
    if (!isValidEmail(form.email)) next.email = "Enter a valid email address.";
    if (!isValidPhone(form.phone))
      next.phone = "Enter a valid Nepali phone number, e.g. 9841234567.";
    if (!form.province) next.province = "Select your province.";
    if (!form.district.trim()) next.district = "Enter your district.";
    if (!form.city.trim()) next.city = "Enter your city or municipality.";
    if (form.address.trim().length < 8) next.address = "Enter a complete delivery address.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!validate()) {
      notify.error("Check your details", "Please correct the highlighted fields.");
      document
        .querySelector<HTMLElement>("[role='alert']")
        ?.closest("label")
        ?.querySelector<HTMLElement>("input, select, textarea")
        ?.focus();
      return;
    }
    if (payment === "online") {
      notify.error("Online payment unavailable", "Choose Cash on Delivery for this demo.");
      return;
    }
    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 700));
    const order = placeOrder(form, delivery, payment);
    setSubmitting(false);
    if (order) {
      notify.success("Order placed", "Your mock order has been saved on this device.");
      router.push(`/order-success?order=${order.id}`);
    } else notify.error("Your cart is empty", "Add a product before checkout.");
  }

  const items = cartProducts.map(({ product, quantity }) => ({
    price: product.price,
    ...(product.oldPrice !== undefined ? { oldPrice: product.oldPrice } : {}),
    quantity,
  }));
  if (!ready)
    return (
      <div className="mx-auto max-w-7xl px-6 py-24 text-center text-muted-foreground">
        Loading checkout…
      </div>
    );
  if (cartProducts.length === 0)
    return (
      <>
        <PageHeader title="Checkout" />
        <div className="py-12">
          <EmptyState
            title="There is nothing to check out"
            description="Add at least one available product to your cart before starting checkout."
            action="Go to shop"
          />
        </div>
      </>
    );

  return (
    <>
      <PageHeader
        title="Secure Checkout"
        description="Complete the fields below to create a mock order saved only on this device."
      />
      <form
        onSubmit={submit}
        noValidate
        className="mx-auto grid max-w-7xl items-start gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_380px]"
      >
        <div className="space-y-6">
          <DemoNotice />
          <section className="rounded-2xl border border-border bg-background p-5 sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                1
              </span>
              <div>
                <h2 className="text-xl font-bold text-primary">Customer Information</h2>
                <p className="text-xs text-muted-foreground">
                  Where should this demo order be delivered?
                </p>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full Name" error={errors.fullName}>
                <input
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(event) => set("fullName", event.target.value)}
                  className={fieldClass}
                  placeholder="Your full name"
                />
              </Field>
              <Field label="Email Address" error={errors.email}>
                <input
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => set("email", event.target.value)}
                  className={fieldClass}
                  placeholder="name@example.com"
                />
              </Field>
              <Field label="Phone Number" error={errors.phone}>
                <input
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(event) => set("phone", event.target.value)}
                  className={fieldClass}
                  placeholder="9841234567"
                />
              </Field>
              <Field label="Province" error={errors.province}>
                <select
                  value={form.province}
                  onChange={(event) => set("province", event.target.value)}
                  className={fieldClass}
                >
                  <option value="">Select province</option>
                  {provinces.map((province) => (
                    <option key={province}>{province}</option>
                  ))}
                </select>
              </Field>
              <Field label="District" error={errors.district}>
                <input
                  value={form.district}
                  onChange={(event) => set("district", event.target.value)}
                  className={fieldClass}
                  placeholder="e.g. Kathmandu"
                />
              </Field>
              <Field label="City / Municipality" error={errors.city}>
                <input
                  value={form.city}
                  onChange={(event) => set("city", event.target.value)}
                  className={fieldClass}
                  placeholder="e.g. Kathmandu Metropolitan City"
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Complete Address" error={errors.address}>
                  <input
                    autoComplete="street-address"
                    value={form.address}
                    onChange={(event) => set("address", event.target.value)}
                    className={fieldClass}
                    placeholder="Street, ward, landmark"
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Order Notes" optional>
                  <textarea
                    value={form.notes}
                    onChange={(event) => set("notes", event.target.value)}
                    rows={3}
                    className={`${fieldClass} h-auto py-3`}
                    placeholder="Delivery instructions or other notes"
                  />
                </Field>
              </div>
            </div>
          </section>
          <section className="rounded-2xl border border-border bg-background p-5 sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                2
              </span>
              <h2 className="text-xl font-bold text-primary">Delivery Options</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <DeliveryOption
                selected={delivery === "standard"}
                onClick={() => setDelivery("standard")}
                icon={Truck}
                title="Standard Delivery"
                description="Estimated 3–5 days"
                price="Free above NPR 3,000"
              />
              <DeliveryOption
                selected={delivery === "express"}
                onClick={() => setDelivery("express")}
                icon={Zap}
                title="Express Delivery"
                description="Estimated 1–2 days"
                price="NPR 650"
              />
            </div>
          </section>
          <section className="rounded-2xl border border-border bg-background p-5 sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                3
              </span>
              <h2 className="text-xl font-bold text-primary">Payment Method</h2>
            </div>
            <label
              className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 ${payment === "cod" ? "border-primary bg-primary/5" : "border-border"}`}
            >
              <input
                type="radio"
                name="payment"
                checked={payment === "cod"}
                onChange={() => setPayment("cod")}
                className="h-4 w-4 accent-[var(--primary)]"
              />
              <Banknote className="h-5 w-5 text-primary" />
              <span>
                <span className="block text-sm font-semibold">Cash on Delivery</span>
                <span className="text-xs text-muted-foreground">
                  Demo selection only; no real order is placed.
                </span>
              </span>
            </label>
            <label className="mt-3 flex cursor-not-allowed items-center gap-4 rounded-xl border border-border bg-secondary p-4 opacity-65">
              <input type="radio" name="payment" disabled className="h-4 w-4" />
              <CreditCard className="h-5 w-5 text-primary" />
              <span>
                <span className="block text-sm font-semibold">
                  Online Payment{" "}
                  <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-[10px] uppercase text-primary">
                    Coming soon
                  </span>
                </span>
                <span className="text-xs text-muted-foreground">
                  Requires a real payment gateway and backend.
                </span>
              </span>
            </label>
          </section>
        </div>
        <aside className="rounded-2xl border border-border bg-secondary p-6 lg:sticky lg:top-36">
          <h2 className="text-xl font-bold text-primary">Your Order</h2>
          <div className="my-5 max-h-72 space-y-4 overflow-y-auto border-y border-border py-5">
            {cartProducts.map(({ product, quantity }) => (
              <div key={product.id} className="flex gap-3">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-background">
                  <FallbackImage
                    src={product.image}
                    alt=""
                    className="h-full w-full object-cover mix-blend-multiply"
                  />
                  <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-xs font-medium leading-5">{product.name}</p>
                  <p className="mt-1 text-xs font-bold text-primary">
                    {formatNpr(product.price * quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <PriceSummary items={items} delivery={delivery}>
            <button
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground transition hover:bg-navy disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Creating mock order…
                </>
              ) : (
                <>
                  <LockKeyhole className="h-4 w-4" />
                  Place Mock Order
                </>
              )}
            </button>
          </PriceSummary>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            No payment will be collected.
          </p>
        </aside>
      </form>
    </>
  );
}

function DeliveryOption({
  selected,
  onClick,
  icon: Icon,
  title,
  description,
  price,
}: {
  selected: boolean;
  onClick: () => void;
  icon: typeof Truck;
  title: string;
  description: string;
  price: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`rounded-xl border p-4 text-left transition ${selected ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
    >
      <Icon className="h-5 w-5 text-primary" />
      <span className="mt-3 block text-sm font-semibold">{title}</span>
      <span className="mt-1 block text-xs text-muted-foreground">{description}</span>
      <span className="mt-2 block text-xs font-semibold text-primary">{price}</span>
    </button>
  );
}
