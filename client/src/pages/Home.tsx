import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  CreditCard,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  Heart,
  LogOut,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Star,
  Trash2,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import {
  categories,
  categoryCards,
  DELIVERY_FEE,
  DISCOUNT_RATE,
  DISCOUNT_THRESHOLD,
  formatINR,
  FREE_SHIPPING_THRESHOLD,
  getProductVariants,
  heroSlides,
  images,
  products,
  testimonials,
  type CartItem,
  type Product,
} from "@/lib/catalog";
import {
  cancelPersistedOrder,
  confirmPayment,
  connectGPay,
  disconnectGPay,
  fetchInventoryOverrides,
  fetchMe,
  fetchOrders,
  getStoredToken,
  getStoredUser,
  initiatePayment,
  mockAuth,
  mockGoogleAuth,
  mockLogout,
  syncWishlist,
  trackProductEvent,
  updateProfile,
  type AuthUser,
  type InitiatedPayment,
  type InventoryOverride,
  type PersistedOrder,
  type PersistedTransaction,
} from "@/lib/mockApi";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import {
  AdminSalesView,
  OfficialReceiptView,
  PaymentGatewayModal,
} from "@/components/TransactionViews";
import {
  CartDrawer,
  Footer,
  Header,
  ProductCard,
  ScrollProgressBar,
  SectionTitle,
} from "@/components/ShopWidgets";

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

function computeTotals(items: CartItem[]) {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const discount =
    subtotal >= DISCOUNT_THRESHOLD ? Math.round(subtotal * DISCOUNT_RATE) : 0;
  const delivery =
    subtotal === 0 || subtotal - discount >= FREE_SHIPPING_THRESHOLD
      ? 0
      : DELIVERY_FEE;
  const total = subtotal - discount + delivery;
  return { subtotal, discount, delivery, total };
}

function HomeView({
  catalog,
  wished,
  toggleWish,
  add,
}: {
  catalog: Product[];
  wished: number[];
  toggleWish: (id: number) => void;
  add: (p: Product, qty?: number) => void;
}) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [testIdx, setTestIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(
      () => setSlideIdx(i => (i + 1) % heroSlides.length),
      6500
    );
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(
      () => setTestIdx(i => (i + 1) % testimonials.length),
      6000
    );
    return () => window.clearInterval(timer);
  }, []);

  const slide = heroSlides[slideIdx];
  const marqueeItems = [
    "Small batch",
    "Crafted in India",
    `Free shipping over ${formatINR(FREE_SHIPPING_THRESHOLD)}`,
    `10% off above ${formatINR(DISCOUNT_THRESHOLD)}`,
    "Easy 30-day returns",
    "UPI · Card · COD",
  ];

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.35 }}
    >
      <main>
        {/* Hero */}
        <section className="hero container">
          <div className="hero-copy">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="eyebrow vermilion">{slide.eyebrow}</p>
                <h1>
                  {slide.titleLine1}
                  <br />
                  {slide.titleLine2Prefix}
                  <em>{slide.titleEm}</em>
                  {slide.titleLine2Suffix}
                </h1>
                <p className="hero-sub">{slide.sub}</p>
                <div className="hero-actions">
                  <Link href={slide.ctaHref} className="primary-btn">
                    {slide.ctaLabel} <ArrowRight size={17} />
                  </Link>
                  <Link href="/categories" className="secondary-btn">
                    Browse categories
                  </Link>
                </div>
                <div className="hero-note">
                  <span>{slide.id}</span>
                  <div>
                    <strong>{slide.season}</strong>
                    <small>{slide.seasonSub}</small>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="hero-image-wrap">
            <div className="hero-image">
              <AnimatePresence mode="wait">
                <motion.img
                  key={slide.id}
                  src={slide.image}
                  alt={slide.season}
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                />
              </AnimatePresence>
            </div>

            <motion.div
              className="floating-note"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <span>{slide.badge}</span>
              <strong>{slide.noteTitle}</strong>
              <ArrowRight size={17} />
            </motion.div>

            <div className="hero-controls">
              <button
                className="hero-arrow"
                aria-label="Previous slide"
                onClick={() =>
                  setSlideIdx(
                    i => (i - 1 + heroSlides.length) % heroSlides.length
                  )
                }
              >
                <ChevronLeft size={16} />
              </button>
              <div className="hero-counter">
                {slide.id} <span>/</span> 0{heroSlides.length}
              </div>
              <button
                className="hero-arrow"
                aria-label="Next slide"
                onClick={() => setSlideIdx(i => (i + 1) % heroSlides.length)}
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="hero-dots">
              {heroSlides.map((s, idx) => (
                <button
                  key={s.id}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={idx === slideIdx ? "hero-dot active" : "hero-dot"}
                  onClick={() => setSlideIdx(idx)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Infinite Marquee Strip */}
        <section className="trust-strip" aria-label="Store highlights">
          <div className="marquee-track">
            {[...marqueeItems, ...marqueeItems].map((text, idx) => (
              <span className="marquee-item" key={`${text}-${idx}`}>
                <span>{text}</span>
                <i />
              </span>
            ))}
          </div>
        </section>

        {/* Categories */}
        <section className="section container">
          <SectionTitle
            eyebrow="Curated for you"
            title="A slower kind of shopping."
            link="View all categories"
            href="/categories"
          />
          <div className="category-grid">
            {categoryCards.map((cat, idx) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
              >
                <Link
                  href={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className={`category-card ${cat.large ? "large" : ""} ${
                    cat.warm ? "warm" : ""
                  }`}
                >
                  <img src={cat.image} alt={cat.name} />
                  <div>
                    <p>
                      {cat.index} / {cat.name} · {cat.count}
                    </p>
                    <h3>
                      {cat.title}
                      <br />
                      <em>{cat.em}</em>
                    </h3>
                    <span>
                      Explore {cat.name.toLowerCase()} <ArrowRight size={15} />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Featured Products */}
        <section className="featured">
          <SectionTitle
            eyebrow="Popular picks"
            title="Things you'll love using daily."
            link="See all 20 items"
          />
          <div className="product-grid">
            {catalog.slice(0, 8).map((p, i) => (
              <ProductCard
                key={p.id}
                product={p}
                index={i}
                wished={wished.includes(p.id)}
                toggleWish={() => toggleWish(p.id)}
                add={() => add(p)}
              />
            ))}
          </div>
        </section>

        {/* Split Feature */}
        <section className="split-feature container">
          <motion.div
            className="split-image"
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
          >
            <img src={images.lifestyle} alt="Luma lifestyle studio" />
          </motion.div>
          <motion.div
            className="split-copy"
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
          >
            <p className="eyebrow vermilion">A note from Luma</p>
            <h2>
              Good design is
              <br />
              <em>felt</em> before it&apos;s seen.
            </h2>
            <p>
              We partner with independent ceramicists, weavers, and lighting
              studios from Jaipur to Pondicherry. Every piece is made in small
              batches, priced honestly in Indian Rupees, and shipped plastic-free
              to your doorstep.
            </p>
            <Link href="/about" className="text-link">
              Read our story <ArrowRight size={16} />
            </Link>
            <div className="stats-row">
              <div>
                <strong>14+</strong>
                <span>Craft studios</span>
              </div>
              <div>
                <strong>4.8★</strong>
                <span>Avg rating</span>
              </div>
              <div>
                <strong>30d</strong>
                <span>Easy returns</span>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Testimonials Carousel */}
        <section className="testimonial">
          <div className="container testimonial-inner">
            <div className="quote-mark">“</div>
            <AnimatePresence mode="wait">
              <motion.div
                key={testIdx}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.38 }}
              >
                <blockquote>{testimonials[testIdx].quote}</blockquote>
                <p className="eyebrow">
                  — {testimonials[testIdx].author} · {testimonials[testIdx].meta}
                </p>
              </motion.div>
            </AnimatePresence>
            <div className="dots">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  aria-label={`Show testimonial ${i + 1}`}
                  className={i === testIdx ? "active" : ""}
                  onClick={() => setTestIdx(i)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Newsletter */}
        <section className="newsletter container">
          <div>
            <p className="eyebrow vermilion">The good list</p>
            <h2>
              A little more <em>Luma</em>
              <br />
              in your inbox.
            </h2>
          </div>
          <form
            onSubmit={e => {
              e.preventDefault();
              toast.success("You're on the list — welcome to Luma.");
              e.currentTarget.reset();
            }}
          >
            <p>
              Early access to kiln drops, seasonal stories from our makers, and
              a {formatINR(500)} welcome note on your first order.
            </p>
            <div className="email-field">
              <input required type="email" placeholder="Your email address" />
              <button type="submit">
                Join us <ArrowRight size={16} />
              </button>
            </div>
            <small>No spam, ever. Unsubscribe in one click.</small>
          </form>
        </section>
      </main>
      <Footer />
    </motion.div>
  );
}

function ShopView({
  catalog,
  wished,
  toggleWish,
  add,
}: {
  catalog: Product[];
  wished: number[];
  toggleWish: (id: number) => void;
  add: (p: Product, qty?: number) => void;
}) {
  const [cat, setCat] = useState("All");
  const [sort, setSort] = useState("Featured");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramCat = params.get("category");
    if (paramCat && categories.includes(paramCat)) {
      setCat(paramCat);
    }
  }, []);

  const filtered = useMemo(() => {
    let list = catalog.filter(p => cat === "All" || p.category === cat);
    if (sort === "Price: low to high") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "Price: high to low") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "Top rated") list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [catalog, cat, sort]);

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3 }}
    >
      <main className="shop-page container">
        <div className="page-intro">
          <p className="eyebrow vermilion">The full collection</p>
          <h1>
            Shop the <em>collection.</em>
          </h1>
          <p>
            Thoughtful goods crafted across India, priced transparently in INR
            inclusive of GST.
          </p>
        </div>

        <div className="shop-toolbar">
          <div className="filter-pills">
            {categories.map(c => (
              <button
                key={c}
                className={cat === c ? "filter-pill selected" : "filter-pill"}
                onClick={() => setCat(c)}
              >
                {cat === c && (
                  <motion.span
                    layoutId="active-cat-pill"
                    className="filter-pill-bg"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                {c}
              </button>
            ))}
          </div>
          <div className="toolbar-right">
            <span className="result-count">{filtered.length} items</span>
            <select value={sort} onChange={e => setSort(e.target.value)}>
              <option>Featured</option>
              <option>Price: low to high</option>
              <option>Price: high to low</option>
              <option>Top rated</option>
            </select>
          </div>
        </div>

        <motion.div layout className="product-grid shop-grid">
          <AnimatePresence>
            {filtered.map((p, i) => (
              <ProductCard
                key={p.id}
                product={p}
                index={i}
                wished={wished.includes(p.id)}
                toggleWish={() => toggleWish(p.id)}
                add={() => add(p)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </main>
      <Footer />
    </motion.div>
  );
}

function CategoriesView() {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3 }}
    >
      <main className="shop-page container">
        <div className="page-intro">
          <p className="eyebrow vermilion">Browse by room</p>
          <h1>
            Find your next <em>favourite.</em>
          </h1>
          <p>
            Explore curated collections shaped around daily rituals — from warm
            lighting to handloom textiles.
          </p>
        </div>
        <div className="category-grid">
          {categories
            .filter(c => c !== "All")
            .map((name, idx) => {
              const count = products.filter(p => p.category === name).length;
              const img =
                name === "Lighting"
                  ? images.lamp
                  : name === "Kitchen"
                    ? images.still
                    : name === "Home"
                      ? images.vases
                      : name === "Textiles"
                        ? images.hero
                        : images.lifestyle;
              return (
                <motion.div
                  key={name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06 }}
                >
                  <Link
                    href={`/shop?category=${encodeURIComponent(name)}`}
                    className={`category-card ${name === "Lighting" ? "warm" : ""}`}
                    style={{ height: 360 }}
                  >
                    <img src={img} alt={name} />
                    <div>
                      <p>
                        0{idx + 1} · {count} items
                      </p>
                      <h3>
                        <em>{name}</em>
                      </h3>
                      <span>
                        Shop {name.toLowerCase()} <ArrowRight size={15} />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
        </div>
      </main>
      <Footer />
    </motion.div>
  );
}

function ProductView({
  catalog,
  id,
  add,
  buyNow,
  wished,
  toggleWish,
}: {
  catalog: Product[];
  id: string;
  add: (p: Product, qty?: number, size?: string, color?: string) => void;
  buyNow: (p: Product, qty: number, size: string, color: string) => void;
  wished: number[];
  toggleWish: (id: number) => void;
}) {
  const p = catalog.find(x => x.id === Number(id)) || catalog[0];
  const isOutOfStock = p.inStock === false || p.stock <= 0;
  const variants = useMemo(() => getProductVariants(p), [p]);
  const [selectedSize, setSelectedSize] = useState(variants.sizes[0]);
  const [selectedColor, setSelectedColor] = useState(variants.colors[0].name);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    const v = getProductVariants(p);
    setSelectedSize(v.sizes[0]);
    setSelectedColor(v.colors[0].name);
    setQty(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
    trackProductEvent({
      productId: p.id,
      productName: p.name,
      category: p.category,
      image: p.image,
      event: "view",
    });
  }, [id, p]);

  const related = catalog.filter(x => x.id !== p.id).slice(0, 4);

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3 }}
    >
      <main className="product-page container">
        <Link href="/shop" className="back-link">
          <ArrowLeft size={14} /> Back to shop
        </Link>
        <div className="product-detail">
          <motion.div
            className="detail-image"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <img src={p.image} alt={p.name} />
            <span
              className={
                p.tag?.includes("%") ? "product-tag accent" : "product-tag"
              }
            >
              {p.tag || p.category}
            </span>
          </motion.div>
          <div className="detail-copy">
            <p className="eyebrow vermilion">
              {p.category} · {p.color}
            </p>
            <h1>{p.name}</h1>
            <div className="detail-rating">
              <Star size={15} fill="currentColor" /> {p.rating}{" "}
              <span>· {p.reviews} verified reviews</span>
            </div>
            <p className="detail-price">
              {formatINR(p.price)}
              {p.oldPrice && <del>{formatINR(p.oldPrice)}</del>}
            </p>
            <p className="detail-tax">
              Inclusive of all taxes (GST) ·{" "}
              {isOutOfStock ? (
                <strong style={{ color: "#b53420" }}>Currently out of stock</strong>
              ) : (
                `${p.stock} available in studio`
              )}
            </p>
            <p className="detail-description">{p.description}</p>

            <div className="detail-rule" />
            <div className="detail-row">
              <span>Colour</span>
              <strong>{p.color}</strong>
            </div>
            <div className="detail-row">
              <span>Materials</span>
              <strong>{p.materials}</strong>
            </div>
            <div className="detail-row">
              <span>Dimensions</span>
              <strong>{p.dimensions}</strong>
            </div>
            <div className="detail-row">
              <span>Craft origin</span>
              <strong>{p.origin}</strong>
            </div>
            <div className="detail-row">
              <span>SKU</span>
              <strong style={{ fontFamily: "'DM Mono', monospace" }}>
                {p.sku}
              </strong>
            </div>

            <div className="variant-block">
              <div className="variant-label">
                <span>Select Size</span>
                <strong>{selectedSize}</strong>
              </div>
              <div className="size-pills">
                {variants.sizes.map(sz => (
                  <button
                    key={sz}
                    type="button"
                    className={selectedSize === sz ? "size-pill selected" : "size-pill"}
                    onClick={() => setSelectedSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="variant-block">
              <div className="variant-label">
                <span>Select Colour</span>
                <strong>{selectedColor}</strong>
              </div>
              <div className="color-swatches">
                {variants.colors.map(col => (
                  <button
                    key={col.name}
                    type="button"
                    className={
                      selectedColor === col.name
                        ? "color-swatch-btn selected"
                        : "color-swatch-btn"
                    }
                    onClick={() => setSelectedColor(col.name)}
                  >
                    <span className="swatch-dot" style={{ background: col.hex }} />
                    <span>{col.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="detail-qty-row">
              <div className="qty">
                <button
                  disabled={qty <= 1}
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                >
                  <Minus size={14} />
                </button>
                <span>{qty}</span>
                <button
                  disabled={qty >= p.stock}
                  onClick={() => setQty(q => Math.min(p.stock, q + 1))}
                >
                  <Plus size={14} />
                </button>
              </div>
              <button
                className="primary-btn"
                style={{ flex: 1 }}
                disabled={isOutOfStock}
                onClick={() => add(p, qty, selectedSize, selectedColor)}
              >
                {isOutOfStock
                  ? "Out of stock"
                  : `Add to bag · ${formatINR(p.price * qty)}`}
                <ShoppingBag size={16} />
              </button>
            </div>
            <button
              className="secondary-btn full"
              style={{ borderColor: "var(--ink)", fontWeight: 600 }}
              disabled={isOutOfStock}
              onClick={() => buyNow(p, qty, selectedSize, selectedColor)}
            >
              {isOutOfStock ? "Currently unavailable" : "Buy now · Fast Checkout"}{" "}
              {!isOutOfStock && <ArrowRight size={15} />}
            </button>
            <button
              className={
                wished.includes(p.id)
                  ? "secondary-btn full wished"
                  : "secondary-btn full"
              }
              onClick={() => toggleWish(p.id)}
            >
              <Heart
                size={16}
                fill={wished.includes(p.id) ? "currentColor" : "none"}
              />
              {wished.includes(p.id) ? "Saved to wishlist" : "Save to wishlist"}
            </button>

            <div className="accordions">
              <details open>
                <summary>
                  Details & care <ChevronDown size={16} />
                </summary>
                <p>
                  Small-batch crafted and inspected by hand before dispatch.
                  Ships within 2–3 business days in recyclable honeycomb wrap.
                </p>
              </details>
              <details>
                <summary>
                  Shipping & returns <ChevronDown size={16} />
                </summary>
                <p>
                  Complimentary express delivery on orders above{" "}
                  {formatINR(FREE_SHIPPING_THRESHOLD)}. Flat{" "}
                  {formatINR(DELIVERY_FEE)} shipping below that. Easy 30-day
                  returns and replacements across India.
                </p>
              </details>
            </div>
          </div>
        </div>

        <SectionTitle
          eyebrow="You may also like"
          title="Pair it with."
          link="View all"
        />
        <div className="product-grid">
          {related.map((item, idx) => (
            <ProductCard
              key={item.id}
              product={item}
              index={idx}
              wished={wished.includes(item.id)}
              toggleWish={() => toggleWish(item.id)}
              add={() => add(item)}
            />
          ))}
        </div>
      </main>
      <Footer />
    </motion.div>
  );
}

function WishlistView({
  catalog,
  wished,
  toggleWish,
  add,
}: {
  catalog: Product[];
  wished: number[];
  toggleWish: (id: number) => void;
  add: (p: Product, qty?: number) => void;
}) {
  const saved = catalog.filter(p => wished.includes(p.id));
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3 }}
    >
      <main className="shop-page container">
        <div className="page-intro">
          <p className="eyebrow vermilion">Saved for later</p>
          <h1>
            Your <em>wishlist.</em>
          </h1>
          <p>
            Keep all your favourite home pieces in one place and add them to your
            bag whenever you&apos;re ready.
          </p>
        </div>
        {saved.length ? (
          <div className="product-grid shop-grid">
            {saved.map((p, i) => (
              <ProductCard
                key={p.id}
                product={p}
                index={i}
                wished={true}
                toggleWish={() => toggleWish(p.id)}
                add={() => add(p)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-orders">
            <Heart size={32} strokeWidth={1.4} />
            <p>You haven&apos;t saved any items yet.</p>
            <Link href="/shop" className="primary-btn">
              Explore the collection <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </motion.div>
  );
}

function CartPageView({
  items,
  update,
  checkout,
}: {
  items: CartItem[];
  update: (cartKey: string, delta: number) => void;
  checkout: () => void;
}) {
  const { subtotal, discount, delivery, total } = computeTotals(items);
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3 }}
    >
      <main className="checkout-page container">
        <div className="page-intro left">
          <p className="eyebrow vermilion">Shopping bag</p>
          <h1>
            Review your <em>bag.</em>
          </h1>
        </div>
        {!items.length ? (
          <div className="empty-orders">
            <ShoppingBag size={34} strokeWidth={1.4} />
            <p>Your bag is currently empty.</p>
            <Link href="/shop" className="primary-btn">
              Explore collection <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="checkout-grid">
            <div>
              {items.map(item => (
                <div className="cart-item" key={item.cartKey || `${item.id}`}>
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: 92, height: 108 }}
                  />
                  <div className="cart-item-info">
                    <p className="eyebrow" style={{ marginBottom: 4 }}>
                      {item.category} · {item.selectedColor || item.color}
                      {item.selectedSize ? ` · ${item.selectedSize}` : ""}
                    </p>
                    <h3 style={{ fontSize: 16 }}>{item.name}</h3>
                    <p>{formatINR(item.price)} each</p>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 18,
                      }}
                    >
                      <div className="qty">
                        <button
                          disabled={item.qty <= 1}
                          onClick={() => update(item.cartKey || `${item.id}`, -1)}
                        >
                          <Minus size={13} />
                        </button>
                        <span>{item.qty}</span>
                        <button
                          disabled={item.qty >= item.stock}
                          onClick={() => update(item.cartKey || `${item.id}`, 1)}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <button
                        className="text-link"
                        style={{ fontSize: 11 }}
                        onClick={() => update(item.cartKey || `${item.id}`, -item.qty)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <strong style={{ fontSize: 15 }}>
                    {formatINR(item.price * item.qty)}
                  </strong>
                </div>
              ))}
            </div>
            <aside className="checkout-summary">
              <h2>Bag summary</h2>
              <div className="summary-line">
                <span>Subtotal</span>
                <strong>{formatINR(subtotal)}</strong>
              </div>
              <div className="summary-line">
                <span>Discount {discount ? "(10%)" : ""}</span>
                <strong>-{formatINR(discount)}</strong>
              </div>
              <div className="summary-line">
                <span>Delivery</span>
                <strong>{delivery ? formatINR(delivery) : "Free"}</strong>
              </div>
              <div className="summary-total">
                <span>Total (incl. GST)</span>
                <strong>{formatINR(total)}</strong>
              </div>
              <button className="primary-btn full" onClick={checkout}>
                Proceed to checkout <ArrowRight size={16} />
              </button>
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </motion.div>
  );
}

const UPI_HANDLES = ["@okicici", "@okaxis", "@okhdfcbank", "@oksbi"];

function GPayLogoIcon() {
  return (
    <span className="gpay-logo-pill" aria-hidden="true">
      <span style={{ color: "#4285F4" }}>G</span>
    </span>
  );
}

function buildUpiDeepLink(upiId: string, name: string, amountINR: number, note: string) {
  const params = new URLSearchParams({
    pa: upiId.trim(),
    pn: name.trim() || "Luma Market",
    am: String(Math.max(1, Math.round(amountINR))),
    cu: "INR",
    tn: note,
  });
  return `upi://pay?${params.toString()}`;
}

function applyUpiHandle(current: string, handle: string) {
  const base = current.split("@")[0].trim() || "yourname";
  return `${base}${handle}`;
}

function GPayManager({
  user,
  onSave,
  onDisconnect,
}: {
  user: AuthUser;
  onSave: (input: { upiId: string; displayName?: string }) => Promise<void>;
  onDisconnect: () => Promise<void>;
}) {
  const [editing, setEditing] = useState(!user.gpay);
  const [upiId, setUpiId] = useState(user.gpay?.upiId || "");
  const [displayName, setDisplayName] = useState(user.gpay?.displayName || user.name);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setUpiId(user.gpay?.upiId || "");
    setDisplayName(user.gpay?.displayName || user.name);
    if (user.gpay) setEditing(false);
  }, [user]);

  const copyUpi = () => {
    if (!user.gpay?.upiId) return;
    void navigator.clipboard?.writeText(user.gpay.upiId);
    toast.success(`Copied ${user.gpay.upiId}`);
  };

  return (
    <div className={user.gpay && !editing ? "gpay-card connected" : "gpay-card"}>
      <div className="gpay-head">
        <div className="gpay-brand">
          <GPayLogoIcon />
          <span>Google Pay (UPI)</span>
        </div>
        {user.gpay && !editing && (
          <span className="gpay-status">
            <Check size={11} /> Connected
          </span>
        )}
      </div>

      {user.gpay && !editing ? (
        <>
          <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>
            Your personal Google Pay UPI ID is saved to your account for instant one-click checkout.
          </p>
          <div className="gpay-upi-row">
            <div>
              <small style={{ display: "block", fontSize: 10, color: "var(--muted)" }}>
                {user.gpay.displayName}
              </small>
              <code>{user.gpay.upiId}</code>
            </div>
            <button
              type="button"
              className="secondary-btn"
              style={{ padding: "7px 10px", fontSize: 11 }}
              onClick={copyUpi}
            >
              <Copy size={13} /> Copy
            </button>
          </div>
          <div className="gpay-actions-row">
            <button
              type="button"
              className="secondary-btn"
              style={{ padding: "8px 14px", fontSize: 11 }}
              onClick={() => setEditing(true)}
            >
              Change UPI ID
            </button>
            <button
              type="button"
              className="danger-btn"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await onDisconnect();
                  setEditing(true);
                  toast.success("Google Pay disconnected.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              <Trash2 size={13} /> Disconnect
            </button>
          </div>
        </>
      ) : (
        <form
          className="simple-form"
          onSubmit={async e => {
            e.preventDefault();
            setError("");
            setBusy(true);
            try {
              await onSave({ upiId, displayName });
              toast.success("Google Pay connected & saved to your account!");
              setEditing(false);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Could not connect GPay.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <p style={{ fontSize: 12, color: "var(--muted)", margin: 0 }}>
            Enter your personal Google Pay UPI ID to connect it for fast checkout and direct{" "}
            <code>upi://pay</code> payment links.
          </p>
          {error && (
            <div className="auth-error">
              <AlertCircle size={15} /> {error}
            </div>
          )}
          <label>
            Your GPay UPI ID
            <input
              required
              placeholder="yourname@okicici"
              value={upiId}
              onChange={e => setUpiId(e.target.value)}
            />
          </label>
          <div className="upi-chips">
            {UPI_HANDLES.map(handle => (
              <button
                key={handle}
                type="button"
                className="upi-chip"
                onClick={() => setUpiId(v => applyUpiHandle(v, handle))}
              >
                {handle}
              </button>
            ))}
          </div>
          <label>
            Account / Display name
            <input
              placeholder={user.name}
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
            />
          </label>
          <div className="gpay-actions-row">
            <button type="submit" className="gpay-pay-btn" disabled={busy}>
              {busy ? "Connecting..." : "Connect Google Pay"} <Check size={15} />
            </button>
            {user.gpay && (
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}

function AuthAndAccountView({
  mode,
  user,
  orders,
  wishCount,
  onAuth,
  onGoogleAuth,
  onLogout,
  onProfileUpdate,
}: {
  mode: "login" | "account";
  user: AuthUser | null;
  orders: PersistedOrder[];
  wishCount: number;
  onAuth: (
    kind: "login" | "register",
    data: { name?: string; email: string; password: string }
  ) => Promise<void>;
  onGoogleAuth: (credential: string) => Promise<void>;
  onLogout: () => Promise<void>;
  onProfileUpdate: (updates: {
    name?: string;
    phone?: string;
    city?: string;
  }) => Promise<void>;
}) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState("");
  const [busy, setBusy] = useState(false);

  const [profName, setProfName] = useState(user?.name || "");
  const [profPhone, setProfPhone] = useState(user?.phone || "");
  const [profCity, setProfCity] = useState(user?.city || "");

  useEffect(() => {
    setProfName(user?.name || "");
    setProfPhone(user?.phone || "");
    setProfCity(user?.city || "");
  }, [user]);

  if (user && mode === "account") {
    const totalSpent = orders
      .filter(o => o.status !== "Cancelled")
      .reduce((s, o) => s + o.total, 0);
    const initials = user.name
      .split(" ")
      .map(w => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    return (
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.3 }}
      >
        <main className="simple-page container">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 20,
              marginBottom: 32,
              paddingBottom: 26,
              borderBottom: "1px solid var(--line)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: "1px solid var(--line)",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    background: "var(--ink)",
                    color: "var(--paper)",
                    display: "grid",
                    placeItems: "center",
                    font: "500 22px Fraunces, serif",
                  }}
                >
                  {initials}
                </div>
              )}
              <div>
                <p className="eyebrow vermilion" style={{ marginBottom: 6 }}>
                  My Account
                </p>
                <h1 style={{ fontSize: "clamp(32px, 3.6vw, 44px)", margin: 0 }}>
                  Welcome back, <em>{user.name.split(" ")[0]}.</em>
                </h1>
                <p style={{ fontSize: 13, color: "var(--muted)", margin: "6px 0 0" }}>
                  {user.email} · Member since{" "}
                  {new Date(user.createdAt).toLocaleDateString("en-IN", {
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
            <button className="secondary-btn" onClick={onLogout}>
              <LogOut size={15} /> Sign out
            </button>
          </div>

          <div className="account-stats">
            <div className="stat-card">
              <span>Total orders</span>
              <strong>{orders.length}</strong>
            </div>
            <div className="stat-card">
              <span>Total spent</span>
              <strong>{formatINR(totalSpent)}</strong>
            </div>
            <div className="stat-card">
              <span>Saved items</span>
              <strong>{wishCount}</strong>
            </div>
          </div>

          <div className="account-grid">
            <div className="account-panel">
              <h2>Personal details</h2>
              <form
                className="simple-form"
                onSubmit={async e => {
                  e.preventDefault();
                  setBusy(true);
                  try {
                    await onProfileUpdate({
                      name: profName,
                      phone: profPhone,
                      city: profCity,
                    });
                    toast.success("Your profile has been updated.");
                  } catch (err) {
                    toast.error(
                      err instanceof Error ? err.message : "Could not save."
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <label>
                  Full name
                  <input
                    required
                    value={profName}
                    onChange={e => setProfName(e.target.value)}
                  />
                </label>
                <label>
                  Email address
                  <input disabled value={user.email} style={{ opacity: 0.7 }} />
                </label>
                <label>
                  Mobile number
                  <input
                    placeholder="+91 98450 12345"
                    value={profPhone}
                    onChange={e => setProfPhone(e.target.value)}
                  />
                </label>
                <label>
                  City
                  <input
                    placeholder="Bengaluru"
                    value={profCity}
                    onChange={e => setProfCity(e.target.value)}
                  />
                </label>
                <button className="primary-btn" disabled={busy}>
                  {busy ? "Saving..." : "Save changes"} <Check size={15} />
                </button>
              </form>
            </div>

            <div className="account-panel">
              <h2>Your shopping</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <Link className="primary-btn full" href="/orders">
                  <Package size={16} /> Track & view orders ({orders.length})
                </Link>
                <Link className="secondary-btn full" href="/wishlist">
                  <Heart size={16} /> Saved wishlist ({wishCount})
                </Link>
                <Link className="secondary-btn full" href="/cart">
                  <ShoppingBag size={16} /> View shopping bag
                </Link>
                <Link className="secondary-btn full" href="/shop">
                  Explore collection <ArrowRight size={15} />
                </Link>
              </div>
              <div
                style={{
                  marginTop: 22,
                  paddingTop: 18,
                  borderTop: "1px solid var(--line)",
                  fontSize: 12,
                  color: "var(--muted)",
                  lineHeight: 1.6,
                }}
              >
                Need help with an order? Visit{" "}
                <Link href="/contact" className="text-link">
                  Contact Studio
                </Link>{" "}
                — our team replies Monday to Friday, 10am–6pm IST.
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.35 }}
      className="signin-shell"
    >
      <div className="signin-visual">
        <img src={images.hero} alt="Luma Market home essentials" />
        <div className="signin-brand-top">
          <span className="logo-letter">L</span>
          <span>Luma</span>
        </div>
        <div className="signin-visual-copy">
          <p
            style={{
              font: "10px 'DM Mono', monospace",
              textTransform: "uppercase",
              letterSpacing: "0.16em",
              marginBottom: 12,
              opacity: 0.85,
            }}
          >
            Luma Market · India
          </p>
          <h1>
            Thoughtful pieces for <em>everyday</em> calm.
          </h1>
          <p>
            Handpicked ceramics, soft linen, and warm lighting made in small batches across India.
          </p>
        </div>
      </div>

      <div className="signin-panel">
        <div className="signin-card">
          <p className="eyebrow vermilion" style={{ justifyContent: "center", marginBottom: 12 }}>
            Welcome to Luma
          </p>
          <h2>
            Good to see <em>you.</em>
          </h2>
          <p className="signin-sub">
            Sign in with your Google account to browse the collection, save favourites, and track your orders.
          </p>

          {authError && (
            <div className="auth-error" style={{ marginBottom: 16, textAlign: "left" }}>
              <AlertCircle size={16} />
              <span>{authError}</span>
            </div>
          )}

          <div className="signin-google-box">
            <GoogleSignInButton
              onCredential={async credential => {
                setAuthError("");
                await onGoogleAuth(credential);
                toast.success("Welcome to Luma Market!");
              }}
              onError={msg => {
                setAuthError(msg);
                toast.error(msg);
              }}
            />
          </div>

          <div className="signin-perks">
            <span>
              <Truck size={14} color="var(--accent)" /> Free delivery over {formatINR(FREE_SHIPPING_THRESHOLD)}
            </span>
            <span>
              <ShieldCheck size={14} color="var(--accent)" /> Safe Google sign-in
            </span>
            <span>
              <RotateCcw size={14} color="var(--accent)" /> 30-day easy returns
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function CheckoutView({
  items,
  user,
  placeOrder,
  onConnectGPay,
}: {
  items: CartItem[];
  user: AuthUser | null;
  placeOrder: (data: any) => Promise<void>;
  onConnectGPay: (input: { upiId: string; displayName?: string }) => Promise<void>;
}) {
  const [method, setMethod] = useState<
    | "Google Pay (GPay)"
    | "PayPal"
    | "UPI"
    | "Credit Card"
    | "Debit Card"
    | "Cash on delivery"
  >("Google Pay (GPay)");
  const [busy, setBusy] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: "",
    city: user?.city || "",
    state: "Karnataka",
    zip: "",
    upi: user?.gpay?.upiId || "",
    paypalEmail: user?.email || "",
    card: "",
    cardName: user?.name || "",
    cardExpiry: "",
    cardCvv: "",
  });

  useEffect(() => {
    if (user) {
      setForm(prev => ({
        ...prev,
        name: prev.name || user.name,
        email: prev.email || user.email,
        phone: prev.phone || user.phone || "",
        city: prev.city || user.city || "",
        upi: prev.upi || user.gpay?.upiId || "",
        paypalEmail: prev.paypalEmail || user.email,
        cardName: prev.cardName || user.name,
      }));
    }
  }, [user]);

  const { subtotal, discount, delivery, total } = computeTotals(items);
  const activeUpi = (form.upi || user?.gpay?.upiId || "").trim();
  const isUpiMethod = method === "Google Pay (GPay)" || method === "UPI";
  const isCardMethod = method === "Credit Card" || method === "Debit Card";
  const upiLink = activeUpi
    ? buildUpiDeepLink(
        activeUpi,
        user?.gpay?.displayName || "Luma Market",
        total,
        `Luma Market Order (${items.length} items)`
      )
    : "";

  if (!items.length) {
    return (
      <motion.div variants={pageVariants} initial="initial" animate="animate">
        <main className="simple-page container">
          <p className="eyebrow vermilion">Checkout</p>
          <h1>
            Your bag is <em>empty.</em>
          </h1>
          <p className="simple-lede">
            Add a few considered things before checking out.
          </p>
          <Link className="primary-btn" href="/shop">
            Explore collection <ArrowRight size={16} />
          </Link>
        </main>
        <Footer />
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3 }}
    >
      <main className="checkout-page container">
        <div className="page-intro left">
          <p className="eyebrow vermilion">Almost yours</p>
          <h1>
            Complete your <em>order.</em>
          </h1>
        </div>
        <div className="checkout-grid">
          <form
            className="checkout-form"
            onSubmit={async e => {
              e.preventDefault();
              if (items.some(i => i.qty > i.stock)) {
                return toast.error("One item exceeds available stock.");
              }
              setBusy(true);
              try {
                const digitsOnly = form.card.replace(/\D/g, "");
                await placeOrder({
                  name: form.name,
                  email: form.email,
                  phone: form.phone,
                  address: form.address,
                  city: form.city,
                  state: form.state,
                  zip: form.zip,
                  method,
                  upiId: isUpiMethod ? form.upi.trim() : undefined,
                  paypalEmail: method === "PayPal" ? form.paypalEmail.trim() : undefined,
                  cardLast4: isCardMethod ? digitsOnly.slice(-4) || "4242" : undefined,
                  subtotal,
                  discount,
                  delivery,
                  total,
                  items: items.map(i => ({
                    id: i.id,
                    name: i.name,
                    price: i.price,
                    qty: i.qty,
                    image: i.image,
                    color: i.selectedColor || i.color,
                    size: i.selectedSize,
                    category: i.category,
                  })),
                });
              } finally {
                setBusy(false);
              }
            }}
          >
            <h2>Delivery details</h2>
            {!user && (
              <div
                style={{
                  padding: "14px 16px",
                  background: "#fdf1ef",
                  border: "1px solid #f0c2ba",
                  fontSize: 12,
                  marginBottom: 16,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <span>Sign in to connect your GPay & save this order to history.</span>
                <Link href="/login?next=/checkout" className="text-link">
                  Sign in <ArrowRight size={13} />
                </Link>
              </div>
            )}
            <input
              required
              placeholder="Full name"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
            <div className="form-row">
              <input
                required
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
              />
              <input
                required
                placeholder="Mobile number (+91)"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <input
              required
              placeholder="Flat, house no., street, landmark"
              value={form.address}
              onChange={e => setForm({ ...form, address: e.target.value })}
            />
            <div className="form-row">
              <input
                required
                placeholder="City (e.g. Bengaluru)"
                value={form.city}
                onChange={e => setForm({ ...form, city: e.target.value })}
              />
              <input
                required
                placeholder="State (e.g. Karnataka)"
                value={form.state}
                onChange={e => setForm({ ...form, state: e.target.value })}
              />
            </div>
            <input
              required
              pattern="[0-9]{6}"
              title="Enter a valid 6-digit Indian PIN code"
              placeholder="PIN code (6 digits, e.g. 560038)"
              value={form.zip}
              onChange={e => setForm({ ...form, zip: e.target.value })}
            />

            <h2>Payment method</h2>
            <div className="payment-options-grid">
              {[
                { key: "Google Pay (GPay)" as const, label: "Google Pay" },
                { key: "PayPal" as const, label: "PayPal" },
                { key: "UPI" as const, label: "UPI Apps" },
                { key: "Credit Card" as const, label: "Credit Card" },
                { key: "Debit Card" as const, label: "Debit Card" },
                { key: "Cash on delivery" as const, label: "Cash on Delivery" },
              ].map(({ key, label }) => (
                <button
                  type="button"
                  key={key}
                  className={method === key ? "selected" : ""}
                  onClick={() => setMethod(key)}
                >
                  {key === "Google Pay (GPay)" && <GPayLogoIcon />}
                  {key === "PayPal" && (
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: "#003087",
                        color: "#fff",
                        display: "grid",
                        placeItems: "center",
                        fontWeight: 700,
                        fontSize: 13,
                      }}
                    >
                      P
                    </span>
                  )}
                  {key === "UPI" && <Smartphone size={18} />}
                  {(key === "Credit Card" || key === "Debit Card") && (
                    <CreditCard size={18} />
                  )}
                  {key === "Cash on delivery" && <Banknote size={18} />}
                  <span>{label}</span>
                  {method === key && <Check size={13} color="var(--accent)" />}
                </button>
              ))}
            </div>

            {isUpiMethod && (
              <div
                className={user?.gpay ? "gpay-card connected" : "gpay-card"}
                style={{ marginBottom: 18, marginTop: 0 }}
              >
                <div className="gpay-head">
                  <div className="gpay-brand">
                    {method === "Google Pay (GPay)" ? <GPayLogoIcon /> : <Smartphone size={18} />}
                    <span>{method === "Google Pay (GPay)" ? "Google Pay (GPay)" : "Pay with any UPI app"}</span>
                  </div>
                  {user?.gpay && (
                    <span className="gpay-status">
                      <Check size={11} /> Saved
                    </span>
                  )}
                </div>

                <input
                  required
                  placeholder={
                    method === "Google Pay (GPay)"
                      ? "Enter your GPay UPI ID (e.g. yourname@okicici)"
                      : "Enter UPI ID (e.g. name@ybl or name@paytm)"
                  }
                  value={form.upi}
                  onChange={e => setForm({ ...form, upi: e.target.value })}
                  style={{ marginBottom: 8, background: "white" }}
                />

                <div className="upi-chips">
                  {(method === "Google Pay (GPay)"
                    ? UPI_HANDLES
                    : ["@ybl", "@ibl", "@paytm", "@upi"]
                  ).map(handle => (
                    <button
                      key={handle}
                      type="button"
                      className="upi-chip"
                      onClick={() =>
                        setForm(prev => ({
                          ...prev,
                          upi: applyUpiHandle(prev.upi, handle),
                        }))
                      }
                    >
                      {handle}
                    </button>
                  ))}
                </div>

                <div className="gpay-actions-row">
                  {user && form.upi && form.upi !== user.gpay?.upiId && (
                    <button
                      type="button"
                      className="secondary-btn"
                      disabled={connecting}
                      onClick={async () => {
                        setConnecting(true);
                        try {
                          await onConnectGPay({ upiId: form.upi, displayName: form.name || user.name });
                          toast.success("UPI ID saved for faster checkout!");
                        } catch (err) {
                          toast.error(err instanceof Error ? err.message : "Invalid UPI ID.");
                        } finally {
                          setConnecting(false);
                        }
                      }}
                    >
                      {connecting ? "Saving..." : "Save UPI ID"}
                    </button>
                  )}

                  {activeUpi && (
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => {
                        void navigator.clipboard?.writeText(activeUpi);
                        toast.success(`Copied ${activeUpi}`);
                      }}
                    >
                      <Copy size={13} /> Copy UPI ID
                    </button>
                  )}
                </div>

                {upiLink && (
                  <a
                    href={upiLink}
                    className="gpay-pay-btn"
                    style={{ marginTop: 12 }}
                    onClick={() =>
                      toast.info(`Opening payment app for ${formatINR(total)}`)
                    }
                  >
                    <span>Pay {formatINR(total)} with {method === "Google Pay (GPay)" ? "Google Pay" : "UPI App"}</span>
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            )}

            {method === "PayPal" && (
              <div className="gpay-card" style={{ marginBottom: 18, marginTop: 0 }}>
                <p style={{ fontSize: 12, color: "var(--muted)", margin: "0 0 10px" }}>
                  Enter your PayPal email to continue securely with PayPal Express Checkout.
                </p>
                <input
                  required
                  type="email"
                  placeholder="your-email@paypal.com"
                  value={form.paypalEmail}
                  onChange={e => setForm({ ...form, paypalEmail: e.target.value })}
                  style={{ marginBottom: 0, background: "white" }}
                />
              </div>
            )}

            {isCardMethod && (
              <div className="gpay-card" style={{ marginBottom: 18, marginTop: 0 }}>
                <p style={{ fontSize: 12, color: "var(--muted)", margin: "0 0 10px" }}>
                  Enter your {method.toLowerCase()} details. You&apos;ll verify with a quick OTP step next.
                </p>
                <input
                  required
                  placeholder="Cardholder name"
                  value={form.cardName}
                  onChange={e => setForm({ ...form, cardName: e.target.value })}
                  style={{ background: "white" }}
                />
                <input
                  required
                  pattern="[0-9 ]{12,19}"
                  placeholder="Card number (demo: 4242 4242 4242 4242)"
                  value={form.card}
                  onChange={e => setForm({ ...form, card: e.target.value })}
                  style={{ background: "white" }}
                />
                <div className="form-row">
                  <input
                    required
                    placeholder="Expiry (MM/YY)"
                    maxLength={5}
                    value={form.cardExpiry}
                    onChange={e => setForm({ ...form, cardExpiry: e.target.value })}
                    style={{ background: "white", marginBottom: 0 }}
                  />
                  <input
                    required
                    type="password"
                    maxLength={4}
                    placeholder="CVV"
                    value={form.cardCvv}
                    onChange={e => setForm({ ...form, cardCvv: e.target.value.replace(/\D/g, "") })}
                    style={{ background: "white", marginBottom: 0 }}
                  />
                </div>
              </div>
            )}
            <button className="primary-btn full" type="submit" disabled={busy}>
              {busy
                ? "Opening payment gateway..."
                : `Proceed to Pay · ${formatINR(total)}`}
              <ArrowRight size={16} />
            </button>
          </form>

          <aside className="checkout-summary">
            <h2>Order summary</h2>
            {items.map(i => (
              <div className="summary-item-row" key={i.id}>
                <img src={i.image} alt={i.name} />
                <div>
                  <strong>{i.name}</strong>
                  <small>
                    Qty {i.qty} · {i.color}
                  </small>
                </div>
                <strong>{formatINR(i.price * i.qty)}</strong>
              </div>
            ))}
            <div className="summary-line">
              <span>Subtotal</span>
              <strong>{formatINR(subtotal)}</strong>
            </div>
            {discount > 0 && (
              <div className="summary-line" style={{ color: "var(--success)" }}>
                <span>Discount (10% off)</span>
                <strong>-{formatINR(discount)}</strong>
              </div>
            )}
            <div className="summary-line">
              <span>Delivery</span>
              <strong>{delivery ? formatINR(delivery) : "Free"}</strong>
            </div>
            <div className="summary-total">
              <span>Total (incl. GST)</span>
              <strong>{formatINR(total)}</strong>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </motion.div>
  );
}

function OrderConfirmationView({ order }: { order?: PersistedOrder | null }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.35 }}
    >
      <main className="simple-page container order-confirm">
        <motion.div
          className="success-mark"
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 16 }}
        >
          <Check size={34} strokeWidth={2.4} />
        </motion.div>
        <p className="eyebrow vermilion">Order confirmed</p>
        <h1>
          It&apos;s on its <em>way.</em>
        </h1>
        <p className="simple-lede">
          Thank you, {order?.name || "friend"}. We&apos;ve saved your order in
          the database and sent confirmation to{" "}
          <strong>{order?.email || "your inbox"}</strong>.
        </p>

        <div className="order-summary-card">
          <div className="order-meta-grid">
            <div>
              <span>Order number</span>
              <strong>{order?.number || "LM-2026-00001"}</strong>
            </div>
            <div>
              <span>Total paid</span>
              <strong>{formatINR(order?.total || 0)}</strong>
            </div>
            <div>
              <span>Status</span>
              <span className="status-badge">
                <Truck size={12} /> {order?.status || "Preparing your order"}
              </span>
            </div>
          </div>
          {order?.address && (
            <p
              style={{
                fontSize: 12,
                color: "var(--muted)",
                marginTop: 18,
                paddingTop: 14,
                borderTop: "1px solid var(--line)",
                marginBottom: 0,
              }}
            >
              Delivering to: {order.address}, {order.city}
              {order.state ? `, ${order.state}` : ""} — {order.zip} ({order.method})
            </p>
          )}
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link className="primary-btn" href="/orders">
            View order history <ArrowRight size={16} />
          </Link>
          <Link className="secondary-btn" href="/shop">
            Continue shopping
          </Link>
        </div>
      </main>
      <Footer />
    </motion.div>
  );
}

function OrdersView({
  orders,
  user,
  onCancel,
  onReorder,
}: {
  orders: PersistedOrder[];
  user: AuthUser | null;
  onCancel: (num: string) => Promise<void>;
  onReorder: (order: PersistedOrder) => void;
}) {
  const [filter, setFilter] = useState("All");
  const [expanded, setExpanded] = useState<string | null>(
    orders[0]?.number || null
  );

  const visible = orders.filter(o => {
    if (filter === "All") return true;
    if (filter === "Delivered") return o.status === "Delivered";
    if (filter === "Cancelled") return o.status === "Cancelled";
    return o.status !== "Delivered" && o.status !== "Cancelled";
  });

  const stepIndexForStatus = (status: string) => {
    if (status === "Delivered") return 5;
    if (status === "Out for Delivery") return 4;
    if (status === "Shipped") return 3;
    if (status === "Processing" || status === "Preparing your order") return 2;
    if (status === "Cancelled") return 0;
    return 1;
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3 }}
    >
      <main className="shop-page container">
        <div className="page-intro">
          <p className="eyebrow vermilion">Your orders</p>
          <h1>
            Order <em>history.</em>
          </h1>
          <p>
            Check delivery progress, see what you ordered, reorder favourites, or
            cancel an order before it ships.
          </p>
        </div>

        {!user ? (
          <div className="empty-orders">
            <Package size={34} strokeWidth={1.4} />
            <p>Sign in to see all your past and current orders.</p>
            <Link className="primary-btn" href="/login">
              Sign in <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <>
            <div
              className="shop-toolbar"
              style={{ maxWidth: 920, margin: "0 auto 24px" }}
            >
              <div className="filter-pills">
                {["All", "Active", "Delivered", "Cancelled"].map(tab => (
                  <button
                    key={tab}
                    className={
                      filter === tab ? "filter-pill selected" : "filter-pill"
                    }
                    onClick={() => setFilter(tab)}
                  >
                    {filter === tab && (
                      <motion.span
                        layoutId="orders-filter-bg"
                        className="filter-pill-bg"
                      />
                    )}
                    {tab}
                  </button>
                ))}
              </div>
              <span className="result-count">{visible.length} orders</span>
            </div>

            {visible.length ? (
              <div className="orders-list">
                {visible.map(order => {
                  const isOpen = expanded === order.number;
                  const step = stepIndexForStatus(order.status);
                  const badgeCls =
                    order.status === "Delivered"
                      ? "status-badge delivered"
                      : order.status === "Shipped"
                        ? "status-badge shipped"
                        : order.status === "Cancelled"
                          ? "status-badge cancelled"
                          : "status-badge";

                  return (
                    <motion.div
                      layout
                      className="order-history-card"
                      key={order.number}
                    >
                      <button
                        className="order-history-head"
                        onClick={() =>
                          setExpanded(isOpen ? null : order.number)
                        }
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                            {order.items.slice(0, 2).map((item, idx) =>
                              item.image ? (
                                <img
                                  key={`${order.number}-thumb-${idx}`}
                                  src={item.image}
                                  alt={item.name}
                                  style={{
                                    width: 44,
                                    height: 50,
                                    objectFit: "cover",
                                    border: "1px solid var(--line)",
                                  }}
                                />
                              ) : null
                            )}
                          </div>
                          <div>
                            <span>{order.number}</span>
                            <strong>
                              {order.items.map(i => i.name).join(", ")}
                            </strong>
                          </div>
                        </div>
                        <div>
                          <span>Placed on</span>
                          <strong>
                            {new Date(order.created).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </strong>
                        </div>
                        <div>
                          <span>Status</span>
                          <span className={badgeCls}>{order.status}</span>
                        </div>
                        <div>
                          <span>Total</span>
                          <strong>{formatINR(order.total)}</strong>
                        </div>
                        <ChevronDown
                          size={18}
                          style={{
                            transform: isOpen ? "rotate(180deg)" : "none",
                            transition: "transform 0.25s ease",
                          }}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            className="order-history-body"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25 }}
                          >
                            {order.status !== "Cancelled" && (
                              <>
                                <div className="tracking-meta-row">
                                  <span>
                                    Tracking ID:{" "}
                                    <strong style={{ fontFamily: "'DM Mono', monospace" }}>
                                      {order.trackingNumber || `LMTRK${order.number.slice(-5)}`}
                                    </strong>
                                  </span>
                                  <span>
                                    Current status: <strong>{order.status}</strong>
                                  </span>
                                  <span>
                                    Est. delivery:{" "}
                                    <strong>
                                      {order.status === "Delivered"
                                        ? "Delivered"
                                        : new Date(
                                            order.created + 1000 * 60 * 60 * 24 * 4
                                          ).toLocaleDateString("en-IN", {
                                            day: "numeric",
                                            month: "short",
                                          })}
                                    </strong>
                                  </span>
                                </div>
                                <div className="order-stepper-5">
                                  {[
                                    "Order Placed",
                                    "Processing",
                                    "Shipped",
                                    "Out for Delivery",
                                    "Delivered",
                                  ].map((label, idx) => (
                                    <div
                                      key={label}
                                      className={`step-node ${
                                        idx < step ? "done" : ""
                                      } ${
                                        order.status === "Delivered"
                                          ? "delivered"
                                          : ""
                                      }`}
                                    >
                                      <div className="step-bar" />
                                      <span>{label}</span>
                                    </div>
                                  ))}
                                </div>
                              </>
                            )}

                            <div className="order-items-strip">
                              {order.items.map((item, idx) => (
                                <div
                                  className="order-item-mini"
                                  key={`${order.number}-${item.id}-${idx}`}
                                >
                                  {item.image && (
                                    <img src={item.image} alt={item.name} />
                                  )}
                                  <div>
                                    <strong>{item.name}</strong>
                                    <small>
                                      Qty {item.qty}
                                      {item.color ? ` · ${item.color}` : ""}
                                    </small>
                                  </div>
                                  <strong>
                                    {formatINR(item.price * item.qty)}
                                  </strong>
                                </div>
                              ))}
                            </div>

                            <div className="order-history-actions">
                              <span style={{ color: "var(--muted)" }}>
                                Ship to: {order.address}, {order.city} —{" "}
                                {order.zip} · Paid via {order.method}
                              </span>
                              <div style={{ display: "flex", gap: 10 }}>
                                <button
                                  className="secondary-btn"
                                  style={{ padding: "8px 14px", fontSize: 11 }}
                                  onClick={() => onReorder(order)}
                                >
                                  <RotateCcw size={13} /> Reorder
                                </button>
                                {order.status !== "Delivered" &&
                                  order.status !== "Cancelled" && (
                                    <button
                                      className="danger-btn"
                                      onClick={() => onCancel(order.number)}
                                    >
                                      Cancel order
                                    </button>
                                  )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="empty-orders">
                <p>No orders match this filter.</p>
                <Link className="primary-btn" href="/shop">
                  Start shopping <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </motion.div>
  );
}

function StaticInfoView({ type }: { type: "about" | "contact" }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3 }}
    >
      <main className="simple-page container">
        {type === "about" ? (
          <>
            <p className="eyebrow vermilion">Our story</p>
            <h1>
              Home pieces made to be <em>loved.</em>
            </h1>
            <p className="simple-lede">
              Luma Market brings together independent Indian craft studios under
              one calm digital roof — celebrating honest materials, small-batch
              making, and pieces that age gracefully in your home.
            </p>
            <div
              className="account-stats"
              style={{ maxWidth: 820, marginTop: 40 }}
            >
              <div className="stat-card">
                <span>Partner studios</span>
                <strong>14</strong>
              </div>
              <div className="stat-card">
                <span>Cities shipped</span>
                <strong>190+</strong>
              </div>
              <div className="stat-card">
                <span>Plastic-free</span>
                <strong>100%</strong>
              </div>
            </div>
            <Link
              href="/shop"
              className="primary-btn"
              style={{ marginTop: 28 }}
            >
              Explore the collection <ArrowRight size={16} />
            </Link>
          </>
        ) : (
          <div className="auth-layout">
            <div>
              <p className="eyebrow vermilion">Contact studio</p>
              <h1>
                Let&apos;s talk about the <em>good stuff.</em>
              </h1>
              <p className="simple-lede">
                Our Bengaluru studio team replies Monday to Friday, 10am–6pm
                IST. Write to us about orders, trade inquiries, or custom
                gifting.
              </p>
              <p style={{ fontSize: 13 }}>
                <strong>hello@lumamarket.in</strong>
                <br />
                Indiranagar, Bengaluru 560038
              </p>
            </div>
            <div className="auth-card">
              <form
                className="simple-form"
                onSubmit={e => {
                  e.preventDefault();
                  toast.success("Message received! We'll reply shortly.");
                  e.currentTarget.reset();
                }}
              >
                <label>
                  Name
                  <input required placeholder="Your name" />
                </label>
                <label>
                  Email
                  <input required type="email" placeholder="you@example.com" />
                </label>
                <label>
                  Message
                  <textarea
                    required
                    rows={4}
                    placeholder="How can we help?"
                  />
                </label>
                <button className="primary-btn full" type="submit">
                  Send message <ArrowRight size={16} />
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </motion.div>
  );
}

export default function Home() {
  const [location, setLocation] = useLocation();
  const [wished, setWished] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("luma-wishlist") || "[3]");
    } catch {
      return [3];
    }
  });
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("luma-cart") || "[]");
    } catch {
      return [];
    }
  });
  const [orders, setOrders] = useState<PersistedOrder[]>([]);
  const [lastOrder, setLastOrder] = useState<PersistedOrder | null>(null);
  const [lastTxn, setLastTxn] = useState<PersistedTransaction | null>(null);
  const [paymentSession, setPaymentSession] = useState<InitiatedPayment | null>(null);
  const [inventoryOverrides, setInventoryOverrides] = useState<Record<string, InventoryOverride>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());

  const refreshInventory = async () => {
    const inv = await fetchInventoryOverrides();
    setInventoryOverrides(inv);
  };

  useEffect(() => {
    void refreshInventory();
  }, [location]);

  const liveProducts = useMemo<Product[]>(() => {
    return products.map(p => {
      const ov = inventoryOverrides[String(p.id)];
      if (!ov) return p;
      const stock = typeof ov.stock === "number" ? ov.stock : p.stock;
      return {
        ...p,
        price: typeof ov.price === "number" ? ov.price : p.price,
        oldPrice: typeof ov.oldPrice === "number" ? ov.oldPrice : p.oldPrice,
        stock,
        inStock: typeof ov.inStock === "boolean" ? ov.inStock : stock > 0,
      };
    });
  }, [inventoryOverrides]);

  useEffect(() => {
    localStorage.setItem("luma-cart", JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem("luma-wishlist", JSON.stringify(wished));
  }, [wished]);

  // Restore persisted auth session & orders on page reload
  useEffect(() => {
    if (!getStoredToken()) return;
    fetchMe()
      .then(async ({ user: nextUser, wishlist }) => {
        setUser(nextUser);
        if (wishlist.length) setWished(wishlist);
        const list = await fetchOrders();
        setOrders(list);
      })
      .catch(() => {
        localStorage.removeItem("luma-token");
        localStorage.removeItem("luma-user");
        setUser(null);
        setOrders([]);
      });
  }, []);

  const onGoogleAuth = async (credential: string) => {
    const result = await mockGoogleAuth(credential);
    setUser(result.user);
    if (result.wishlist.length) {
      setWished(result.wishlist);
    } else if (wished.length) {
      void syncWishlist(wished);
    }
    const list = await fetchOrders();
    setOrders(list);
    const params = new URLSearchParams(window.location.search);
    const nextPath = params.get("next");
    setLocation(nextPath && nextPath.startsWith("/") ? nextPath : "/");
  };

  const onAuth = async (
    kind: "login" | "register",
    data: { name?: string; email: string; password: string }
  ) => {
    const result = await mockAuth(kind, data);
    setUser(result.user);
    if (result.wishlist.length) {
      setWished(result.wishlist);
    } else if (wished.length) {
      void syncWishlist(wished);
    }
    const list = await fetchOrders();
    setOrders(list);
    const params = new URLSearchParams(window.location.search);
    const nextPath = params.get("next");
    setLocation(nextPath && nextPath.startsWith("/") ? nextPath : "/");
  };

  const onLogout = async () => {
    await mockLogout();
    setUser(null);
    setOrders([]);
    toast.success("You're signed out.");
    setLocation("/");
  };

  const onProfileUpdate = async (updates: {
    name?: string;
    phone?: string;
    city?: string;
  }) => {
    const next = await updateProfile(updates);
    setUser(next);
  };

  const onConnectGPay = async (input: {
    upiId: string;
    displayName?: string;
  }) => {
    const next = await connectGPay(input);
    setUser(next);
  };

  const onDisconnectGPay = async () => {
    const next = await disconnectGPay();
    setUser(next);
  };

  const add = (p: Product, qty = 1, size?: string, color?: string) => {
    if (p.inStock === false || p.stock <= 0) {
      toast.error(`${p.name} is currently out of stock.`);
      return;
    }
    const v = getProductVariants(p);
    const chosenSize = size || v.sizes[0];
    const chosenColor = color || v.colors[0].name;
    const cartKey = `${p.id}::${chosenSize}::${chosenColor}`;
    setItems(prev => {
      const found = prev.find(i => (i.cartKey || `${i.id}`) === cartKey);
      const nextQty = (found?.qty || 0) + qty;
      if (nextQty > p.stock) {
        toast.error(`${p.name} is limited to ${p.stock} in stock.`);
        return prev;
      }
      return found
        ? prev.map(i =>
            (i.cartKey || `${i.id}`) === cartKey ? { ...i, qty: nextQty } : i
          )
        : [
            ...prev,
            {
              ...p,
              qty,
              selectedSize: chosenSize,
              selectedColor: chosenColor,
              cartKey,
            },
          ];
    });
    trackProductEvent({
      productId: p.id,
      productName: p.name,
      category: p.category,
      image: p.image,
      event: "cart",
    });
    toast.success(`${p.name} (${chosenSize}, ${chosenColor}) added to your bag`, {
      action: { label: "View bag", onClick: () => setCartOpen(true) },
    });
  };

  const buyNow = (p: Product, qty: number, size: string, color: string) => {
    add(p, qty, size, color);
    setLocation("/checkout");
  };

  const toggleWish = (id: number) => {
    setWished(prev => {
      const adding = !prev.includes(id);
      if (adding) {
        const prod = products.find(p => p.id === id);
        if (prod) {
          trackProductEvent({
            productId: prod.id,
            productName: prod.name,
            category: prod.category,
            image: prod.image,
            event: "wishlist",
          });
        }
      }
      const next = adding ? [...prev, id] : prev.filter(x => x !== id);
      void syncWishlist(next);
      return next;
    });
  };

  const update = (cartKey: string, delta: number) => {
    setItems(prev =>
      prev
        .map(i =>
          (i.cartKey || `${i.id}`) === cartKey
            ? { ...i, qty: Math.min(i.stock, i.qty + delta) }
            : i
        )
        .filter(i => i.qty > 0)
    );
  };

  const placeOrder = async (data: Omit<PersistedOrder, "number" | "status" | "created">) => {
    if (!user || !getStoredToken()) {
      toast.error("Please sign in before placing your order.");
      setLocation("/login?next=/checkout");
      return;
    }
    try {
      const session = await initiatePayment({
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address,
        city: data.city,
        state: data.state,
        zip: data.zip,
        method: data.method,
        upiId: data.upiId,
        paypalEmail: data.paypalEmail,
        cardLast4: data.cardLast4,
        items: data.items,
      });
      setPaymentSession(session);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not initiate payment."
      );
    }
  };

  const handleConfirmPayment = async (payload: { otpCode?: string; upiRef?: string }) => {
    if (!paymentSession) return;
    const { order, transaction } = await confirmPayment({
      transactionId: paymentSession.transactionId,
      gatewayRef: paymentSession.gatewayRef,
      otpCode: payload.otpCode,
      upiRef: payload.upiRef,
    });
    setOrders(v => [order, ...v]);
    setLastOrder(order);
    setLastTxn(transaction);
    setItems([]);
    void refreshInventory();
    setTimeout(() => {
      setPaymentSession(null);
      setLocation("/order-confirmation");
      toast.success(`Payment ${transaction.status === "PAID" ? "successful" : "confirmed"}! Order ${order.number} saved.`);
    }, 650);
  };

  const onCancelOrder = async (orderNumber: string) => {
    try {
      const updated = await cancelPersistedOrder(orderNumber);
      setOrders(prev =>
        prev.map(o => (o.number === orderNumber ? updated : o))
      );
      toast.success(`Order ${orderNumber} cancelled.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to cancel.");
    }
  };

  const onReorder = (order: PersistedOrder) => {
    let addedCount = 0;
    for (const item of order.items) {
      const found = products.find(p => p.id === item.id);
      if (found) {
        add(found, Math.min(item.qty, found.stock));
        addedCount += 1;
      }
    }
    if (addedCount > 0) setCartOpen(true);
  };

  const path = location.split("?")[0];
  let body: React.ReactNode;

  if (path.startsWith("/shop")) {
    body = <ShopView catalog={liveProducts} wished={wished} toggleWish={toggleWish} add={add} />;
  } else if (path === "/categories") {
    body = <CategoriesView />;
  } else if (path.startsWith("/product/")) {
    body = (
      <ProductView
        catalog={liveProducts}
        id={path.split("/")[2]}
        add={add}
        buyNow={buyNow}
        wished={wished}
        toggleWish={toggleWish}
      />
    );
  } else if (path === "/wishlist") {
    body = <WishlistView catalog={liveProducts} wished={wished} toggleWish={toggleWish} add={add} />;
  } else if (path === "/cart") {
    body = (
      <CartPageView
        items={items}
        update={update}
        checkout={() => setLocation("/checkout")}
      />
    );
  } else if (path === "/checkout") {
    body = (
      <CheckoutView
        items={items}
        user={user}
        placeOrder={placeOrder}
        onConnectGPay={onConnectGPay}
      />
    );
  } else if (path === "/order-confirmation") {
    body = (
      <>
        <OfficialReceiptView order={lastOrder || orders[0]} transaction={lastTxn} />
        <Footer />
      </>
    );
  } else if (path === "/admin") {
    body = (
      <>
        <AdminSalesView />
        <Footer />
      </>
    );
  } else if (path === "/orders") {
    body = (
      <OrdersView
        orders={orders}
        user={user}
        onCancel={onCancelOrder}
        onReorder={onReorder}
      />
    );
  } else if (path === "/login" || path === "/account") {
    body = (
      <AuthAndAccountView
        mode={path === "/login" ? "login" : "account"}
        user={user}
        orders={orders}
        wishCount={wished.length}
        onAuth={onAuth}
        onGoogleAuth={onGoogleAuth}
        onLogout={onLogout}
        onProfileUpdate={onProfileUpdate}
      />
    );
  } else if (path === "/about" || path === "/contact") {
    body = <StaticInfoView type={path === "/about" ? "about" : "contact"} />;
  } else {
    body = <HomeView catalog={liveProducts} wished={wished} toggleWish={toggleWish} add={add} />;
  }

  const isFullScreenSignIn = !user && path === "/login";

  return (
    <div>
      {!isFullScreenSignIn && <ScrollProgressBar />}
      {!isFullScreenSignIn && (
        <Header
          count={items.reduce((s, i) => s + i.qty, 0)}
          wishCount={wished.length}
          user={user}
          onCart={() => setCartOpen(true)}
        />
      )}
      <AnimatePresence mode="wait">
        <div key={path}>{body}</div>
      </AnimatePresence>
      <CartDrawer
        open={cartOpen}
        items={items}
        close={() => setCartOpen(false)}
        update={update}
        checkout={() => {
          if (!items.length) return toast.error("Your bag is empty.");
          setCartOpen(false);
          setLocation("/checkout");
        }}
      />
      <PaymentGatewayModal
        session={paymentSession}
        onClose={() => setPaymentSession(null)}
        onConfirm={handleConfirmPayment}
      />
    </div>
  );
}
