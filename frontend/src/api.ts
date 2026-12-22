const API = (import.meta.env.VITE_API_URL as string | undefined) || "/api";

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data as T;
}

export function money(cents: number, currency = "USD") {
  return (cents/100).toLocaleString(undefined, { style: "currency", currency});
}

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  priceCents: number;
  currency: string;
};

export type OrderItem = {
  id: string;
  priceCents: number;
  licenseKey: string | null;
  product: { name: string; slug: string };
};

export type Order = {
  id: string;
  status: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  totalCents: number;
  createdAt: string;
  items: OrderItem[];
};
