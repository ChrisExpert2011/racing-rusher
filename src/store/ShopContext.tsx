import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { products as seedProducts, type Product } from "../data/products";

export type CartLine = { id: string; qty: number };
export type Toast = { id: number; title: string; message: string; tone: "success" | "info" | "error" };
export type OrderStatus = "Processing" | "Shipped" | "Delivered" | "Cancelled";
export type Order = {
  id: string;
  date: string;
  customer: { name: string; email: string; address: string; city: string; state: string; zip: string };
  items: { id: string; name: string; price: number; qty: number; image: string }[];
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
};

type ShopState = {
  products: Product[];
  cart: CartLine[];
  wishlist: string[];
  query: string;
  cartCount: number;
  cartSubtotal: number;
  lines: { product: Product; qty: number }[];
  toasts: Toast[];
  orders: Order[];
  adminAuthed: boolean;
  addToCart: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  toggleWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;
  setQuery: (query: string) => void;
  notify: (title: string, message: string, tone?: Toast["tone"]) => void;
  dismissToast: (id: number) => void;
  placeOrder: (order: Omit<Order, "id" | "date" | "status">) => Order;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  saveProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  adminLogin: (password: string) => boolean;
  adminLogout: () => void;
  resetCatalog: () => void;
};

const ShopContext = createContext<ShopState | null>(null);
const ADMIN_KEY = "nova-admin";
const ADMIN_PASS = "nova2026";

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Product[]>(() => load("nova-products", seedProducts));
  const [cart, setCart] = useState<CartLine[]>(() => load("nova-cart", []));
  const [wishlist, setWishlist] = useState<string[]>(() => load("nova-wishlist", []));
  const [orders, setOrders] = useState<Order[]>(() => load("nova-orders-v2", []));
  const [adminAuthed, setAdminAuthed] = useState(() => localStorage.getItem(ADMIN_KEY) === "1");
  const [query, setQuery] = useState("");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  useEffect(() => { localStorage.setItem("nova-products", JSON.stringify(catalog)); }, [catalog]);
  useEffect(() => { localStorage.setItem("nova-cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem("nova-wishlist", JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => { localStorage.setItem("nova-orders-v2", JSON.stringify(orders)); }, [orders]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((title: string, message: string, tone: Toast["tone"] = "success") => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { id, title, message, tone }]);
    window.setTimeout(() => dismissToast(id), 4200);
  }, [dismissToast]);

  const addToCart = useCallback((id: string, qty = 1) => {
    const product = catalog.find((p) => p.id === id);
    if (!product) return;
    setCart((prev) => {
      const existing = prev.find((line) => line.id === id);
      if (existing) return prev.map((line) => (line.id === id ? { ...line, qty: Math.min(line.qty + qty, product.stock) } : line));
      return [...prev, { id, qty: Math.min(qty, Math.max(product.stock, 1)) }];
    });
    notify("Added to cart", `${product.name} is in your cart.`, "success");
  }, [catalog, notify]);

  const setQty = useCallback((id: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((line) => line.id !== id)
        : prev.map((line) => {
            const product = catalog.find((p) => p.id === id);
            return line.id === id ? { ...line, qty: Math.min(qty, product?.stock ?? 99) } : line;
          }),
    );
  }, [catalog]);

  const removeFromCart = useCallback((id: string) => {
    setCart((prev) => prev.filter((line) => line.id !== id));
    notify("Removed from cart", "The item has been removed.", "info");
  }, [notify]);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback((id: string) => {
    const product = catalog.find((p) => p.id === id);
    setWishlist((prev) => {
      const saved = prev.includes(id);
      notify(saved ? "Removed from wishlist" : "Saved to wishlist", product ? `${product.name} ${saved ? "removed from" : "added to"} your wishlist.` : "", "info");
      return saved ? prev.filter((x) => x !== id) : [...prev, id];
    });
  }, [catalog, notify]);

  const isWishlisted = useCallback((id: string) => wishlist.includes(id), [wishlist]);

  const lines = useMemo(
    () => cart.map((line) => {
      const product = catalog.find((p) => p.id === line.id);
      return product ? { product, qty: line.qty } : null;
    }).filter((line): line is { product: Product; qty: number } => line !== null),
    [cart, catalog],
  );

  const cartCount = useMemo(() => cart.reduce((sum, line) => sum + line.qty, 0), [cart]);
  const cartSubtotal = useMemo(() => lines.reduce((sum, line) => sum + line.product.price * line.qty, 0), [lines]);

  const placeOrder = useCallback((input: Omit<Order, "id" | "date" | "status">) => {
    const order: Order = {
      ...input,
      id: `NV-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toISOString(),
      status: "Processing",
    };
    setOrders((prev) => [order, ...prev]);
    setCatalog((prev) => prev.map((p) => {
      const item = input.items.find((i) => i.id === p.id);
      return item ? { ...p, stock: Math.max(0, p.stock - item.qty) } : p;
    }));
    return order;
  }, []);

  const updateOrderStatus = useCallback((id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    notify("Order updated", `${id} marked as ${status.toLowerCase()}.`, "info");
  }, [notify]);

  const saveProduct = useCallback((product: Product) => {
    setCatalog((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      notify(exists ? "Product updated" : "Product added", `${product.name} has been ${exists ? "updated" : "added to the catalog"}.`, "success");
      return exists ? prev.map((p) => (p.id === product.id ? product : p)) : [product, ...prev];
    });
  }, [notify]);

  const deleteProduct = useCallback((id: string) => {
    const product = catalog.find((p) => p.id === id);
    setCatalog((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((l) => l.id !== id));
    notify("Product removed", product ? `${product.name} was removed from the catalog.` : "Product removed.", "info");
  }, [catalog, notify]);

  const adminLogin = useCallback((password: string) => {
    const ok = password === ADMIN_PASS;
    if (ok) { localStorage.setItem(ADMIN_KEY, "1"); setAdminAuthed(true); notify("Welcome back", "You're signed in to the admin panel.", "success"); }
    else notify("Incorrect password", "Use the demo admin password shown on the page.", "error");
    return ok;
  }, [notify]);

  const adminLogout = useCallback(() => {
    localStorage.removeItem(ADMIN_KEY);
    setAdminAuthed(false);
    notify("Signed out", "Admin session ended.", "info");
  }, [notify]);

  const resetCatalog = useCallback(() => {
    setCatalog(seedProducts);
    notify("Catalog reset", "Products were restored to the default catalog.", "info");
  }, [notify]);

  const value: ShopState = {
    products: catalog, cart, wishlist, query, cartCount, cartSubtotal, lines, toasts, orders, adminAuthed,
    addToCart, setQty, removeFromCart, clearCart, toggleWishlist, isWishlisted, setQuery, notify, dismissToast,
    placeOrder, updateOrderStatus, saveProduct, deleteProduct, adminLogin, adminLogout, resetCatalog,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
