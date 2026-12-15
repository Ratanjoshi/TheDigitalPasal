"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { getProductById, products, type Product } from "@/data/catalog";
import { calculateTotals, clampQuantity, type DeliveryMethod } from "@/lib/commerce";
import { readStorage, writeStorage } from "@/lib/storage";
import { getNameFromEmail } from "@/lib/user";

export type CartLine = { productId: string; quantity: number };
export type UserProfile = { fullName: string; email: string; phone: string; address: string };
export type OrderItem = {
  productId: string;
  name: string;
  image: string;
  price: number;
  oldPrice?: number;
  quantity: number;
};
export type CustomerDetails = {
  fullName: string;
  email: string;
  phone: string;
  province: string;
  district: string;
  city: string;
  address: string;
  notes: string;
};
export type Order = {
  id: string;
  date: string;
  customer: CustomerDetails;
  items: OrderItem[];
  deliveryMethod: DeliveryMethod;
  paymentMethod: "cod" | "online";
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: "Order Placed" | "Order Confirmed" | "Processing" | "Shipped" | "Delivered";
  estimatedDelivery: string;
};

export const demoOrder: Order = {
  id: "TDP-DEMO2026",
  date: "2026-12-09T10:30:00.000Z",
  customer: {
    fullName: "Demo Customer",
    email: "demo@example.com",
    phone: "9800000000",
    province: "Bagmati",
    district: "Kathmandu",
    city: "Kathmandu",
    address: "New Road, Kathmandu",
    notes: "",
  },
  items: [
    {
      productId: "p22",
      name: "Buds Air 3 True Wireless",
      image: getProductById("p22")!.image,
      price: 9999,
      oldPrice: 12999,
      quantity: 1,
    },
  ],
  deliveryMethod: "express",
  paymentMethod: "cod",
  subtotal: 12999,
  discount: 3000,
  shipping: 650,
  total: 10649,
  status: "Shipped",
  estimatedDelivery: "13 December 2026",
};

type ShopContextValue = {
  ready: boolean;
  cart: CartLine[];
  cartProducts: Array<{ product: Product; quantity: number }>;
  cartCount: number;
  wishlist: string[];
  orders: Order[];
  user: UserProfile | null;
  recentlyViewed: string[];
  addToCart: (productId: string, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  placeOrder: (
    customer: CustomerDetails,
    deliveryMethod: DeliveryMethod,
    paymentMethod: "cod" | "online",
  ) => Order | null;
  login: (email: string, remember?: boolean) => void;
  register: (profile: UserProfile) => void;
  socialLogin: (account: { fullName: string; email: string }) => void;
  logout: () => void;
  updateProfile: (profile: UserProfile) => void;
  addRecentlyViewed: (productId: string) => void;
  totals: ReturnType<typeof calculateTotals>;
};

const ShopContext = createContext<ShopContextValue | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [registeredProfile, setRegisteredProfile] = useState<UserProfile | null>(null);
  const [rememberUser, setRememberUser] = useState(true);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);

  useEffect(() => {
    setCart(
      readStorage<CartLine[]>("tdp-cart", []).filter((line) => getProductById(line.productId)),
    );
    setWishlist(readStorage<string[]>("tdp-wishlist", []).filter((id) => getProductById(id)));
    setOrders(readStorage<Order[]>("tdp-orders", []));
    setUser(readStorage<UserProfile | null>("tdp-user", null));
    setRegisteredProfile(readStorage<UserProfile | null>("tdp-registered-profile", null));
    setRecentlyViewed(readStorage<string[]>("tdp-recent", []));
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) writeStorage("tdp-cart", cart);
  }, [ready, cart]);
  useEffect(() => {
    if (ready) writeStorage("tdp-wishlist", wishlist);
  }, [ready, wishlist]);
  useEffect(() => {
    if (ready) writeStorage("tdp-orders", orders);
  }, [ready, orders]);
  useEffect(() => {
    if (ready) writeStorage("tdp-user", rememberUser ? user : null);
  }, [ready, user, rememberUser]);
  useEffect(() => {
    if (ready) writeStorage("tdp-registered-profile", registeredProfile);
  }, [ready, registeredProfile]);
  useEffect(() => {
    if (ready) writeStorage("tdp-recent", recentlyViewed);
  }, [ready, recentlyViewed]);

  const cartProducts = useMemo(
    () =>
      cart.flatMap((line) => {
        const product = getProductById(line.productId);
        return product ? [{ product, quantity: line.quantity }] : [];
      }),
    [cart],
  );
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const totals = useMemo(
    () =>
      calculateTotals(
        cartProducts.map(({ product, quantity }) => ({
          price: product.price,
          ...(product.oldPrice !== undefined ? { oldPrice: product.oldPrice } : {}),
          quantity,
        })),
      ),
    [cartProducts],
  );

  function addToCart(productId: string, quantity = 1) {
    const product = getProductById(productId);
    if (!product || product.stock === 0) {
      toast.error("Out of stock", { description: "This product is currently unavailable." });
      return;
    }
    const current = cart.find((line) => line.productId === productId)?.quantity ?? 0;
    const next = clampQuantity(current + quantity, product.stock);
    if (current === next) {
      toast.info("Stock limit reached", {
        description: `Only ${product.stock} units of ${product.name} are available.`,
      });
      return;
    }
    setCart((lines) =>
      lines.some((line) => line.productId === productId)
        ? lines.map((line) => (line.productId === productId ? { ...line, quantity: next } : line))
        : [...lines, { productId, quantity: next }],
    );
    toast.success("Success", {
      description: "Product added to cart",
      action: { label: "View cart", onClick: () => window.location.assign("/cart") },
    });
  }

  function updateQuantity(productId: string, quantity: number) {
    const product = getProductById(productId);
    if (!product) return;
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const next = clampQuantity(quantity, product.stock);
    setCart((current) =>
      current.map((line) => (line.productId === productId ? { ...line, quantity: next } : line)),
    );
    if (quantity > product.stock)
      toast.info("Stock limit reached", {
        description: `Only ${product.stock} units are available.`,
      });
    else toast.success("Success", { description: "Cart updated successfully" });
  }

  function removeFromCart(productId: string) {
    const product = getProductById(productId);
    setCart((current) => current.filter((line) => line.productId !== productId));
    toast.success("Success", { description: "Removed from cart" });
  }

  function clearCart() {
    setCart([]);
  }

  function toggleWishlist(productId: string) {
    const product = getProductById(productId);
    if (!product) return;
    const saved = wishlist.includes(productId);
    setWishlist((current) =>
      saved ? current.filter((id) => id !== productId) : [...current, productId],
    );
    toast.success("Success", {
      description: saved ? "Removed from wishlist" : "Saved to wishlist",
    });
  }

  function placeOrder(
    customer: CustomerDetails,
    deliveryMethod: DeliveryMethod,
    paymentMethod: "cod" | "online",
  ) {
    if (cartProducts.length === 0 || paymentMethod === "online") return null;
    const items: OrderItem[] = cartProducts.map(({ product, quantity }) => ({
      productId: product.id,
      name: product.name,
      image: product.image,
      price: product.price,
      ...(product.oldPrice !== undefined ? { oldPrice: product.oldPrice } : {}),
      quantity,
    }));
    const orderTotals = calculateTotals(items, deliveryMethod);
    const now = new Date();
    const estimated = new Date(now);
    estimated.setDate(estimated.getDate() + (deliveryMethod === "express" ? 2 : 5));
    const order: Order = {
      id: `TDP-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getTime()).slice(-6)}`,
      date: now.toISOString(),
      customer,
      items,
      deliveryMethod,
      paymentMethod,
      ...orderTotals,
      status: "Order Placed",
      estimatedDelivery: estimated.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    };
    setOrders((current) => [order, ...current]);
    setCart([]);
    return order;
  }

  function login(email: string, remember = true) {
    setRememberUser(remember);
    const profile =
      registeredProfile?.email.toLowerCase() === email.toLowerCase()
        ? registeredProfile
        : { fullName: getNameFromEmail(email), email, phone: "", address: "" };
    setUser(profile);
  }
  function register(profile: UserProfile) {
    setRememberUser(true);
    setRegisteredProfile(profile);
    setUser(profile);
  }
  function socialLogin(account: { fullName: string; email: string }) {
    setRememberUser(true);
    setUser({ ...account, phone: "", address: "" });
  }
  function logout() {
    setUser(null);
    toast.success("Success", { description: "Signed out successfully" });
  }
  function updateProfile(profile: UserProfile) {
    setUser(profile);
    setRegisteredProfile(profile);
    toast.success("Success", { description: "Profile updated successfully" });
  }
  const addRecentlyViewed = useCallback((productId: string) => {
    setRecentlyViewed((current) =>
      [productId, ...current.filter((id) => id !== productId)].slice(0, 4),
    );
  }, []);

  const value: ShopContextValue = {
    ready,
    cart,
    cartProducts,
    cartCount,
    wishlist,
    orders,
    user,
    recentlyViewed,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    placeOrder,
    login,
    register,
    socialLogin,
    logout,
    updateProfile,
    addRecentlyViewed,
    totals,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used inside ShopProvider");
  return context;
}

export const allProducts = products;
