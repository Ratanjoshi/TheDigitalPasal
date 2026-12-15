"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Box, Heart, LogOut, User } from "lucide-react";
import { useShop } from "@/context/ShopContext";
import { getFirstName } from "@/lib/user";

const itemClass =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-primary hover:bg-accent";

const triggerClass =
  "flex flex-col items-center gap-1.5 rounded-xl border border-transparent p-1.5 text-primary sm:p-2 transition hover:bg-secondary lg:min-w-14";

export function AccountMenu() {
  const { user, logout } = useShop();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const label = user ? `Hi, ${getFirstName(user.fullName)}` : "Login";

  if (!user) {
    return (
      <Link href="/login" aria-label="Login" className={triggerClass}>
        <User className="h-5 w-5" />
        <span className="hidden text-[10px] font-bold text-muted-foreground lg:block">{label}</span>
      </Link>
    );
  }

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className={triggerClass}
      >
        <User className="h-5 w-5" />
        <span className="max-w-14 truncate text-[10px] font-bold sm:max-w-16 lg:max-w-24">
          {label}
        </span>
      </button>
      {open && (
        <div className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-52 rounded-2xl border border-border bg-background p-2 shadow-lift motion-safe:animate-[menu-enter_0.18s_ease-out]">
          <Link href="/profile?tab=personal" onClick={() => setOpen(false)} className={itemClass}>
            <User className="h-4 w-4" /> My profile
          </Link>
          <Link href="/profile?tab=orders" onClick={() => setOpen(false)} className={itemClass}>
            <Box className="h-4 w-4" /> My orders
          </Link>
          <Link href="/wishlist" onClick={() => setOpen(false)} className={itemClass}>
            <Heart className="h-4 w-4" /> Wishlist
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              logout();
              router.push("/");
            }}
            className={itemClass}
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
