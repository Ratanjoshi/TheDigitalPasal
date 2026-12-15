"use client";

import { FallbackImage } from "@/components/common/FallbackImage";
import Link from "next/link";
import { ArrowRight, Check, MapPin, PackageCheck } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { formatNpr } from "@/data/catalog";
import { DemoNotice, EmptyState } from "@/components/common/Shared";


export function OrderSuccessPage({ orderId }: { orderId?: string | undefined }) {
  const { orders, ready } = useShop();
  if (!ready)
    return <div className="py-24 text-center text-muted-foreground">Loading your mock order…</div>;
  const order = orders.find((item) => item.id === orderId) ?? (!orderId ? orders[0] : undefined);
  if (!order)
    return (
      <div className="py-16">
        <EmptyState
          title="Mock order not found"
          description="Orders are saved only in this browser. Place a new mock order or track an existing order number."
          action="Go to shop"
        />
      </div>
    );
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success/10 text-success">
          <Check className="h-10 w-10" strokeWidth={2.5} />
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
          Frontend demo complete
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">
          Your Mock Order Has Been Placed!
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
          Thanks, {order.customer.fullName}. This order is saved on this device only. No shop,
          courier or payment provider has received it.
        </p>
      </div>
      <div className="mt-8">
        <DemoNotice />
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-border bg-secondary p-6">
          <h2 className="text-lg font-bold text-primary">Order details</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Order number</dt>
              <dd className="mt-1 font-bold text-primary">{order.id}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Order date</dt>
              <dd className="mt-1">
                {new Date(order.date).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Payment method</dt>
              <dd className="mt-1">Cash on Delivery</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Estimated delivery</dt>
              <dd className="mt-1 font-semibold text-success">{order.estimatedDelivery}</dd>
            </div>
          </dl>
        </section>
        <section className="rounded-2xl border border-border p-6">
          <MapPin className="h-6 w-6 text-primary" />
          <h2 className="mt-3 text-lg font-bold text-primary">Delivery address</h2>
          <address className="mt-4 text-sm not-italic leading-7 text-muted-foreground">
            <strong className="text-foreground">{order.customer.fullName}</strong>
            <br />
            {order.customer.address}
            <br />
            {order.customer.city}, {order.customer.district}
            <br />
            {order.customer.province}, Nepal
            <br />
            {order.customer.phone}
          </address>
        </section>
      </div>
      <section className="mt-6 overflow-hidden rounded-2xl border border-border">
        <div className="flex items-center gap-3 border-b border-border bg-secondary px-6 py-4">
          <PackageCheck className="h-5 w-5 text-primary" />
          <h2 className="font-bold text-primary">Order summary</h2>
        </div>
        <div className="p-6">
          {order.items.map((item) => (
            <div
              key={item.productId}
              className="flex items-center gap-4 border-b border-border py-4 first:pt-0 last:border-0"
            >
              <FallbackImage
                src={item.image}
                alt=""
                className="h-16 w-16 rounded-lg bg-surface object-cover mix-blend-multiply"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{item.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">Quantity: {item.quantity}</p>
              </div>
              <p className="text-sm font-bold text-primary">
                {formatNpr(item.price * item.quantity)}
              </p>
            </div>
          ))}
          <dl className="ml-auto mt-5 max-w-xs space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Discount</dt>
              <dd className="text-success">−{formatNpr(order.discount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Delivery</dt>
              <dd>{order.shipping ? formatNpr(order.shipping) : "Free"}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-primary">
              <dt>Total</dt>
              <dd>{formatNpr(order.total)}</dd>
            </div>
          </dl>
        </div>
      </section>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href={`/track-order?order=${order.id}`}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-navy"
        >
          Track Your Order
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center rounded-full border border-border px-6 py-3 text-sm font-semibold text-primary hover:border-primary"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
