import { useEffect, useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Database,
  ExternalLink,
  Lock,
  Printer,
  RefreshCw,
  ShieldCheck,
  Truck,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { formatINR, products as baseCatalogProducts } from "@/lib/catalog";
import {
  adminUpdateInventory,
  adminUpdateOrderStatus,
  fetchInventoryOverrides,
  fetchSalesDatabase,
  type InitiatedPayment,
  type InventoryOverride,
  type PersistedOrder,
  type PersistedTransaction,
  type SalesDatabase,
} from "@/lib/mockApi";

function buildUpiLink(upiId: string, name: string, amountINR: number, note: string) {
  const params = new URLSearchParams({
    pa: upiId.trim(),
    pn: name.trim() || "Luma Market",
    am: String(Math.max(1, Math.round(amountINR))),
    cu: "INR",
    tn: note,
  });
  return `upi://pay?${params.toString()}`;
}

export function PaymentGatewayModal({
  session,
  onClose,
  onConfirm,
}: {
  session: InitiatedPayment | null;
  onClose: () => void;
  onConfirm: (payload: { otpCode?: string; upiRef?: string }) => Promise<void>;
}) {
  const [stage, setStage] = useState<"action" | "verifying" | "done">("action");
  const [otp, setOtp] = useState("");
  const [upiRef, setUpiRef] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setStage("action");
    setOtp("");
    setUpiRef("");
    setError("");
  }, [session?.transactionId]);

  if (!session) return null;

  const isPayPal = session.method.toLowerCase().includes("paypal");
  const isUpi =
    !isPayPal &&
    (session.method.toLowerCase().includes("upi") ||
      session.method.toLowerCase().includes("google"));
  const isCard = session.method.toLowerCase().includes("card");
  const isCOD = session.method.toLowerCase().includes("cash");
  const upiLink =
    isUpi && session.upiId
      ? buildUpiLink(session.upiId, "Luma Market", session.amount, `Order ${session.orderNumber}`)
      : "";

  const runVerification = async () => {
    setError("");
    if (isCard && !/^\d{4,6}$/.test(otp.trim())) {
      setError("Enter a valid 4 to 6 digit OTP (demo: 1234).");
      return;
    }
    setStage("verifying");
    try {
      await new Promise(resolve => setTimeout(resolve, 1100));
      await onConfirm({
        otpCode: isCard ? otp.trim() : undefined,
        upiRef: isUpi ? upiRef.trim() || session.gatewayRef : undefined,
      });
      setStage("done");
    } catch (err) {
      setStage("action");
      setError(err instanceof Error ? err.message : "Payment verification failed.");
    }
  };

  const formatPaymentLabel = (status?: string) => {
    if (status === "PAID") return "Paid";
    if (status === "REFUNDED") return "Refunded";
    if (status === "PENDING_COD") return "Pay on delivery";
    if (status === "VOID") return "Cancelled";
    return status || "Paid";
  };

  return (
    <AnimatePresence>
      <motion.div
        className="gateway-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="gateway-modal"
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
        >
          <div className="gateway-header">
            <div>
              <small>
                <Lock size={10} style={{ display: "inline", marginRight: 4 }} />
                Safe & Secure Checkout
              </small>
              <h3>{session.method}</h3>
            </div>
            {stage === "action" && (
              <button
                aria-label="Close payment window"
                onClick={onClose}
                style={{ background: "transparent", border: 0, color: "#fff", padding: 4 }}
              >
                <X size={20} />
              </button>
            )}
          </div>

          <div className="gateway-body">
            <div className="gateway-amount-box">
              <div>
                <span>Order {session.orderNumber}</span>
                <small style={{ fontSize: 11, color: "var(--muted)" }}>
                  Reference: {session.gatewayRef}
                </small>
              </div>
              <strong>{formatINR(session.amount)}</strong>
            </div>

            {stage === "verifying" && (
              <div style={{ textAlign: "center", padding: "24px 0" }}>
                <div className="gateway-spinner" />
                <p style={{ fontWeight: 500, marginBottom: 6 }}>
                  Confirming your payment...
                </p>
                <small style={{ color: "var(--muted)", fontSize: 12 }}>
                  Just a moment while we save your order. Please keep this window open.
                </small>
              </div>
            )}

            {stage === "done" && (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <div className="success-mark" style={{ margin: "0 auto 14px", width: 58, height: 58 }}>
                  <Check size={28} />
                </div>
                <p style={{ fontWeight: 600, fontSize: 16 }}>All set! Payment received</p>
                <small style={{ color: "var(--muted)" }}>Preparing your order receipt...</small>
              </div>
            )}

            {stage === "action" && (
              <>
                {error && (
                  <div className="auth-error" style={{ marginBottom: 14 }}>
                    <AlertCircle size={15} /> {error}
                  </div>
                )}

                {isUpi && (
                  <div>
                    <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 10 }}>
                      Approve the collect request for <strong>{formatINR(session.amount)}</strong> on your
                      Google Pay app or tap the button below.
                    </p>
                    {session.upiId && (
                      <div className="gpay-upi-row">
                        <code>{session.upiId}</code>
                        <button
                          type="button"
                          className="secondary-btn"
                          style={{ padding: "5px 9px", fontSize: 11 }}
                          onClick={() => {
                            void navigator.clipboard?.writeText(session.upiId!);
                            toast.success("UPI ID copied");
                          }}
                        >
                          <Copy size={12} /> Copy
                        </button>
                      </div>
                    )}
                    {upiLink && (
                      <a
                        href={upiLink}
                        className="gpay-pay-btn"
                        style={{ marginBottom: 12 }}
                        onClick={() => toast.info("Opening Google Pay UPI link...")}
                      >
                        Open Google Pay App <ExternalLink size={14} />
                      </a>
                    )}
                    <label
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 5,
                        fontSize: 10,
                        fontFamily: "'DM Mono', monospace",
                        textTransform: "uppercase",
                        color: "var(--muted)",
                        marginBottom: 14,
                      }}
                    >
                      UPI UTR / Reference (optional)
                      <input
                        placeholder="e.g. 436512894510 (auto-filled in demo)"
                        value={upiRef}
                        onChange={e => setUpiRef(e.target.value)}
                        style={{
                          border: "1px solid var(--line)",
                          padding: "11px 12px",
                          fontSize: 12,
                          color: "var(--ink)",
                          background: "white",
                        }}
                      />
                    </label>
                    <button className="primary-btn full" onClick={runVerification}>
                      Confirm Payment Completed <Check size={16} />
                    </button>
                  </div>
                )}

                {isCard && (
                  <div>
                    <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12 }}>
                      3D Secure verification for card ending in{" "}
                      <strong>•••• {session.cardLast4 || "4242"}</strong>. Enter the OTP sent to{" "}
                      <strong>{session.buyerEmail}</strong>.
                    </p>
                    <label
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 6,
                        fontSize: 10,
                        fontFamily: "'DM Mono', monospace",
                        textTransform: "uppercase",
                        color: "var(--muted)",
                        marginBottom: 14,
                      }}
                    >
                      Enter 4–6 digit OTP (Demo: 1234)
                      <input
                        autoFocus
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="1234"
                        value={otp}
                        onChange={e => setOtp(e.target.value.replace(/\D/g, ""))}
                        style={{
                          border: "1px solid var(--ink)",
                          padding: "13px 14px",
                          fontSize: 18,
                          letterSpacing: "0.28em",
                          textAlign: "center",
                          background: "white",
                        }}
                      />
                    </label>
                    <button className="primary-btn full" onClick={runVerification}>
                      Verify OTP & Pay {formatINR(session.amount)} <ShieldCheck size={16} />
                    </button>
                  </div>
                )}

                {isPayPal && (
                  <div>
                    <div
                      style={{
                        background: "#f4f7fc",
                        border: "1px solid #c9daf6",
                        padding: "14px 16px",
                        marginBottom: 14,
                        fontSize: 12.5,
                        lineHeight: 1.55,
                      }}
                    >
                      <strong style={{ color: "#003087", display: "block", marginBottom: 4 }}>
                        PayPal Checkout
                      </strong>
                      Approve payment of <strong>{formatINR(session.amount)}</strong> using your
                      PayPal account{" "}
                      <strong>{session.paypalEmail || session.buyerEmail}</strong>.
                    </div>
                    <button
                      className="primary-btn full"
                      style={{ background: "#0070ba" }}
                      onClick={runVerification}
                    >
                      Approve & Pay {formatINR(session.amount)} with PayPal <ShieldCheck size={16} />
                    </button>
                  </div>
                )}

                {isCOD && (
                  <div>
                    <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.6, marginBottom: 16 }}>
                      No payment needed right now. Simply pay{" "}
                      <strong>{formatINR(session.amount)}</strong> in cash or UPI when your order
                      arrives at your doorstep.
                    </p>
                    <button className="primary-btn full" onClick={runVerification}>
                      Place Cash on Delivery Order <Check size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export function OfficialReceiptView({
  order,
  transaction,
}: {
  order?: PersistedOrder | null;
  transaction?: PersistedTransaction | null;
}) {
  const status = transaction?.status || order?.paymentStatus || "PAID";
  const statusCls =
    status === "PAID"
      ? "receipt-status paid"
      : status === "REFUNDED"
        ? "receipt-status refunded"
        : "receipt-status pending";

  const gst = order?.gstIncluded ?? transaction?.gstIncluded ?? Math.round(((order?.total || 0) - (order?.total || 0) / 1.12));
  const halfGst = Math.round(gst / 2);

  const confettiParticles = [
    { x: -64, y: -48, color: "#e4533d", r: 45 },
    { x: 66, y: -42, color: "#f0b429", r: -35 },
    { x: -78, y: 12, color: "#2a7d56", r: 70 },
    { x: 76, y: 18, color: "#1a73e8", r: -60 },
    { x: -34, y: -68, color: "#f08a5d", r: 20 },
    { x: 38, y: -66, color: "#2a7d56", r: -25 },
    { x: -48, y: 58, color: "#f0b429", r: 110 },
    { x: 46, y: 56, color: "#e4533d", r: -95 },
    { x: 0, y: -76, color: "#1a73e8", r: 15 },
    { x: -68, y: -18, color: "#f08a5d", r: -45 },
    { x: 68, y: -14, color: "#2a7d56", r: 50 },
    { x: 18, y: 66, color: "#f08a5d", r: 30 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <main className="simple-page container order-confirm">
        <div className="celebration-stage">
          {confettiParticles.map((p, idx) => (
            <motion.span
              key={idx}
              className="confetti-dot"
              style={{ background: p.color }}
              initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
              animate={{
                x: p.x,
                y: p.y,
                scale: [0, 1.25, 0.9],
                opacity: [1, 1, 0],
                rotate: p.r,
              }}
              transition={{ duration: 1.15, delay: idx * 0.03, ease: "easeOut" }}
            />
          ))}
          <motion.div
            className="success-mark"
            style={{ marginBottom: 0, width: 76, height: 76 }}
            initial={{ scale: 0, rotate: -22 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 14 }}
          >
            <Check size={36} strokeWidth={2.6} />
          </motion.div>
        </div>
        <p className="eyebrow vermilion">Congratulations · Order confirmed</p>
        <h1>
          Thank you, <em>{order?.name?.split(" ")[0] || "friend"}.</em>
        </h1>
        <p className="simple-lede">
          We&apos;ve received your order and saved it to your account. A confirmation copy is ready
          for <strong>{order?.email || "your email"}</strong>.
        </p>

        <div className="receipt-box">
          <div className="receipt-head">
            <div>
              <span className="eyebrow" style={{ marginBottom: 6 }}>
                Order Receipt · Luma Market India
              </span>
              <h2 style={{ font: "500 24px Fraunces, serif", margin: 0 }}>
                {order?.number || "LM-2026-00001"}
              </h2>
              <small style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "var(--muted)" }}>
                Receipt #: {transaction?.id || order?.transactionId || "TXN-DEMO"}
              </small>
            </div>
            <span className={statusCls}>
              <ShieldCheck size={12} />{" "}
              {status === "PENDING_COD"
                ? "Pay on delivery"
                : status === "PAID"
                  ? "Paid"
                  : status.replace("_", " ")}
            </span>
          </div>

          <div className="order-meta-grid" style={{ marginBottom: 18 }}>
            <div>
              <span>Customer</span>
              <strong>{order?.name || "—"}</strong>
              <small style={{ color: "var(--muted)", fontSize: 11 }}>{order?.email}</small>
            </div>
            <div>
              <span>Payment Method</span>
              <strong>{order?.method || "Google Pay (UPI)"}</strong>
              {(order?.upiId || transaction?.upiId) && (
                <small style={{ color: "var(--muted)", fontSize: 11 }}>
                  {order?.upiId || transaction?.upiId}
                </small>
              )}
              {(order?.cardLast4 || transaction?.cardLast4) && (
                <small style={{ color: "var(--muted)", fontSize: 11 }}>
                  •••• {order?.cardLast4 || transaction?.cardLast4}
                </small>
              )}
            </div>
            <div>
              <span>Delivery Status</span>
              <span className="status-badge">
                <Truck size={11} /> {order?.status || "Preparing your order"}
              </span>
            </div>
          </div>

          {order?.items && order.items.length > 0 && (
            <div style={{ borderTop: "1px solid var(--line)", paddingTop: 14, marginBottom: 12 }}>
              {order.items.map((item, idx) => (
                <div
                  className="summary-item-row"
                  key={`${item.id}-${idx}`}
                  style={{ borderBottom: "1px solid var(--line)" }}
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ width: 52, height: 60, objectFit: "cover", border: "1px solid var(--line)" }}
                    />
                  )}
                  <div>
                    <strong>{item.name}</strong>
                    <small>
                      Qty {item.qty}
                      {item.color ? ` · ${item.color}` : ""}
                    </small>
                  </div>
                  <strong>{formatINR(item.price * item.qty)}</strong>
                </div>
              ))}
            </div>
          )}

          <div className="summary-line">
            <span>GST included (CGST 6% + SGST 6%)</span>
            <span>
              {formatINR(halfGst)} + {formatINR(gst - halfGst)}
            </span>
          </div>
          <div className="summary-total">
            <span>Total Paid (INR)</span>
            <strong>{formatINR(order?.total || transaction?.amount || 0)}</strong>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link className="primary-btn" href="/orders">
            View order history <ArrowRight size={16} />
          </Link>
          <button className="secondary-btn" onClick={() => window.print()}>
            <Printer size={15} /> Print receipt
          </button>
          <Link className="secondary-btn" href="/shop">
            Continue shopping
          </Link>
        </div>
      </main>
    </motion.div>
  );
}

export function AdminSalesView() {
  const [data, setData] = useState<SalesDatabase | null>(null);
  const [tab, setTab] = useState<
    "buyers" | "orders" | "transactions" | "insights" | "inventory"
  >("inventory");
  const [loading, setLoading] = useState(true);
  const [invFilter, setInvFilter] = useState<"all" | "low" | "out">("all");
  const [invOverrides, setInvOverrides] = useState<Record<string, InventoryOverride>>({});
  const [drafts, setDrafts] = useState<
    Record<number, { price: number; stock: number; inStock: boolean }>
  >({});
  const [savingId, setSavingId] = useState<number | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [db, inv] = await Promise.all([
        fetchSalesDatabase(),
        fetchInventoryOverrides(),
      ]);
      setData(db);
      setInvOverrides(inv);
      const nextDrafts: Record<number, { price: number; stock: number; inStock: boolean }> = {};
      for (const p of baseCatalogProducts) {
        const ov = inv[String(p.id)];
        const stock = typeof ov?.stock === "number" ? ov.stock : p.stock;
        const inStock = typeof ov?.inStock === "boolean" ? ov.inStock : stock > 0;
        nextDrafts[p.id] = {
          price: typeof ov?.price === "number" ? ov.price : p.price,
          stock,
          inStock,
        };
      }
      setDrafts(nextDrafts);
    } catch {
      toast.error("Could not load sales database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const saveInventoryRow = async (productId: number, patch?: Partial<{ price: number; stock: number; inStock: boolean }>) => {
    const current = drafts[productId];
    if (!current) return;
    const payload = { ...current, ...patch };
    setSavingId(productId);
    try {
      const res = await adminUpdateInventory(productId, payload);
      setInvOverrides(prev => ({ ...prev, [String(productId)]: res.override }));
      setDrafts(prev => ({
        ...prev,
        [productId]: {
          price: res.override.price ?? payload.price,
          stock: res.override.stock ?? payload.stock,
          inStock: res.override.inStock ?? payload.inStock,
        },
      }));
      const prodName = baseCatalogProducts.find(p => p.id === productId)?.name || `Item #${productId}`;
      toast.success(`${prodName} updated — live on storefront!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update item.");
    } finally {
      setSavingId(null);
    }
  };

  const handleStatusChange = async (orderNumber: string, status: string) => {
    try {
      await adminUpdateOrderStatus(orderNumber, status);
      toast.success(`Order ${orderNumber} updated to "${status}".`);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <main className="shop-page container">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: 16,
            marginBottom: 34,
          }}
        >
          <div>
            <div className="persistence-badge">
              <Database size={13} /> Live JSON Database · server/mock-db.json
            </div>
            <p className="eyebrow vermilion">Store Owner Dashboard</p>
            <h1 style={{ fontSize: "clamp(38px, 4.5vw, 56px)" }}>
              Buyers & <em>transactions.</em>
            </h1>
          </div>
          <button className="secondary-btn" onClick={loadData} disabled={loading}>
            <RefreshCw size={14} /> {loading ? "Refreshing..." : "Refresh DB"}
          </button>
        </div>

        {data && (
          <>
            <div className="admin-kpis">
              <div className="stat-card">
                <span>Collected Revenue</span>
                <strong>{formatINR(data.summary.revenueINR)}</strong>
                <small style={{ color: "var(--muted)", fontSize: 11 }}>
                  {data.summary.paidCount} paid txns
                </small>
              </div>
              <div className="stat-card">
                <span>Unique Buyers</span>
                <strong>{data.summary.totalBuyers}</strong>
                <small style={{ color: "var(--muted)", fontSize: 11 }}>
                  {data.summary.totalRegisteredUsers} registered users
                </small>
              </div>
              <div className="stat-card">
                <span>Pending COD</span>
                <strong>{formatINR(data.summary.codPendingINR)}</strong>
                <small style={{ color: "var(--muted)", fontSize: 11 }}>
                  {data.summary.codCount} cash orders
                </small>
              </div>
              <div className="stat-card">
                <span>Refunded</span>
                <strong>{formatINR(data.summary.refundedINR)}</strong>
                <small style={{ color: "var(--muted)", fontSize: 11 }}>
                  {data.summary.refundedCount} cancelled/refunded
                </small>
              </div>
            </div>

            <div className="shop-toolbar">
              <div className="filter-pills">
                {[
                  {
                    id: "inventory" as const,
                    label: `Inventory & Prices (${baseCatalogProducts.length})`,
                  },
                  {
                    id: "insights" as const,
                    label: `Top & Interest (${data.productInsights?.length || 0})`,
                  },
                  { id: "buyers" as const, label: `Buyers (${data.buyers.length})` },
                  { id: "orders" as const, label: `Orders (${data.orders.length})` },
                  { id: "transactions" as const, label: `Transactions (${data.transactions.length})` },
                ].map(item => (
                  <button
                    key={item.id}
                    className={tab === item.id ? "filter-pill selected" : "filter-pill"}
                    onClick={() => setTab(item.id)}
                  >
                    {tab === item.id && (
                      <motion.span layoutId="admin-tab-bg" className="filter-pill-bg" />
                    )}
                    {item.label}
                  </button>
                ))}
              </div>
              <span className="result-count">
                <Users size={12} style={{ display: "inline", marginRight: 5 }} />
                Synced with server/mock-db.json
              </span>
            </div>

            {tab === "inventory" && (
              <div>
                <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
                  {[
                    { id: "all" as const, label: "All products" },
                    { id: "low" as const, label: "Low stock (≤ 4)" },
                    { id: "out" as const, label: "Out of stock" },
                  ].map(f => (
                    <button
                      key={f.id}
                      type="button"
                      className={invFilter === f.id ? "size-pill selected" : "size-pill"}
                      onClick={() => setInvFilter(f.id)}
                    >
                      {f.label}
                    </button>
                  ))}
                  <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--muted)" }}>
                    {Object.keys(invOverrides).length} customized item(s)
                  </span>
                </div>

                <div className="db-table-wrap">
                  <table className="db-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Price (₹)</th>
                        <th>Stock Qty</th>
                        <th>Availability</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {baseCatalogProducts
                        .filter(p => {
                          const d = drafts[p.id];
                          if (!d) return true;
                          if (invFilter === "out") return !d.inStock || d.stock <= 0;
                          if (invFilter === "low") return d.inStock && d.stock > 0 && d.stock <= 4;
                          return true;
                        })
                        .map(p => {
                          const d = drafts[p.id] || {
                            price: p.price,
                            stock: p.stock,
                            inStock: p.stock > 0,
                          };
                          return (
                            <tr key={p.id}>
                              <td>
                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                  <img
                                    src={p.image}
                                    alt={p.name}
                                    style={{
                                      width: 42,
                                      height: 48,
                                      objectFit: "cover",
                                      border: "1px solid var(--line)",
                                    }}
                                  />
                                  <div>
                                    <strong>{p.name}</strong>
                                    <small style={{ display: "block", color: "var(--muted)" }}>
                                      {p.category} · {p.sku}
                                    </small>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <input
                                  type="number"
                                  min={1}
                                  value={d.price}
                                  onChange={e =>
                                    setDrafts(prev => ({
                                      ...prev,
                                      [p.id]: { ...d, price: Math.max(0, Number(e.target.value) || 0) },
                                    }))
                                  }
                                  style={{
                                    width: 104,
                                    border: "1px solid var(--line)",
                                    padding: "7px 10px",
                                    fontSize: 12,
                                    background: "white",
                                  }}
                                />
                              </td>
                              <td>
                                <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                                  <button
                                    type="button"
                                    className="size-pill"
                                    style={{ padding: "5px 10px" }}
                                    onClick={() =>
                                      setDrafts(prev => {
                                        const nextStock = Math.max(0, d.stock - 1);
                                        return {
                                          ...prev,
                                          [p.id]: { ...d, stock: nextStock, inStock: nextStock > 0 },
                                        };
                                      })
                                    }
                                  >
                                    −
                                  </button>
                                  <input
                                    type="number"
                                    min={0}
                                    value={d.stock}
                                    onChange={e => {
                                      const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                                      setDrafts(prev => ({
                                        ...prev,
                                        [p.id]: { ...d, stock: val, inStock: val > 0 },
                                      }));
                                    }}
                                    style={{
                                      width: 64,
                                      border: "1px solid var(--line)",
                                      padding: "6px 8px",
                                      fontSize: 12,
                                      textAlign: "center",
                                      background: "white",
                                    }}
                                  />
                                  <button
                                    type="button"
                                    className="size-pill"
                                    style={{ padding: "5px 10px" }}
                                    onClick={() =>
                                      setDrafts(prev => {
                                        const nextStock = d.stock + 1;
                                        return {
                                          ...prev,
                                          [p.id]: { ...d, stock: nextStock, inStock: true },
                                        };
                                      })
                                    }
                                  >
                                    +
                                  </button>
                                </div>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextInStock = !d.inStock;
                                    const nextStock = nextInStock && d.stock === 0 ? 5 : d.stock;
                                    void saveInventoryRow(p.id, {
                                      inStock: nextInStock,
                                      stock: nextStock,
                                    });
                                  }}
                                  className={`receipt-status ${
                                    d.inStock && d.stock > 0 ? "paid" : "refunded"
                                  }`}
                                  style={{ border: 0, cursor: "pointer" }}
                                >
                                  {d.inStock && d.stock > 0 ? "Available" : "Out of stock"}
                                </button>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="primary-btn"
                                  style={{ padding: "8px 14px", fontSize: 11 }}
                                  disabled={savingId === p.id}
                                  onClick={() => void saveInventoryRow(p.id)}
                                >
                                  {savingId === p.id ? "Saving..." : "Save"}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "insights" && (
              <>
                <div className="db-table-wrap">
                  <table className="db-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Tag</th>
                        <th>Units Bought</th>
                        <th>Added to Bag</th>
                        <th>Saved / Wishlist</th>
                        <th>Clicks / Views</th>
                        <th>Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(data.productInsights || []).length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: "center", padding: 32, color: "var(--muted)" }}>
                            No customer product activity recorded yet. Open a product, add to bag, or place an order to see live insights here!
                          </td>
                        </tr>
                      ) : (
                        (data.productInsights || []).map(item => (
                          <tr key={item.productId}>
                            <td>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                {item.image && (
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    style={{
                                      width: 42,
                                      height: 48,
                                      objectFit: "cover",
                                      border: "1px solid var(--line)",
                                    }}
                                  />
                                )}
                                <div>
                                  <strong>{item.name}</strong>
                                  <small style={{ display: "block", color: "var(--muted)" }}>
                                    {item.category || "Home"}
                                  </small>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span
                                className={`receipt-status ${
                                  item.badge === "Frequently Bought" || item.badge === "Purchased"
                                    ? "paid"
                                    : item.badge === "High Interest"
                                      ? "pending"
                                      : "paid"
                                }`}
                                style={{
                                  background:
                                    item.badge === "Trending" || item.badge === "Watched"
                                      ? "#e7eef8"
                                      : undefined,
                                  color:
                                    item.badge === "Trending" || item.badge === "Watched"
                                      ? "#25589c"
                                      : undefined,
                                }}
                              >
                                {item.badge}
                              </span>
                            </td>
                            <td>
                              <strong>{item.purchases}</strong>
                              <small style={{ display: "block", color: "var(--muted)" }}>
                                {item.uniqueBuyers} buyer{item.uniqueBuyers === 1 ? "" : "s"}
                              </small>
                            </td>
                            <td>
                              <strong>{item.cartAdds}</strong>
                            </td>
                            <td>
                              <strong>{item.wishlists}</strong>
                            </td>
                            <td>
                              <strong>{item.views}</strong>
                            </td>
                            <td>
                              <strong>{formatINR(item.revenueINR)}</strong>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {(data.recentEvents || []).length > 0 && (
                  <div style={{ marginTop: 28 }}>
                    <h2 style={{ font: "400 24px Fraunces, serif", marginBottom: 14 }}>
                      Recent customer activity
                    </h2>
                    <div className="db-table-wrap">
                      <table className="db-table">
                        <thead>
                          <tr>
                            <th>Product</th>
                            <th>Customer</th>
                            <th>Action</th>
                            <th>Time</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(data.recentEvents || []).map(ev => (
                            <tr key={ev.id}>
                              <td>
                                <strong>{ev.productName}</strong>
                              </td>
                              <td>
                                <span>{ev.userName || "Guest shopper"}</span>
                                <small style={{ display: "block", color: "var(--muted)" }}>
                                  {ev.userEmail}
                                </small>
                              </td>
                              <td>
                                <span
                                  className={`receipt-status ${
                                    ev.event === "cart"
                                      ? "paid"
                                      : ev.event === "wishlist"
                                        ? "pending"
                                        : "refunded"
                                  }`}
                                  style={
                                    ev.event === "view"
                                      ? { background: "#e7eef8", color: "#25589c" }
                                      : undefined
                                  }
                                >
                                  {ev.event === "cart"
                                    ? "Added to bag"
                                    : ev.event === "wishlist"
                                      ? "Saved to wishlist"
                                      : "Viewed item"}
                                </span>
                              </td>
                              <td>
                                {new Date(ev.createdAt).toLocaleString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}

            {tab === "buyers" && (
              <div className="db-table-wrap">
                <table className="db-table">
                  <thead>
                    <tr>
                      <th>Buyer</th>
                      <th>Phone</th>
                      <th>City</th>
                      <th>GPay / UPI ID</th>
                      <th>Orders</th>
                      <th>Total Spent</th>
                      <th>Last Purchase</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.buyers.map(buyer => (
                      <tr key={buyer.email}>
                        <td>
                          <strong>{buyer.name}</strong>
                          <small style={{ display: "block", color: "var(--muted)" }}>
                            {buyer.email}
                          </small>
                        </td>
                        <td>{buyer.phone || "—"}</td>
                        <td>{buyer.city || "—"}</td>
                        <td>
                          {buyer.gpayUpiId ? (
                            <code style={{ fontFamily: "'DM Mono', monospace", fontSize: 11 }}>
                              {buyer.gpayUpiId}
                            </code>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>
                          <strong>{buyer.orderCount}</strong>
                        </td>
                        <td>
                          <strong>{formatINR(buyer.totalSpent)}</strong>
                        </td>
                        <td>
                          {new Date(buyer.lastOrderAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === "orders" && (
              <div className="db-table-wrap">
                <table className="db-table">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Buyer</th>
                      <th>Items</th>
                      <th>Payment</th>
                      <th>Amount</th>
                      <th>Fulfillment Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.orders.map(order => (
                      <tr key={order.number}>
                        <td>
                          <strong style={{ fontFamily: "'DM Mono', monospace" }}>
                            {order.number}
                          </strong>
                          <small style={{ display: "block", color: "var(--muted)" }}>
                            {new Date(order.created).toLocaleDateString("en-IN")}
                          </small>
                        </td>
                        <td>
                          <strong>{order.name}</strong>
                          <small style={{ display: "block", color: "var(--muted)" }}>
                            {order.city} · {order.zip}
                          </small>
                        </td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ display: "flex", gap: 4 }}>
                              {order.items.slice(0, 3).map((i, idx) =>
                                i.image ? (
                                  <img
                                    key={`${order.number}-${idx}`}
                                    src={i.image}
                                    alt={i.name}
                                    style={{
                                      width: 34,
                                      height: 38,
                                      objectFit: "cover",
                                      border: "1px solid var(--line)",
                                    }}
                                  />
                                ) : null
                              )}
                            </div>
                            <span>{order.items.map(i => `${i.name} (×${i.qty})`).join(", ")}</span>
                          </div>
                        </td>
                        <td>
                          <span style={{ display: "block", fontWeight: 500 }}>{order.method}</span>
                          <span
                            className={`receipt-status ${
                              order.paymentStatus === "PAID"
                                ? "paid"
                                : order.paymentStatus === "REFUNDED"
                                  ? "refunded"
                                  : "pending"
                            }`}
                            style={{ marginTop: 4 }}
                          >
                            {order.paymentStatus || "PAID"}
                          </span>
                        </td>
                        <td>
                          <strong>{formatINR(order.total)}</strong>
                        </td>
                        <td>
                          <select
                            className="db-status-select"
                            value={order.status}
                            onChange={e => handleStatusChange(order.number, e.target.value)}
                          >
                            <option value="Order Placed">Order Placed</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Out for Delivery">Out for Delivery</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === "transactions" && (
              <div className="db-table-wrap">
                <table className="db-table">
                  <thead>
                    <tr>
                      <th>Txn ID</th>
                      <th>Order #</th>
                      <th>Buyer</th>
                      <th>Method / Ref</th>
                      <th>GST Incl.</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.transactions.map(txn => (
                      <tr key={txn.id}>
                        <td>
                          <code style={{ fontFamily: "'DM Mono', monospace", fontSize: 11 }}>
                            {txn.id}
                          </code>
                        </td>
                        <td>{txn.orderNumber}</td>
                        <td>
                          <strong>{txn.buyerName}</strong>
                          <small style={{ display: "block", color: "var(--muted)" }}>
                            {txn.buyerEmail}
                          </small>
                        </td>
                        <td>
                          <span>{txn.method}</span>
                          <small style={{ display: "block", color: "var(--muted)", fontFamily: "'DM Mono', monospace" }}>
                            {txn.upiId || (txn.cardLast4 ? `•••• ${txn.cardLast4}` : txn.gatewayRef)}
                          </small>
                        </td>
                        <td>{formatINR(txn.gstIncluded)}</td>
                        <td>
                          <strong>{formatINR(txn.amount)}</strong>
                        </td>
                        <td>
                          <span
                            className={`receipt-status ${
                              txn.status === "PAID"
                                ? "paid"
                                : txn.status === "REFUNDED"
                                  ? "refunded"
                                  : "pending"
                            }`}
                          >
                            {txn.status.replace("_", " ")}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </motion.div>
  );
}
