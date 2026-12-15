"use client";

import { FallbackImage } from "@/components/common/FallbackImage";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Box, ChevronRight, KeyRound, LogOut, Save, Settings, User, UserRound } from "lucide-react";
import { notify } from "@/lib/notify";
import { Pagination } from "@/components/common/Pagination";
import { paginate } from "@/lib/pagination";
import { useShop, type Order, type UserProfile } from "@/context/ShopContext";
import { formatNpr } from "@/data/catalog";
import { isValidEmail, isValidPassword, isValidPhone } from "@/lib/commerce";
import { DemoNotice, Field, PageHeader, fieldClass } from "@/components/common/Shared";

const tabs = [
  { id: "personal", label: "Personal Information", icon: User },
  { id: "orders", label: "My Orders", icon: Box },
  { id: "settings", label: "Account Settings", icon: Settings },
  { id: "password", label: "Change Password", icon: KeyRound },
] as const;
export type Tab = (typeof tabs)[number]["id"];


export function ProfilePage({ tab }: { tab: Tab }) {
  const { user, ready, orders, updateProfile, logout } = useShop();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile>({
    fullName: "",
    email: "",
    phone: "",
    address: "",
  });
  const [editing, setEditing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderPage, setOrderPage] = useState(1);
  const orderResult = paginate(orders, orderPage, 5);
  useEffect(() => {
    if (user) setProfile(user);
  }, [user]);

  if (!ready)
    return (
      <div className="py-24 text-center text-muted-foreground">Loading your local profile…</div>
    );
  if (!user)
    return (
      <>
        <PageHeader
          title="My Account"
          description="Sign in to your local demo profile to edit details and view mock orders."
        />
        <div className="mx-auto max-w-xl px-4 py-12 text-center">
          <UserRound className="mx-auto h-12 w-12 text-primary" />
          <h2 className="mt-5 text-2xl font-bold text-primary">You are not signed in</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Your cart and wishlist remain available without an account.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/login"
              className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
            >
              Demo Login
            </Link>
            <Link
              href="/register"
              className="rounded-full border border-primary px-6 py-3 text-sm font-semibold text-primary"
            >
              Register
            </Link>
          </div>
        </div>
      </>
    );

  function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (
      profile.fullName.trim().length < 3 ||
      !isValidEmail(profile.email) ||
      !isValidPhone(profile.phone)
    ) {
      notify.error("Check your details", "Name, email and Nepali phone number need correcting.");
      return;
    }
    updateProfile(profile);
    setEditing(false);
  }

  return (
    <>
      <PageHeader
        title={`Hello, ${user.fullName}`}
        description="Manage your locally saved details and frontend demonstration orders."
      />
      <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[260px_1fr]">
        <aside className="rounded-2xl border border-border bg-secondary p-4 lg:sticky lg:top-36">
          <div className="flex items-center gap-3 border-b border-border p-3 pb-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
              {user.fullName.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-primary">{user.fullName}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <nav aria-label="Account sections" className="mt-3 grid grid-cols-2 gap-1 lg:grid-cols-1">
            {tabs.map((item) => (
              <button
                key={item.id}
                onClick={() => router.push(`/profile?tab=${item.id}`)}
                aria-current={tab === item.id ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium ${tab === item.id ? "bg-primary text-primary-foreground" : "hover:bg-background"}`}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
                <ChevronRight className="ml-auto hidden h-3.5 w-3.5 lg:block" />
              </button>
            ))}
          </nav>
          <button
            onClick={() => {
              logout();
              router.push("/login");
            }}
            className="mt-4 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-destructive hover:bg-destructive/5"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </aside>
        <main className="min-w-0">
          {tab === "personal" && (
            <section className="rounded-2xl border border-border p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-primary">Personal Information</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    These details are stored only in this browser.
                  </p>
                </div>
                <button
                  onClick={() => setEditing((value) => !value)}
                  className="rounded-full border border-primary px-5 py-2.5 text-sm font-semibold text-primary"
                >
                  {editing ? "Cancel" : "Edit Profile"}
                </button>
              </div>
              <form onSubmit={saveProfile} className="mt-7 grid gap-5 sm:grid-cols-2">
                <Field label="Full Name">
                  <input
                    disabled={!editing}
                    value={profile.fullName}
                    onChange={(event) =>
                      setProfile((current) => ({ ...current, fullName: event.target.value }))
                    }
                    className={`${fieldClass} disabled:bg-secondary`}
                  />
                </Field>
                <Field label="Email">
                  <input
                    disabled={!editing}
                    type="email"
                    value={profile.email}
                    onChange={(event) =>
                      setProfile((current) => ({ ...current, email: event.target.value }))
                    }
                    className={`${fieldClass} disabled:bg-secondary`}
                  />
                </Field>
                <Field label="Phone">
                  <input
                    disabled={!editing}
                    value={profile.phone}
                    onChange={(event) =>
                      setProfile((current) => ({ ...current, phone: event.target.value }))
                    }
                    className={`${fieldClass} disabled:bg-secondary`}
                  />
                </Field>
                <Field label="Address" optional>
                  <input
                    disabled={!editing}
                    value={profile.address}
                    onChange={(event) =>
                      setProfile((current) => ({ ...current, address: event.target.value }))
                    }
                    className={`${fieldClass} disabled:bg-secondary`}
                    placeholder="Your default delivery address"
                  />
                </Field>
                {editing && (
                  <div className="sm:col-span-2">
                    <button className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
                      <Save className="h-4 w-4" />
                      Save Changes
                    </button>
                  </div>
                )}
              </form>
            </section>
          )}
          {tab === "orders" && (
            <section className="rounded-2xl border border-border p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-primary">My Mock Orders</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Orders created in this browser appear here.
              </p>
              {orders.length === 0 ? (
                <div className="mt-8 rounded-xl bg-secondary p-8 text-center">
                  <Box className="mx-auto h-8 w-8 text-primary" />
                  <p className="mt-3 font-semibold">No mock orders yet</p>
                  <Link
                    href="/shop"
                    className="mt-4 inline-block rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
                  >
                    Start shopping
                  </Link>
                </div>
              ) : (
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-sm">
                    <thead className="bg-secondary text-xs uppercase tracking-wider text-muted-foreground">
                      <tr>
                        <th className="rounded-l-lg px-4 py-3">Order ID</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Items</th>
                        <th className="px-4 py-3">Total</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="rounded-r-lg px-4 py-3">Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orderResult.items.map((order) => (
                        <tr key={order.id} className="border-b border-border">
                          <td className="px-4 py-4 font-semibold text-primary">{order.id}</td>
                          <td className="px-4 py-4">
                            {new Date(order.date).toLocaleDateString("en-GB")}
                          </td>
                          <td className="px-4 py-4">
                            {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                          </td>
                          <td className="px-4 py-4 font-semibold">{formatNpr(order.total)}</td>
                          <td className="px-4 py-4">
                            <span className="rounded-full bg-gold/15 px-2.5 py-1 text-xs font-semibold text-primary">
                              {order.status}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="font-semibold text-primary hover:underline"
                            >
                              View Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <Pagination
                currentPage={orderResult.currentPage}
                pageCount={orderResult.pageCount}
                onChange={setOrderPage}
                label="Order pagination"
              />
            </section>
          )}
          {tab === "settings" && <SettingsPanel email={user.email} />}
          {tab === "password" && <PasswordPanel />}
        </main>
      </div>
      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open) setSelectedOrder(null);
        }}
      >
        <DialogContent className="max-w-2xl rounded-2xl">
          <DialogTitle className="text-xl text-primary">Mock order {selectedOrder?.id}</DialogTitle>
          {selectedOrder && (
            <div>
              <DemoNotice />
              <div className="mt-5 space-y-3">
                {selectedOrder.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center gap-3 rounded-lg bg-secondary p-3"
                  >
                    <FallbackImage
                      src={item.image}
                      alt=""
                      className="h-14 w-14 rounded object-cover mix-blend-multiply"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{item.name}</p>
                      <p className="text-xs text-muted-foreground">Quantity {item.quantity}</p>
                    </div>
                    <p className="text-sm font-bold text-primary">
                      {formatNpr(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-right text-lg font-bold text-primary">
                Total {formatNpr(selectedOrder.total)}
              </p>
              <Link
                href={`/track-order?order=${selectedOrder.id}`}
                onClick={() => setSelectedOrder(null)}
                className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                Track this order
              </Link>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function SettingsPanel({ email }: { email: string }) {
  const [updates, setUpdates] = useState(true);
  return (
    <section className="rounded-2xl border border-border p-6 sm:p-8">
      <h2 className="text-2xl font-bold text-primary">Account Settings</h2>
      <DemoNotice>
        Local demo account: <strong>{email}</strong>. There is no remote account to delete or
        secure.
      </DemoNotice>
      <div className="mt-6 flex items-center justify-between gap-5 rounded-xl border border-border p-5">
        <div>
          <h3 className="font-semibold text-primary">Product update preference</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Save whether you want demo product updates.
          </p>
        </div>
        <button
          role="switch"
          aria-checked={updates}
          onClick={() => {
            setUpdates((value) => !value);
            notify.success("Preference saved", "Your product update setting was changed.");
          }}
          className={`relative h-7 w-12 shrink-0 rounded-full transition ${updates ? "bg-primary" : "bg-border"}`}
        >
          <span
            className={`absolute top-1 h-5 w-5 rounded-full bg-primary-foreground transition ${updates ? "left-6" : "left-1"}`}
          />
        </button>
      </div>
      <div className="mt-5 rounded-xl bg-secondary p-5">
        <h3 className="font-semibold text-primary">Data storage</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Profile, cart, wishlist and orders stay in local browser storage. Clearing browser site
          data removes them.
        </p>
      </div>
    </section>
  );
}

function PasswordPanel() {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!form.current) {
      notify.error("Current password required", "Enter your current demo password to continue.");
      return;
    }
    if (!isValidPassword(form.next)) {
      notify.error("Weak new password", "Use 8+ characters with a letter and a number.");
      return;
    }
    if (form.next !== form.confirm) {
      notify.error("Passwords do not match", "Re-enter the new password to confirm it.");
      return;
    }
    setForm({ current: "", next: "", confirm: "" });
    notify.success("Password form checked", "This demo does not change your password.");
  }
  return (
    <section className="max-w-xl rounded-2xl border border-border p-6 sm:p-8">
      <h2 className="text-2xl font-bold text-primary">Change Password</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        This validates the UI only. A real password change requires secure backend authentication.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-5">
        <Field label="Current Demo Password">
          <input
            type="password"
            value={form.current}
            onChange={(event) =>
              setForm((current) => ({ ...current, current: event.target.value }))
            }
            className={fieldClass}
          />
        </Field>
        <Field label="New Demo Password">
          <input
            type="password"
            value={form.next}
            onChange={(event) => setForm((current) => ({ ...current, next: event.target.value }))}
            className={fieldClass}
          />
        </Field>
        <Field label="Confirm New Password">
          <input
            type="password"
            value={form.confirm}
            onChange={(event) =>
              setForm((current) => ({ ...current, confirm: event.target.value }))
            }
            className={fieldClass}
          />
        </Field>
        <button className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
          Validate Password Change
        </button>
      </form>
    </section>
  );
}
