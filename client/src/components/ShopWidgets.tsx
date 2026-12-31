import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  ArrowRight,
  Heart,
  Instagram,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
  UserRound,
  X,
} from "lucide-react";
import {
  DELIVERY_FEE,
  DISCOUNT_RATE,
  DISCOUNT_THRESHOLD,
  FREE_SHIPPING_THRESHOLD,
  formatINR,
  products,
  type CartItem,
  type Product,
} from "@/lib/catalog";
import type { AuthUser } from "@/lib/mockApi";

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });
  return <motion.div className="scroll-progress" style={{ scaleX }} />;
}

export function Logo() {
  return (
    <Link href="/" className="logo">
      <span className="logo-letter">L</span>
      <span>Luma</span>
    </Link>
  );
}

export function Header({
  count,
  wishCount,
  user,
  onCart,
}: {
  count: number;
  wishCount: number;
  user: AuthUser | null;
  onCart: () => void;
}) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const suggestions = products
    .filter(
      p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase()) ||
        p.color.toLowerCase().includes(query.toLowerCase())
    )
    .slice(0, 4);

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    { href: "/categories", label: "Categories" },
    { href: "/orders", label: "Orders" },
    { href: "/about", label: "Our story" },
  ];

  const isActive = (href: string) =>
    href === "/"
      ? location === "/"
      : location.split("?")[0].startsWith(href);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map(w => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "";

  return (
    <>
      <div className={scrolled ? "header-wrap scrolled" : "header-wrap"}>
        <header className="header container">
          <button
            className="mobile-menu"
            aria-label="Toggle navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
          <Logo />
          <nav className={open ? "nav nav-open" : "nav"}>
            {navItems.map(item => (
              <Link
                key={item.href}
                className={isActive(item.href) ? "active" : ""}
                href={item.href}
                onClick={() => setOpen(false)}
              >
                {item.label}
                {isActive(item.href) && (
                  <motion.span
                    layoutId="nav-underline"
                    className="nav-underline"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <div className="search-wrap">
              <Search size={16} />
              <input
                placeholder="Search home essentials..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              <AnimatePresence>
                {query.trim() && (
                  <motion.div
                    className="suggestions"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16 }}
                  >
                    {suggestions.map(p => (
                      <Link
                        key={p.id}
                        href={`/product/${p.id}`}
                        onClick={() => setQuery("")}
                      >
                        <img src={p.image} alt={p.name} />
                        <span>
                          {p.name}
                          <small>{formatINR(p.price)}</small>
                        </span>
                        <ArrowRight size={14} />
                      </Link>
                    ))}
                    {!suggestions.length && (
                      <p>No items match “{query}”.</p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <Link
              href="/wishlist"
              className={
                location === "/wishlist" ? "icon-btn active" : "icon-btn"
              }
              aria-label="Wishlist"
            >
              <Heart
                size={18}
                fill={location === "/wishlist" ? "currentColor" : "none"}
              />
              {wishCount > 0 && (
                <motion.b
                  key={wishCount}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  className="badge-count"
                >
                  {wishCount}
                </motion.b>
              )}
            </Link>
            {user ? (
              <Link href="/account" className="user-pill" aria-label="Account">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="user-avatar"
                    style={{ objectFit: "cover" }}
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="user-avatar">{initials}</div>
                )}
                <span>{user.name.split(" ")[0]}</span>
              </Link>
            ) : (
              <Link href="/login" className="icon-btn" aria-label="Sign in">
                <UserRound size={19} />
              </Link>
            )}
            <button
              className="icon-btn"
              onClick={onCart}
              aria-label="Open shopping bag"
            >
              <ShoppingBag size={19} />
              {count > 0 && (
                <motion.b
                  key={count}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 18 }}
                  className="badge-count"
                >
                  {count}
                </motion.b>
              )}
            </button>
          </div>
        </header>
      </div>
    </>
  );
}

export function ProductCard({
  product,
  wished,
  toggleWish,
  add,
  index = 0,
}: {
  product: Product;
  wished: boolean;
  toggleWish: () => void;
  add: () => void;
  index?: number;
}) {
  return (
    <motion.article
      layout
      className="product-card"
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.06, 0.24),
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <Link href={`/product/${product.id}`} className="product-image">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          style={
            product.inStock === false || product.stock <= 0
              ? { opacity: 0.62, filter: "grayscale(0.35)" }
              : undefined
          }
        />
        <span
          className={
            product.inStock === false || product.stock <= 0
              ? "product-tag"
              : product.tag?.includes("%")
                ? "product-tag accent"
                : "product-tag"
          }
          style={
            product.inStock === false || product.stock <= 0
              ? { background: "#22211d", color: "#fff" }
              : undefined
          }
        >
          {product.inStock === false || product.stock <= 0
            ? "Out of stock"
            : product.tag || product.category}
        </span>
        <motion.button
          whileTap={{ scale: 0.78 }}
          className={wished ? "wish wished" : "wish"}
          aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
          onClick={e => {
            e.preventDefault();
            e.stopPropagation();
            toggleWish();
          }}
        >
          <Heart size={16} fill={wished ? "currentColor" : "none"} />
        </motion.button>
        <button
          className="quick-add"
          disabled={product.inStock === false || product.stock <= 0}
          onClick={e => {
            e.preventDefault();
            e.stopPropagation();
            if (product.inStock !== false && product.stock > 0) add();
          }}
        >
          <span>
            {product.inStock === false || product.stock <= 0
              ? "Currently unavailable"
              : "Add to bag"}
          </span>
          {product.inStock !== false && product.stock > 0 && <ArrowRight size={15} />}
        </button>
      </Link>
      <div className="product-meta">
        <div>
          <p className="eyebrow">
            {product.category} · {product.color}
          </p>
          <Link href={`/product/${product.id}`}>
            <h3>{product.name}</h3>
          </Link>
        </div>
        <div className="product-price-col">
          <strong>{formatINR(product.price)}</strong>
          {product.oldPrice && <del>{formatINR(product.oldPrice)}</del>}
        </div>
      </div>
      <div className="product-footer-row">
        <div className="rating">
          <Star size={13} fill="currentColor" /> {product.rating}
          <span>({product.reviews})</span>
        </div>
        <span
          className={
            product.inStock === false || product.stock <= 0 || product.stock <= 4
              ? "stock-pill low"
              : "stock-pill"
          }
        >
          {product.inStock === false || product.stock <= 0
            ? "Out of stock"
            : product.stock <= 4
              ? `Only ${product.stock} left`
              : `${product.stock} in stock`}
        </span>
      </div>
    </motion.article>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  link = "Shop all",
  href = "/shop",
}: {
  eyebrow: string;
  title: string;
  link?: string;
  href?: string;
}) {
  return (
    <motion.div
      className="section-title"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <div>
        <p className="eyebrow vermilion">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      <Link href={href} className="text-link">
        {link} <ArrowRight size={16} />
      </Link>
    </motion.div>
  );
}

export function CartDrawer({
  open,
  items,
  close,
  update,
  checkout,
}: {
  open: boolean;
  items: CartItem[];
  close: () => void;
  update: (cartKey: string, delta: number) => void;
  checkout: () => void;
}) {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const discount =
    subtotal >= DISCOUNT_THRESHOLD ? Math.round(subtotal * DISCOUNT_RATE) : 0;
  const delivery =
    subtotal - discount >= FREE_SHIPPING_THRESHOLD || subtotal === 0
      ? 0
      : DELIVERY_FEE;
  const total = subtotal - discount + delivery;
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const itemCount = items.reduce((s, i) => s + i.qty, 0);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={close}
        >
          <motion.aside
            className="cart-drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            onClick={e => e.stopPropagation()}
          >
            <div className="drawer-head">
              <h2>
                Your bag <span>{itemCount} items</span>
              </h2>
              <button aria-label="Close bag" onClick={close}>
                <X size={20} />
              </button>
            </div>

            {items.length > 0 && (
              <div className="shipping-meter">
                <p>
                  {subtotal >= FREE_SHIPPING_THRESHOLD ? (
                    <strong>Unlocked free Express Delivery across India!</strong>
                  ) : (
                    <>
                      Add{" "}
                      <strong>
                        {formatINR(FREE_SHIPPING_THRESHOLD - subtotal)}
                      </strong>{" "}
                      more for free shipping
                    </>
                  )}
                </p>
                <div className="meter-track">
                  <motion.div
                    className="meter-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>
            )}

            {!items.length ? (
              <div className="empty">
                <ShoppingBag size={36} strokeWidth={1.4} />
                <p>Your bag is currently empty.</p>
                <Link href="/shop" className="primary-btn" onClick={close}>
                  Explore collection <ArrowRight size={15} />
                </Link>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  <AnimatePresence initial={false}>
                    {items.map(item => (
                      <motion.div
                        layout
                        className="cart-item"
                        key={item.cartKey || `${item.id}`}
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24, height: 0, paddingTop: 0, paddingBottom: 0 }}
                        transition={{ duration: 0.22 }}
                      >
                        <img src={item.image} alt={item.name} />
                        <div className="cart-item-info">
                          <h3>{item.name}</h3>
                          <p>
                            {item.selectedColor || item.color}
                            {item.selectedSize ? ` · ${item.selectedSize}` : ""} ·{" "}
                            {formatINR(item.price)}
                          </p>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                            }}
                          >
                            <div className="qty">
                              <button
                                disabled={item.qty <= 1}
                                aria-label="Decrease quantity"
                                onClick={() => update(item.cartKey || `${item.id}`, -1)}
                              >
                                <Minus size={12} />
                              </button>
                              <span>{item.qty}</span>
                              <button
                                disabled={item.qty >= item.stock}
                                aria-label="Increase quantity"
                                onClick={() => update(item.cartKey || `${item.id}`, 1)}
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                            <span className="item-line-price">
                              {formatINR(item.price * item.qty)}
                            </span>
                          </div>
                        </div>
                        <button
                          className="remove"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => update(item.cartKey || `${item.id}`, -item.qty)}
                        >
                          <X size={15} />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <div className="drawer-total">
                  <div>
                    <span>Subtotal</span>
                    <strong>{formatINR(subtotal)}</strong>
                  </div>
                  {discount > 0 && (
                    <div style={{ color: "var(--success)" }}>
                      <span>Member offer (10% off)</span>
                      <strong>-{formatINR(discount)}</strong>
                    </div>
                  )}
                  <div>
                    <span>Shipping</span>
                    <strong>
                      {delivery ? formatINR(delivery) : "Free"}
                    </strong>
                  </div>
                  <div className="grand">
                    <span>Total (incl. GST)</span>
                    <strong>{formatINR(total)}</strong>
                  </div>
                  {subtotal < DISCOUNT_THRESHOLD && (
                    <small style={{ color: "var(--muted)" }}>
                      Add {formatINR(DISCOUNT_THRESHOLD - subtotal)} more for
                      10% off your order.
                    </small>
                  )}
                  <button className="primary-btn full" onClick={checkout}>
                    Proceed to checkout · {formatINR(total)}{" "}
                    <ArrowRight size={16} />
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="container footer-grid">
        <div>
          <Logo />
          <p>Thoughtful home essentials crafted across India for slower, softer living.</p>
        </div>
        <div>
          <p className="eyebrow">Explore</p>
          <Link href="/shop">Shop all</Link>
          <Link href="/categories">Categories</Link>
          <Link href="/wishlist">Saved wishlist</Link>
          <Link href="/about">Our story</Link>
        </div>
        <div>
          <p className="eyebrow">Account</p>
          <Link href="/account">My profile</Link>
          <Link href="/orders">Order history</Link>
          <Link href="/cart">Shopping bag</Link>
          <Link href="/contact">Contact studio</Link>
        </div>
        <div>
          <p className="eyebrow">Follow along</p>
          <a href="#instagram" onClick={e => e.preventDefault()}>
            Instagram <Instagram size={14} />
          </a>
          <a href="#pinterest" onClick={e => e.preventDefault()}>
            Pinterest <ArrowRight size={14} />
          </a>
          <p
            style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: 10,
              color: "var(--muted)",
              marginTop: 18,
            }}
          >
            All prices in INR (₹)
            <br />
            Inclusive of GST
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 Luma Market India</span>
        <span>
          Made with intention <span className="dot">●</span>
        </span>
        <span>Privacy · Terms · Shipping</span>
      </div>
    </footer>
  );
}
