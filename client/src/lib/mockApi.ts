export type GPayConnection = {
  upiId: string;
  displayName: string;
  verified: boolean;
  connectedAt: number;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  authProvider?: "local" | "google";
  avatar?: string;
  phone?: string;
  city?: string;
  gpay?: GPayConnection | null;
  createdAt: number;
};

export type PaymentStatus =
  | "INITIATED"
  | "PAID"
  | "PENDING_COD"
  | "REFUNDED"
  | "FAILED"
  | "VOID";

export type PersistedTransaction = {
  id: string;
  orderNumber: string;
  userId?: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone?: string;
  amount: number;
  subtotal: number;
  discount: number;
  delivery: number;
  gstIncluded: number;
  currency: "INR";
  method: string;
  upiId?: string;
  paypalEmail?: string;
  cardLast4?: string;
  status: PaymentStatus;
  gatewayRef: string;
  createdAt: number;
  paidAt?: number;
};

export type PersistedOrder = {
  number: string;
  trackingNumber?: string;
  userId?: string;
  transactionId?: string;
  paymentStatus?: PaymentStatus;
  name: string;
  email: string;
  phone?: string;
  address: string;
  city: string;
  state?: string;
  zip: string;
  method: string;
  upiId?: string;
  paypalEmail?: string;
  cardLast4?: string;
  subtotal?: number;
  discount?: number;
  delivery?: number;
  gstIncluded?: number;
  total: number;
  items: {
    id: number;
    name: string;
    price: number;
    qty: number;
    image?: string;
    color?: string;
    size?: string;
    category?: string;
  }[];
  status: string;
  created: number;
};

export type InitiatedPayment = {
  transactionId: string;
  orderNumber: string;
  gatewayRef: string;
  currency: "INR";
  subtotal: number;
  discount: number;
  delivery: number;
  gstIncluded: number;
  amount: number;
  method: string;
  upiId?: string;
  paypalEmail?: string;
  cardLast4?: string;
  buyerName: string;
  buyerEmail: string;
};

export type ProductInsight = {
  productId: number;
  name: string;
  category: string;
  image: string;
  purchases: number;
  uniqueBuyers: number;
  revenueINR: number;
  cartAdds: number;
  wishlists: number;
  views: number;
  score: number;
  badge: string;
  lastActivityAt: number;
};

export type ProductActivityEvent = {
  id: string;
  productId: number;
  productName: string;
  category?: string;
  image?: string;
  event: "view" | "wishlist" | "cart";
  userEmail?: string;
  userName?: string;
  createdAt: number;
};

export type SalesDatabase = {
  summary: {
    totalBuyers: number;
    totalRegisteredUsers: number;
    totalOrders: number;
    totalTransactions: number;
    revenueINR: number;
    codPendingINR: number;
    refundedINR: number;
    paidCount: number;
    codCount: number;
    refundedCount: number;
    trackedEventsCount?: number;
  };
  buyers: {
    userId: string;
    name: string;
    email: string;
    phone: string;
    city: string;
    gpayUpiId: string | null;
    orderCount: number;
    totalSpent: number;
    lastOrderAt: number;
  }[];
  orders: PersistedOrder[];
  transactions: PersistedTransaction[];
  productInsights: ProductInsight[];
  recentEvents: ProductActivityEvent[];
};

const TOKEN_KEY = "luma-token";
const USER_KEY = "luma-user";

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function saveSession(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function authHeaders(): Record<string, string> {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchAuthConfig(): Promise<{ googleClientId: string }> {
  try {
    const response = await fetch("/api/mock/auth/config");
    if (!response.ok) return { googleClientId: "" };
    return (await response.json()) as { googleClientId: string };
  } catch {
    return { googleClientId: "" };
  }
}

export async function mockGoogleAuth(
  credential: string
): Promise<{ user: AuthUser; wishlist: number[] }> {
  const response = await fetch("/api/mock/auth/google", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Google sign-in failed.");
  }
  saveSession(payload.token, payload.user);
  return {
    user: payload.user as AuthUser,
    wishlist: Array.isArray(payload.wishlist) ? payload.wishlist : [],
  };
}

export async function mockAuth(
  mode: "login" | "register",
  data: { name?: string; email: string; password: string }
): Promise<{ user: AuthUser; wishlist: number[] }> {
  const response = await fetch(`/api/mock/auth/${mode}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Unable to continue.");
  }
  saveSession(payload.token, payload.user);
  return {
    user: payload.user as AuthUser,
    wishlist: Array.isArray(payload.wishlist) ? payload.wishlist : [],
  };
}

export async function fetchMe(): Promise<{
  user: AuthUser;
  wishlist: number[];
}> {
  const response = await fetch("/api/mock/auth/me", { headers: authHeaders() });
  if (!response.ok) throw new Error("Not authenticated");
  const payload = await response.json();
  localStorage.setItem(USER_KEY, JSON.stringify(payload.user));
  return {
    user: payload.user as AuthUser,
    wishlist: Array.isArray(payload.wishlist) ? payload.wishlist : [],
  };
}

export async function updateProfile(updates: {
  name?: string;
  phone?: string;
  city?: string;
}): Promise<AuthUser> {
  const response = await fetch("/api/mock/auth/profile", {
    method: "PATCH",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Unable to update profile.");
  }
  localStorage.setItem(USER_KEY, JSON.stringify(payload.user));
  return payload.user as AuthUser;
}

export async function connectGPay(input: {
  upiId: string;
  displayName?: string;
}): Promise<AuthUser> {
  const response = await fetch("/api/mock/auth/gpay", {
    method: "PUT",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Unable to connect Google Pay.");
  }
  localStorage.setItem(USER_KEY, JSON.stringify(payload.user));
  return payload.user as AuthUser;
}

export async function disconnectGPay(): Promise<AuthUser> {
  const response = await fetch("/api/mock/auth/gpay", {
    method: "DELETE",
    headers: authHeaders(),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Unable to disconnect Google Pay.");
  }
  localStorage.setItem(USER_KEY, JSON.stringify(payload.user));
  return payload.user as AuthUser;
}

export async function mockLogout(): Promise<void> {
  await fetch("/api/mock/auth/logout", {
    method: "POST",
    headers: authHeaders(),
  });
  clearSession();
}

export async function fetchOrders(): Promise<PersistedOrder[]> {
  const response = await fetch("/api/mock/orders", { headers: authHeaders() });
  if (!response.ok) return [];
  const payload = await response.json();
  return Array.isArray(payload.orders) ? payload.orders : [];
}

export async function createPersistedOrder(
  order: PersistedOrder
): Promise<PersistedOrder> {
  const response = await fetch("/api/mock/orders", {
    method: "POST",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(order),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Unable to save order.");
  }
  return payload.order as PersistedOrder;
}

export async function cancelPersistedOrder(
  orderNumber: string
): Promise<PersistedOrder> {
  const response = await fetch(
    `/api/mock/orders/${encodeURIComponent(orderNumber)}/cancel`,
    { method: "POST", headers: authHeaders() }
  );
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Unable to cancel order.");
  }
  return payload.order as PersistedOrder;
}

export async function syncWishlist(productIds: number[]): Promise<void> {
  if (!getStoredToken()) return;
  await fetch("/api/mock/wishlist", {
    method: "PUT",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ productIds }),
  });
}

export async function initiatePayment(input: {
  name: string;
  email: string;
  phone?: string;
  address: string;
  city: string;
  state?: string;
  zip: string;
  method: string;
  upiId?: string;
  paypalEmail?: string;
  cardLast4?: string;
  items: PersistedOrder["items"];
}): Promise<InitiatedPayment> {
  const response = await fetch("/api/mock/transactions/initiate", {
    method: "POST",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Unable to initiate payment.");
  }
  return payload.session as InitiatedPayment;
}

export async function confirmPayment(input: {
  transactionId: string;
  gatewayRef?: string;
  otpCode?: string;
  upiRef?: string;
}): Promise<{ order: PersistedOrder; transaction: PersistedTransaction }> {
  const response = await fetch("/api/mock/transactions/confirm", {
    method: "POST",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Payment verification failed.");
  }
  return payload as { order: PersistedOrder; transaction: PersistedTransaction };
}

export type InventoryOverride = {
  price?: number;
  oldPrice?: number;
  stock?: number;
  inStock?: boolean;
  updatedAt?: number;
};

export async function fetchInventoryOverrides(): Promise<
  Record<string, InventoryOverride>
> {
  try {
    const response = await fetch("/api/mock/inventory");
    if (!response.ok) return {};
    const payload = await response.json();
    return (payload.inventory || {}) as Record<string, InventoryOverride>;
  } catch {
    return {};
  }
}

export async function adminUpdateInventory(
  productId: number,
  input: { price?: number; oldPrice?: number; stock?: number; inStock?: boolean }
): Promise<{ productId: number; override: InventoryOverride }> {
  const response = await fetch(`/api/mock/admin/inventory/${productId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Unable to update inventory.");
  }
  return payload as { productId: number; override: InventoryOverride };
}

export async function fetchSalesDatabase(): Promise<SalesDatabase> {
  const response = await fetch("/api/mock/admin/sales");
  if (!response.ok) throw new Error("Unable to load sales database.");
  return (await response.json()) as SalesDatabase;
}

export function trackProductEvent(input: {
  productId: number;
  productName: string;
  category?: string;
  image?: string;
  event: "view" | "wishlist" | "cart";
}): void {
  void fetch("/api/mock/analytics/event", {
    method: "POST",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(input),
  }).catch(() => {
    // Non-blocking analytics call
  });
}

export async function adminUpdateOrderStatus(
  orderNumber: string,
  status: string
): Promise<{ order: PersistedOrder; transaction: PersistedTransaction | null }> {
  const response = await fetch(
    `/api/mock/admin/orders/${encodeURIComponent(orderNumber)}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }
  );
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Unable to update status.");
  }
  return payload;
}
