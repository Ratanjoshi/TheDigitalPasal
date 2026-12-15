"use client";

import { useState, type FormEvent } from "react";

import { Check, Package, PackageCheck, Search, Truck } from "lucide-react";
import { demoOrder, useShop, type Order } from "@/context/ShopContext";
import { formatNpr } from "@/data/catalog";
import { DemoNotice, Field, PageHeader, fieldClass } from "@/components/common/Shared";

const statuses: Order["status"][] = [
  "Order Placed",
  "Order Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
];


export function TrackOrderPage({ initialOrder }: { initialOrder?: string | undefined }) {
  const { orders } = useShop();
  const [orderNumber, setOrderNumber] = useState(initialOrder ?? "");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<Order | null>(null);
  const [error, setError] = useState("");

  function track(event: FormEvent) {
    event.preventDefault();
    const normalizedPhone = phone.replace(/\D/g, "");
    const found = [...orders, demoOrder].find(
      (order) =>
        order.id.toLowerCase() === orderNumber.trim().toLowerCase() &&
        order.customer.phone.replace(/\D/g, "").endsWith(normalizedPhone),
    );
    if (!orderNumber.trim() || normalizedPhone.length < 7) {
      setError("Enter both your order number and phone number.");
      setResult(null);
    } else if (!found) {
      setError(
        "No matching mock order was found on this device. Check both details or use the demo order below.",
      );
      setResult(null);
    } else {
      setError("");
      setResult(found);
    }
  }

  return (
    <>
      <PageHeader
        title="Track Your Order"
        description="Enter the order number and phone used at checkout. Tracking only finds mock orders saved in this browser."
      />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="grid items-start gap-8 lg:grid-cols-[360px_1fr]">
          <aside>
            <form onSubmit={track} className="rounded-2xl border border-border bg-secondary p-6">
              <div className="space-y-5">
                <Field label="Order Number">
                  <input
                    value={orderNumber}
                    onChange={(event) => setOrderNumber(event.target.value)}
                    className={fieldClass}
                    placeholder="e.g. TDP-DEMO2026"
                  />
                </Field>
                <Field label="Phone Number">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    className={fieldClass}
                    placeholder="e.g. 9800000000"
                  />
                </Field>
              </div>
              {error && (
                <p role="alert" className="mt-4 text-xs leading-5 text-destructive">
                  {error}
                </p>
              )}
              <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">
                <Search className="h-4 w-4" />
                Track Mock Order
              </button>
            </form>
            <div className="mt-5">
              <DemoNotice>
                No live courier data is used. Try demo order <strong>TDP-DEMO2026</strong> with
                phone <strong>9800000000</strong>.
              </DemoNotice>
              <button
                onClick={() => {
                  setOrderNumber(demoOrder.id);
                  setPhone(demoOrder.customer.phone);
                  setError("");
                  setResult(null);
                }}
                className="mt-3 w-full rounded-full border border-primary px-4 py-2.5 text-xs font-semibold text-primary hover:bg-primary/5"
              >
                Fill demo tracking details
              </button>
            </div>
          </aside>
          <div>
            {result ? (
              <OrderTracking order={result} />
            ) : (
              <div className="flex min-h-96 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-secondary p-8 text-center">
                <Package className="h-12 w-12 text-primary" />
                <h2 className="mt-5 text-xl font-bold text-primary">
                  Your delivery journey appears here
                </h2>
                <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
                  Use the demo details or a mock order you created on this device.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function OrderTracking({ order }: { order: Order }) {
  const current = statuses.indexOf(order.status);
  return (
    <section className="rounded-2xl border border-border bg-background p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Order number</p>
          <h2 className="mt-1 text-xl font-bold text-primary">{order.id}</h2>
        </div>
        <div className="sm:text-right">
          <p className="text-xs text-muted-foreground">Estimated delivery</p>
          <p className="mt-1 font-semibold text-success">{order.estimatedDelivery}</p>
        </div>
      </div>
      <ol className="mt-8">
        {statuses.map((status, index) => (
          <li key={status} className="relative flex gap-4 pb-8 last:pb-0">
            {index < statuses.length - 1 && (
              <span
                className={`absolute left-[15px] top-8 h-[calc(100%-16px)] w-0.5 ${index < current ? "bg-success" : "bg-border"}`}
              />
            )}
            <span
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${index <= current ? "bg-success text-primary-foreground" : "bg-secondary text-muted-foreground"}`}
            >
              {index <= current ? (
                <Check className="h-4 w-4" />
              ) : index === 3 ? (
                <Truck className="h-4 w-4" />
              ) : (
                <PackageCheck className="h-4 w-4" />
              )}
            </span>
            <div>
              <p
                className={`text-sm font-semibold ${index <= current ? "text-primary" : "text-muted-foreground"}`}
              >
                {status}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {index < current
                  ? "Completed"
                  : index === current
                    ? "Current demo status"
                    : "Not started"}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-6 rounded-xl bg-secondary p-5">
        <p className="text-xs text-muted-foreground">
          {order.items.length} {order.items.length === 1 ? "product" : "products"} ·{" "}
          {order.deliveryMethod === "express" ? "Express" : "Standard"} delivery
        </p>
        <p className="mt-1 font-bold text-primary">Total: {formatNpr(order.total)}</p>
      </div>
    </section>
  );
}
