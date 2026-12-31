import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export type GPayConnection = {
  upiId: string;
  displayName: string;
  verified: boolean;
  connectedAt: number;
};

export type MockUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  authProvider?: "local" | "google";
  googleId?: string;
  avatar?: string;
  phone?: string;
  city?: string;
  gpay?: GPayConnection;
  createdAt: number;
};

export type MockSession = {
  token: string;
  userId: string;
  createdAt: number;
};

export type MockOrderItem = {
  id: number;
  name: string;
  price: number;
  qty: number;
  image?: string;
  color?: string;
  size?: string;
  category?: string;
};

export type PaymentStatus =
  | "INITIATED"
  | "PAID"
  | "PENDING_COD"
  | "REFUNDED"
  | "FAILED"
  | "VOID";

export type MockTransaction = {
  id: string;
  orderNumber: string;
  userId: string;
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

export type MockOrder = {
  number: string;
  trackingNumber?: string;
  userId: string;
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
  items: MockOrderItem[];
  status: string;
  created: number;
};

type PendingCheckout = {
  transactionId: string;
  orderNumber: string;
  userId: string;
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
  subtotal: number;
  discount: number;
  delivery: number;
  gstIncluded: number;
  total: number;
  items: MockOrderItem[];
  createdAt: number;
};

export type ProductEventType = "view" | "wishlist" | "cart";

export type MockProductEvent = {
  id: string;
  productId: number;
  productName: string;
  category?: string;
  image?: string;
  event: ProductEventType;
  userEmail?: string;
  userName?: string;
  createdAt: number;
};

export type InventoryOverride = {
  price?: number;
  oldPrice?: number;
  stock?: number;
  inStock?: boolean;
  updatedAt: number;
};

type Store = {
  users: MockUser[];
  sessions: MockSession[];
  orders: MockOrder[];
  transactions: MockTransaction[];
  pendingCheckouts: PendingCheckout[];
  productEvents: MockProductEvent[];
  inventory: Record<string, InventoryOverride>;
  wishlists: Record<string, number[]>;
};

const FREE_SHIPPING_THRESHOLD = 4999;
const DISCOUNT_THRESHOLD = 14999;
const DISCOUNT_RATE = 0.1;
const DELIVERY_FEE = 299;

const dbFile = join(process.cwd(), "server", "mock-db.json");
const UPI_REGEX = /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,32}$/;

function hashPassword(password: string, existingSalt?: string) {
  const salt = existingSalt || randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, stored: string) {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(key, "hex");
  if (candidate.length !== expected.length) return false;
  return timingSafeEqual(candidate, expected);
}

function cleanEmail(email: string) {
  return email.trim().toLowerCase();
}

function computeServerTotals(items: MockOrderItem[]) {
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, Number(item.price) || 0) * Math.max(1, Math.floor(Number(item.qty) || 1)),
    0
  );
  const discount = subtotal >= DISCOUNT_THRESHOLD ? Math.round(subtotal * DISCOUNT_RATE) : 0;
  const delivery = subtotal === 0 || subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal - discount + delivery;
  // GST 12% inclusive extraction
  const gstIncluded = Math.round(total - total / 1.12);
  return { subtotal, discount, delivery, gstIncluded, total };
}

function buildSeedTransactions(orders: MockOrder[]): MockTransaction[] {
  return orders.map((order, idx) => {
    const subtotal = order.subtotal ?? order.total;
    const discount = order.discount ?? 0;
    const delivery = order.delivery ?? 0;
    const gstIncluded = order.gstIncluded ?? Math.round(order.total - order.total / 1.12);
    const status: PaymentStatus =
      order.status === "Cancelled"
        ? "REFUNDED"
        : order.method.toLowerCase().includes("cash")
          ? "PENDING_COD"
          : "PAID";
    return {
      id: order.transactionId || `TXN-${new Date(order.created).getFullYear()}-${String(90100 + idx)}`,
      orderNumber: order.number,
      userId: order.userId,
      buyerName: order.name,
      buyerEmail: order.email,
      buyerPhone: order.phone || "",
      amount: order.total,
      subtotal,
      discount,
      delivery,
      gstIncluded,
      currency: "INR",
      method: order.method,
      upiId: order.upiId,
      cardLast4: order.cardLast4,
      status,
      gatewayRef: `LMG_${randomBytes(5).toString("hex").toUpperCase()}`,
      createdAt: order.created,
      paidAt: status === "PAID" ? order.created : undefined,
    };
  });
}

function createSeedStore(): Store {
  const demoUserId = "demo_anika_01";
  const now = Date.now();
  const orders: MockOrder[] = [
    {
      number: "LM-2026-10418",
      userId: demoUserId,
      transactionId: "TXN-2026-90100",
      paymentStatus: "PAID",
      name: "Anika Rao",
      email: "anika@lumamarket.in",
      phone: "+91 98450 12345",
      address: "42, 12th Main Road, Indiranagar",
      city: "Bengaluru",
      state: "Karnataka",
      zip: "560038",
      method: "Google Pay (UPI)",
      upiId: "anika@okaxis",
      subtotal: 12499,
      discount: 0,
      delivery: 0,
      gstIncluded: 1339,
      total: 12499,
      items: [
        {
          id: 1,
          name: "Solace Table Lamp",
          price: 12499,
          qty: 1,
          color: "Sandstone",
          category: "Lighting",
          image:
            "https://files.manuscdn.com/search-media/310519664052097394/Mmy0eCYTyCn4YIKWqotrRD/FrjUkLMJCXbd2HvMmFRdcA.jpg",
        },
      ],
      status: "Delivered",
      created: now - 1000 * 60 * 60 * 24 * 14,
    },
    {
      number: "LM-2026-10892",
      userId: demoUserId,
      transactionId: "TXN-2026-90101",
      paymentStatus: "PAID",
      name: "Anika Rao",
      email: "anika@lumamarket.in",
      phone: "+91 98450 12345",
      address: "42, 12th Main Road, Indiranagar",
      city: "Bengaluru",
      state: "Karnataka",
      zip: "560038",
      method: "Card",
      cardLast4: "4242",
      subtotal: 10998,
      discount: 0,
      delivery: 0,
      gstIncluded: 1178,
      total: 10998,
      items: [
        {
          id: 2,
          name: "Pilar Stoneware Set",
          price: 6999,
          qty: 1,
          color: "Chalk",
          category: "Kitchen",
          image:
            "https://files.manuscdn.com/search-media/310519664052097394/Mmy0eCYTyCn4YIKWqotrRD/HYDdGt2GT9Q8R89e76UVjM.jpg",
        },
        {
          id: 4,
          name: "Moro Travel Tumbler",
          price: 3999,
          qty: 1,
          color: "Olive",
          category: "Wellness",
          image:
            "https://files.manuscdn.com/search-media/310519664052097394/Mmy0eCYTyCn4YIKWqotrRD/bPwKbtzYbTq5WZrCuhESrL.webp",
        },
      ],
      status: "Shipped",
      created: now - 1000 * 60 * 60 * 24 * 3,
    },
  ];

  return {
    users: [
      {
        id: demoUserId,
        name: "Anika Rao",
        email: "anika@lumamarket.in",
        passwordHash: hashPassword("luma123"),
        phone: "+91 98450 12345",
        city: "Bengaluru",
        createdAt: now - 1000 * 60 * 60 * 24 * 45,
      },
    ],
    sessions: [],
    wishlists: {
      [demoUserId]: [1, 3, 5],
    },
    orders,
    transactions: buildSeedTransactions(orders),
    pendingCheckouts: [],
    productEvents: [],
    inventory: {},
  };
}

function save(store: Store) {
  const dir = dirname(dbFile);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(dbFile, JSON.stringify(store, null, 2), "utf8");
}

function load(): Store {
  if (!existsSync(dbFile)) {
    const seed = createSeedStore();
    save(seed);
    return seed;
  }
  try {
    const parsed = JSON.parse(readFileSync(dbFile, "utf8")) as Partial<Store>;
    const orders = Array.isArray(parsed.orders) ? parsed.orders : [];
    const transactions = Array.isArray(parsed.transactions) && parsed.transactions.length > 0
      ? parsed.transactions
      : buildSeedTransactions(orders);

    // Ensure every existing order has transaction metadata attached
    const hydratedOrders = orders.map(order => {
      const txn = transactions.find(t => t.orderNumber === order.number);
      return {
        ...order,
        transactionId: order.transactionId || txn?.id,
        paymentStatus: order.paymentStatus || txn?.status,
      };
    });

    const store: Store = {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      orders: hydratedOrders,
      transactions,
      pendingCheckouts: Array.isArray(parsed.pendingCheckouts) ? parsed.pendingCheckouts : [],
      productEvents: Array.isArray(parsed.productEvents) ? parsed.productEvents : [],
      inventory:
        parsed.inventory && typeof parsed.inventory === "object" ? parsed.inventory : {},
      wishlists: parsed.wishlists && typeof parsed.wishlists === "object" ? parsed.wishlists : {},
    };
    return store;
  } catch {
    const seed = createSeedStore();
    save(seed);
    return seed;
  }
}

function createSession(store: Store, userId: string) {
  const token = randomBytes(24).toString("hex");
  store.sessions.push({ token, userId, createdAt: Date.now() });
  const userSessions = store.sessions.filter(s => s.userId === userId);
  if (userSessions.length > 10) {
    const drop = new Set(userSessions.slice(0, userSessions.length - 10).map(s => s.token));
    store.sessions = store.sessions.filter(s => !drop.has(s.token));
  }
  return token;
}

function publicUser(user: MockUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    authProvider: user.authProvider || "local",
    avatar: user.avatar || "",
    phone: user.phone || "",
    city: user.city || "",
    gpay: user.gpay || null,
    createdAt: user.createdAt,
  };
}

export function loginOrRegisterGoogleUser(input: {
  googleId: string;
  email: string;
  name: string;
  avatar?: string;
}) {
  const store = load();
  const normalized = cleanEmail(input.email);
  let user = store.users.find(
    candidate => candidate.email === normalized || candidate.googleId === input.googleId
  );

  if (!user) {
    user = {
      id: `google_${randomBytes(6).toString("hex")}`,
      name: (input.name || normalized.split("@")[0]).trim(),
      email: normalized,
      passwordHash: hashPassword(randomBytes(24).toString("hex")),
      authProvider: "google",
      googleId: input.googleId,
      avatar: input.avatar || "",
      createdAt: Date.now(),
    };
    store.users.push(user);
    store.wishlists[user.id] = [];
  } else {
    user.authProvider = "google";
    user.googleId = input.googleId;
    if (input.name?.trim()) user.name = input.name.trim();
    if (input.avatar?.trim()) user.avatar = input.avatar.trim();
  }

  const token = createSession(store, user.id);
  save(store);
  return {
    token,
    user: publicUser(user),
    wishlist: store.wishlists[user.id] || [],
  };
}

export function registerUser(name: string, email: string, password: string) {
  const store = load();
  const normalized = cleanEmail(email);
  if (store.users.some(user => user.email === normalized)) {
    throw new Error("An account with that email already exists.");
  }
  const user: MockUser = {
    id: randomBytes(8).toString("hex"),
    name: name.trim(),
    email: normalized,
    passwordHash: hashPassword(password),
    createdAt: Date.now(),
  };
  store.users.push(user);
  store.wishlists[user.id] = [];
  const token = createSession(store, user.id);
  save(store);
  return { token, user: publicUser(user), wishlist: [] as number[] };
}

export function loginUser(email: string, password: string) {
  const store = load();
  const normalized = cleanEmail(email || "");
  const user = store.users.find(candidate => candidate.email === normalized);
  if (!user || !verifyPassword(password || "", user.passwordHash)) {
    throw new Error("Email or password is incorrect.");
  }
  const token = createSession(store, user.id);
  save(store);
  return {
    token,
    user: publicUser(user),
    wishlist: store.wishlists[user.id] || [],
  };
}

export function userForToken(token?: string) {
  if (!token) return undefined;
  const store = load();
  const session = store.sessions.find(item => item.token === token);
  const user = session && store.users.find(item => item.id === session.userId);
  return user ? publicUser(user) : undefined;
}

export function updateUserProfile(
  token: string | undefined,
  updates: { name?: string; phone?: string; city?: string }
) {
  const auth = userForToken(token);
  if (!auth) return undefined;
  const store = load();
  const user = store.users.find(item => item.id === auth.id);
  if (!user) return undefined;
  if (typeof updates.name === "string" && updates.name.trim()) {
    user.name = updates.name.trim();
  }
  if (typeof updates.phone === "string") {
    user.phone = updates.phone.trim();
  }
  if (typeof updates.city === "string") {
    user.city = updates.city.trim();
  }
  save(store);
  return publicUser(user);
}

export function saveUserGPay(
  token: string | undefined,
  input: { upiId: string; displayName?: string }
) {
  const auth = userForToken(token);
  if (!auth) return undefined;
  const cleaned = (input.upiId || "").trim().toLowerCase();
  if (!UPI_REGEX.test(cleaned)) {
    throw new Error("Enter a valid UPI ID (for example: name@okicici or name@okaxis).");
  }
  const store = load();
  const user = store.users.find(item => item.id === auth.id);
  if (!user) return undefined;
  user.gpay = {
    upiId: cleaned,
    displayName: (input.displayName || user.name || "Google Pay User").trim(),
    verified: true,
    connectedAt: Date.now(),
  };
  save(store);
  return publicUser(user);
}

export function removeUserGPay(token: string | undefined) {
  const auth = userForToken(token);
  if (!auth) return undefined;
  const store = load();
  const user = store.users.find(item => item.id === auth.id);
  if (!user) return undefined;
  delete user.gpay;
  save(store);
  return publicUser(user);
}

export function logoutUser(token?: string) {
  if (!token) return;
  const store = load();
  store.sessions = store.sessions.filter(session => session.token !== token);
  save(store);
}

export function getWishlist(token?: string) {
  const user = userForToken(token);
  if (!user) return undefined;
  const store = load();
  return store.wishlists[user.id] || [];
}

export function saveWishlist(token: string | undefined, productIds: number[]) {
  const user = userForToken(token);
  if (!user) return undefined;
  const store = load();
  const cleaned = Array.from(
    new Set(productIds.filter(id => Number.isInteger(id) && id > 0))
  );
  store.wishlists[user.id] = cleaned;
  save(store);
  return cleaned;
}

export function getOrders(token?: string) {
  const user = userForToken(token);
  if (!user) return undefined;
  return load()
    .orders.filter(order => order.userId === user.id)
    .sort((a, b) => b.created - a.created);
}

export function getUserTransactions(token?: string) {
  const user = userForToken(token);
  if (!user) return undefined;
  return load()
    .transactions.filter(txn => txn.userId === user.id)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function initiateTransaction(
  token: string | undefined,
  input: {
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
    items: MockOrderItem[];
  }
) {
  const user = userForToken(token);
  if (!user) return undefined;
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new Error("Your cart is empty.");
  }
  const totals = computeServerTotals(input.items);
  const year = new Date().getFullYear();
  const unique = String(Date.now()).slice(-5);
  const transactionId = `TXN-${year}-${unique}${randomBytes(1).toString("hex").toUpperCase()}`;
  const orderNumber = `LM-${year}-${unique}`;
  const gatewayRef = `LMG_${randomBytes(5).toString("hex").toUpperCase()}`;

  const pending: PendingCheckout = {
    transactionId,
    orderNumber,
    userId: user.id,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || "",
    address: input.address.trim(),
    city: input.city.trim(),
    state: input.state?.trim() || "",
    zip: input.zip.trim(),
    method: input.method,
    upiId: input.upiId?.trim() || undefined,
    paypalEmail: input.paypalEmail?.trim() || undefined,
    cardLast4: input.cardLast4?.trim() || undefined,
    subtotal: totals.subtotal,
    discount: totals.discount,
    delivery: totals.delivery,
    gstIncluded: totals.gstIncluded,
    total: totals.total,
    items: input.items,
    createdAt: Date.now(),
  };

  const store = load();
  // Remove stale pending checkouts older than 2 hours
  const cutoff = Date.now() - 1000 * 60 * 60 * 2;
  store.pendingCheckouts = store.pendingCheckouts.filter(p => p.createdAt > cutoff);
  store.pendingCheckouts.push(pending);
  save(store);

  return {
    transactionId,
    orderNumber,
    gatewayRef,
    currency: "INR" as const,
    subtotal: totals.subtotal,
    discount: totals.discount,
    delivery: totals.delivery,
    gstIncluded: totals.gstIncluded,
    amount: totals.total,
    method: pending.method,
    upiId: pending.upiId,
    paypalEmail: pending.paypalEmail,
    cardLast4: pending.cardLast4,
    buyerName: pending.name,
    buyerEmail: pending.email,
  };
}

export function confirmTransaction(
  token: string | undefined,
  input: {
    transactionId: string;
    gatewayRef?: string;
    otpCode?: string;
    upiRef?: string;
  }
) {
  const user = userForToken(token);
  if (!user) return undefined;
  const store = load();
  const pendingIdx = store.pendingCheckouts.findIndex(
    p => p.transactionId === input.transactionId && p.userId === user.id
  );
  if (pendingIdx === -1) {
    throw new Error("Transaction session expired or not found. Please try again.");
  }
  const pending = store.pendingCheckouts[pendingIdx];
  const isCOD = pending.method.toLowerCase().includes("cash");

  if (pending.method.toLowerCase().includes("card") && input.otpCode) {
    if (!/^\d{4,6}$/.test(input.otpCode.trim())) {
      throw new Error("Please enter a valid 4–6 digit OTP code.");
    }
  }

  const now = Date.now();
  const status: PaymentStatus = isCOD ? "PENDING_COD" : "PAID";
  const gatewayRef =
    input.gatewayRef?.trim() ||
    input.upiRef?.trim() ||
    `LMG_${randomBytes(5).toString("hex").toUpperCase()}`;

  const transaction: MockTransaction = {
    id: pending.transactionId,
    orderNumber: pending.orderNumber,
    userId: user.id,
    buyerName: pending.name,
    buyerEmail: pending.email,
    buyerPhone: pending.phone,
    amount: pending.total,
    subtotal: pending.subtotal,
    discount: pending.discount,
    delivery: pending.delivery,
    gstIncluded: pending.gstIncluded,
    currency: "INR",
    method: pending.method,
    upiId: pending.upiId,
    paypalEmail: pending.paypalEmail,
    cardLast4: pending.cardLast4,
    status,
    gatewayRef,
    createdAt: pending.createdAt,
    paidAt: isCOD ? undefined : now,
  };

  const order: MockOrder = {
    number: pending.orderNumber,
    trackingNumber: `LMTRK${String(now).slice(-8)}`,
    userId: user.id,
    transactionId: transaction.id,
    paymentStatus: status,
    name: pending.name,
    email: pending.email,
    phone: pending.phone,
    address: pending.address,
    city: pending.city,
    state: pending.state,
    zip: pending.zip,
    method: pending.method,
    upiId: pending.upiId,
    paypalEmail: pending.paypalEmail,
    cardLast4: pending.cardLast4,
    subtotal: pending.subtotal,
    discount: pending.discount,
    delivery: pending.delivery,
    gstIncluded: pending.gstIncluded,
    total: pending.total,
    items: pending.items,
    status: "Order Placed",
    created: now,
  };

  store.pendingCheckouts.splice(pendingIdx, 1);
  store.transactions.push(transaction);
  store.orders.push(order);
  adjustStockForOrder(store, pending.items, "deduct");
  save(store);

  return { order, transaction };
}

export function createOrder(
  token: string | undefined,
  input: Omit<MockOrder, "userId">
) {
  const user = userForToken(token);
  if (!user) return undefined;
  const store = load();
  const isCOD = (input.method || "").toLowerCase().includes("cash");
  const txnId =
    input.transactionId ||
    `TXN-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
  const paymentStatus: PaymentStatus = isCOD ? "PENDING_COD" : "PAID";
  const order: MockOrder = {
    ...input,
    userId: user.id,
    transactionId: txnId,
    paymentStatus,
    status: input.status || "Preparing your order",
    created: typeof input.created === "number" ? input.created : Date.now(),
  };
  const totals = computeServerTotals(input.items || []);
  const transaction: MockTransaction = {
    id: txnId,
    orderNumber: order.number,
    userId: user.id,
    buyerName: order.name,
    buyerEmail: order.email,
    buyerPhone: order.phone,
    amount: order.total || totals.total,
    subtotal: order.subtotal ?? totals.subtotal,
    discount: order.discount ?? totals.discount,
    delivery: order.delivery ?? totals.delivery,
    gstIncluded: order.gstIncluded ?? totals.gstIncluded,
    currency: "INR",
    method: order.method,
    upiId: order.upiId,
    cardLast4: order.cardLast4,
    status: paymentStatus,
    gatewayRef: `LMG_${randomBytes(5).toString("hex").toUpperCase()}`,
    createdAt: order.created,
    paidAt: isCOD ? undefined : order.created,
  };
  store.transactions.push(transaction);
  store.orders.push(order);
  save(store);
  return order;
}

export function cancelOrder(token: string | undefined, orderNumber: string) {
  const user = userForToken(token);
  if (!user) return undefined;
  const store = load();
  const order = store.orders.find(
    item => item.userId === user.id && item.number === orderNumber
  );
  if (!order) return null;
  if (order.status === "Delivered") return order;
  const wasCancelled = order.status === "Cancelled";
  order.status = "Cancelled";
  const txn = store.transactions.find(t => t.orderNumber === order.number);
  if (txn) {
    txn.status = txn.status === "PAID" ? "REFUNDED" : "VOID";
    order.paymentStatus = txn.status;
  }
  if (!wasCancelled) {
    adjustStockForOrder(store, order.items, "restore");
  }
  save(store);
  return order;
}

export function updateOrderStatus(orderNumber: string, status: string) {
  const allowed = [
    "Order Placed",
    "Processing",
    "Preparing your order",
    "Shipped",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
  ];
  if (!allowed.includes(status)) {
    throw new Error("Invalid order status.");
  }
  const store = load();
  const order = store.orders.find(item => item.number === orderNumber);
  if (!order) return null;
  const wasCancelled = order.status === "Cancelled";
  order.status = status;
  const txn = store.transactions.find(t => t.orderNumber === order.number);
  if (txn) {
    if (status === "Cancelled") {
      txn.status = txn.status === "PAID" ? "REFUNDED" : "VOID";
      order.paymentStatus = txn.status;
    } else if (status === "Delivered" && txn.status === "PENDING_COD") {
      txn.status = "PAID";
      txn.paidAt = Date.now();
      order.paymentStatus = "PAID";
    }
  }
  if (status === "Cancelled" && !wasCancelled) {
    adjustStockForOrder(store, order.items, "restore");
  }
  save(store);
  return { order, transaction: txn || null };
}

const DEFAULT_STOCK: Record<number, number> = {
  1: 4, 2: 8, 3: 6, 4: 12, 5: 3, 6: 10, 7: 7, 8: 5, 9: 15, 10: 18,
  11: 9, 12: 6, 13: 14, 14: 11, 15: 5, 16: 9, 17: 7, 18: 10, 19: 16, 20: 20,
};

export function getInventoryOverrides(): Record<string, InventoryOverride> {
  return load().inventory;
}

export function updateInventoryItem(
  productId: number,
  input: { price?: number; oldPrice?: number; stock?: number; inStock?: boolean }
) {
  if (!Number.isInteger(productId) || productId <= 0) {
    throw new Error("Invalid product ID.");
  }
  const store = load();
  const key = String(productId);
  const current = store.inventory[key] || { updatedAt: Date.now() };
  const next: InventoryOverride = { ...current, updatedAt: Date.now() };

  if (typeof input.price === "number" && Number.isFinite(input.price) && input.price > 0) {
    next.price = Math.round(input.price);
  }
  if (typeof input.oldPrice === "number" && Number.isFinite(input.oldPrice) && input.oldPrice >= 0) {
    next.oldPrice = input.oldPrice > 0 ? Math.round(input.oldPrice) : undefined;
  }
  if (typeof input.stock === "number" && Number.isFinite(input.stock) && input.stock >= 0) {
    next.stock = Math.floor(input.stock);
    if (next.stock === 0 && input.inStock === undefined) {
      next.inStock = false;
    } else if (next.stock > 0 && input.inStock === undefined) {
      next.inStock = true;
    }
  }
  if (typeof input.inStock === "boolean") {
    next.inStock = input.inStock;
  }

  store.inventory[key] = next;
  save(store);
  return { productId, override: next };
}

function adjustStockForOrder(store: Store, items: MockOrderItem[], direction: "deduct" | "restore") {
  for (const item of items || []) {
    const key = String(item.id);
    const current = store.inventory[key] || { updatedAt: Date.now() };
    const baseStock =
      typeof current.stock === "number" ? current.stock : DEFAULT_STOCK[item.id] ?? 10;
    const qty = Math.max(1, Math.floor(Number(item.qty) || 1));
    const nextStock =
      direction === "deduct" ? Math.max(0, baseStock - qty) : baseStock + qty;
    store.inventory[key] = {
      ...current,
      stock: nextStock,
      inStock: nextStock > 0 ? true : false,
      updatedAt: Date.now(),
    };
  }
}

export function recordProductEvent(input: {
  productId: number;
  productName: string;
  category?: string;
  image?: string;
  event: ProductEventType;
  userEmail?: string;
  userName?: string;
}) {
  if (!Number.isInteger(input.productId) || input.productId <= 0) return null;
  if (!["view", "wishlist", "cart"].includes(input.event)) return null;
  const store = load();
  const entry: MockProductEvent = {
    id: randomBytes(6).toString("hex"),
    productId: input.productId,
    productName: (input.productName || `Item #${input.productId}`).trim(),
    category: input.category || "",
    image: input.image || "",
    event: input.event,
    userEmail: input.userEmail || "Guest",
    userName: input.userName || "Guest shopper",
    createdAt: Date.now(),
  };
  store.productEvents.push(entry);
  if (store.productEvents.length > 1000) {
    store.productEvents = store.productEvents.slice(-1000);
  }
  save(store);
  return entry;
}

export function getSalesDatabase() {
  const store = load();
  const buyersMap = new Map<
    string,
    {
      userId: string;
      name: string;
      email: string;
      phone: string;
      city: string;
      gpayUpiId: string | null;
      orderCount: number;
      totalSpent: number;
      lastOrderAt: number;
    }
  >();

  for (const order of store.orders) {
    const existing = buyersMap.get(order.email.toLowerCase());
    const user = store.users.find(u => u.id === order.userId);
    const amount = order.status === "Cancelled" ? 0 : order.total;
    if (existing) {
      existing.orderCount += 1;
      existing.totalSpent += amount;
      existing.lastOrderAt = Math.max(existing.lastOrderAt, order.created);
    } else {
      buyersMap.set(order.email.toLowerCase(), {
        userId: order.userId,
        name: order.name,
        email: order.email,
        phone: order.phone || user?.phone || "",
        city: order.city || user?.city || "",
        gpayUpiId: order.upiId || user?.gpay?.upiId || null,
        orderCount: 1,
        totalSpent: amount,
        lastOrderAt: order.created,
      });
    }
  }

  const buyers = Array.from(buyersMap.values()).sort(
    (a, b) => b.totalSpent - a.totalSpent
  );
  const orders = [...store.orders].sort((a, b) => b.created - a.created);
  const transactions = [...store.transactions].sort(
    (a, b) => b.createdAt - a.createdAt
  );

  const revenue = transactions
    .filter(t => t.status === "PAID")
    .reduce((s, t) => s + t.amount, 0);
  const codPending = transactions
    .filter(t => t.status === "PENDING_COD")
    .reduce((s, t) => s + t.amount, 0);
  const refunded = transactions
    .filter(t => t.status === "REFUNDED")
    .reduce((s, t) => s + t.amount, 0);

  // Build product interest & frequently-bought insights
  const insightMap = new Map<
    number,
    {
      productId: number;
      name: string;
      category: string;
      image: string;
      purchases: number;
      revenueINR: number;
      cartAdds: number;
      wishlists: number;
      views: number;
      buyers: Set<string>;
      lastActivityAt: number;
    }
  >();

  const ensureInsight = (
    productId: number,
    name: string,
    category?: string,
    image?: string
  ) => {
    let row = insightMap.get(productId);
    if (!row) {
      row = {
        productId,
        name,
        category: category || "",
        image: image || "",
        purchases: 0,
        revenueINR: 0,
        cartAdds: 0,
        wishlists: 0,
        views: 0,
        buyers: new Set<string>(),
        lastActivityAt: 0,
      };
      insightMap.set(productId, row);
    } else {
      if (!row.image && image) row.image = image;
      if (!row.category && category) row.category = category;
    }
    return row;
  };

  for (const order of orders) {
    if (order.status === "Cancelled") continue;
    for (const item of order.items || []) {
      const row = ensureInsight(item.id, item.name, item.category, item.image);
      row.purchases += item.qty || 1;
      row.revenueINR += (item.price || 0) * (item.qty || 1);
      row.buyers.add(order.email.toLowerCase());
      row.lastActivityAt = Math.max(row.lastActivityAt, order.created);
    }
  }

  for (const ev of store.productEvents) {
    const row = ensureInsight(ev.productId, ev.productName, ev.category, ev.image);
    if (ev.event === "cart") row.cartAdds += 1;
    if (ev.event === "wishlist") row.wishlists += 1;
    if (ev.event === "view") row.views += 1;
    row.lastActivityAt = Math.max(row.lastActivityAt, ev.createdAt);
  }

  const productInsights = Array.from(insightMap.values())
    .map(row => {
      const score =
        row.purchases * 5 + row.cartAdds * 3 + row.wishlists * 2 + row.views;
      const badge =
        row.purchases >= 2
          ? "Frequently Bought"
          : row.cartAdds >= 2
            ? "High Interest"
            : row.purchases >= 1
              ? "Purchased"
              : row.wishlists >= 1 || row.views >= 2
                ? "Trending"
                : "Watched";
      return {
        productId: row.productId,
        name: row.name,
        category: row.category,
        image: row.image,
        purchases: row.purchases,
        uniqueBuyers: row.buyers.size,
        revenueINR: row.revenueINR,
        cartAdds: row.cartAdds,
        wishlists: row.wishlists,
        views: row.views,
        score,
        badge,
        lastActivityAt: row.lastActivityAt,
      };
    })
    .sort((a, b) => b.score - a.score);

  const recentEvents = [...store.productEvents]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 25);

  return {
    summary: {
      totalBuyers: buyers.length,
      totalRegisteredUsers: store.users.length,
      totalOrders: orders.length,
      totalTransactions: transactions.length,
      revenueINR: revenue,
      codPendingINR: codPending,
      refundedINR: refunded,
      paidCount: transactions.filter(t => t.status === "PAID").length,
      codCount: transactions.filter(t => t.status === "PENDING_COD").length,
      refundedCount: transactions.filter(t => t.status === "REFUNDED").length,
      trackedEventsCount: store.productEvents.length,
    },
    buyers,
    orders,
    transactions,
    productInsights,
    recentEvents,
  };
}
