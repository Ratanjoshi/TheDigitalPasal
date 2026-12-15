import { format, getHours } from "date-fns";
import { useAppSelector } from "@/redux/store/hooks";
import { checkViewAccessList } from "@/utils/accessHelper";
import { useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Shirt,
  UserCheck,
  CircleDollarSign,
  ShoppingBag,
  ClipboardList,
  Landmark,
  Plus,
  type LucideIcon,
} from "lucide-react";
import {
  ORDER_LIST_ROUTE,
  ORDER_ADD_ROUTE,
  PRODUCT_LIST_ROUTE,
  PRODUCT_ADD_ROUTE,
} from "@/routes/routeNames";

const getPartOfDay = (date: Date = new Date()): string => {
  const hour = getHours(date);
  if (hour >= 0 && hour < 6) return "Night";
  if (hour >= 6 && hour < 12) return "Morning";
  if (hour >= 12 && hour < 18) return "Afternoon";
  return "Evening";
};

type QuickLink = {
  label: string;
  path: string;
  access: string;
  icon: LucideIcon;
};

const quickLinks: QuickLink[] = [
  { label: "Sales", path: ORDER_LIST_ROUTE, access: "Order", icon: ShoppingCart },
  { label: "Products", path: PRODUCT_LIST_ROUTE, access: "Product", icon: Shirt },
  { label: "Customers", path: "/admin/customer/list", access: "Customer", icon: UserCheck },
  { label: "Revenue", path: "/admin/revenue/list", access: "Revenue", icon: CircleDollarSign },
  { label: "Purchases", path: "/admin/purchase/list", access: "Purchase", icon: ShoppingBag },
  { label: "Reports", path: "/admin/daily-reports", access: "Daily Reports", icon: ClipboardList },
  { label: "Accounts", path: "/admin/account/list", access: "Account", icon: Landmark },
];

export default function DashboardHeader() {
  const navigate = useNavigate();
  const profileUsername = useAppSelector((state) => state.profile.username);
  const authUsername = useAppSelector((state) => state.auth.username);
  const userName = profileUsername || authUsername;
  const viewAccess = checkViewAccessList();
  const todayDate = format(new Date(), "EEEE, MMMM do");

  const links = quickLinks.filter((l) => viewAccess.includes(l.access));
  const canSell = viewAccess.includes("Order");
  const canAddProduct = viewAccess.includes("Product");

  return (
    <div className="relative w-full overflow-hidden rounded-2xl bg-primaryColor text-white shadow-md">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white motion-reduce:animate-none motion-safe:animate-bubble-float"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-4 top-1/2 h-28 w-28 -translate-y-1/2 rounded-full bg-white motion-reduce:animate-none motion-safe:animate-bubble-float-alt [animation-delay:2s]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[-1.5rem] left-[28%] h-32 w-32 rounded-full bg-white motion-reduce:animate-none motion-safe:animate-bubble-float-slow [animation-delay:1.5s]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-8 left-[55%] h-16 w-16 rounded-full bg-white motion-reduce:animate-none motion-safe:animate-bubble-float-alt [animation-delay:3.5s]"
      />

      <div className="relative px-6 py-6 sm:px-8 sm:py-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <p className="text-sm text-white/70 font-medium">{todayDate}</p>
            <h1 className="mt-1 text-2xl sm:text-[1.75rem] font-bold tracking-tight leading-tight">
              Good {getPartOfDay()}, {userName}
            </h1>
          </div>

          {(canSell || canAddProduct) && (
            <div className="flex flex-wrap gap-2 shrink-0">
              {canSell && (
                <button
                  type="button"
                  onClick={() => navigate(ORDER_ADD_ROUTE)}
                  className="inline-flex items-center gap-2 rounded-lg bg-white text-primaryColor px-4 py-2.5 text-sm font-semibold hover:bg-white/90 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  New Sale
                </button>
              )}
              {canAddProduct && (
                <button
                  type="button"
                  onClick={() => navigate(PRODUCT_ADD_ROUTE)}
                  className="inline-flex items-center gap-2 rounded-lg bg-white/15 text-white border border-white/25 px-4 py-2.5 text-sm font-medium hover:bg-white/25 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  Add Product
                </button>
              )}
            </div>
          )}
        </div>

        {links.length > 0 && (
          <div className="mt-6 pt-5 border-t border-white/15">
            <p className="text-xs font-medium text-white/60 uppercase tracking-wider mb-3">
              Quick access
            </p>
            <div className="flex flex-wrap gap-2">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <button
                    key={link.label}
                    type="button"
                    onClick={() => navigate(link.path)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 px-3.5 py-1.5 text-sm font-medium text-white/95 transition-colors"
                  >
                    <Icon className="h-3.5 w-3.5 opacity-80" />
                    {link.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
