export const FREE_SHIPPING_THRESHOLD = 4999;
export const DISCOUNT_THRESHOLD = 14999;
export const DISCOUNT_RATE = 0.1;
export const DELIVERY_FEE = 299;

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export const images = {
  hero: "https://files.manuscdn.com/search-media/310519664052097394/Mmy0eCYTyCn4YIKWqotrRD/BtjN8fBzFqqKiHwjZoKebT.jpg",
  vases:
    "https://files.manuscdn.com/search-media/310519664052097394/Mmy0eCYTyCn4YIKWqotrRD/53qt5EoKAx3RqBjUc3THoA.jpeg",
  still:
    "https://files.manuscdn.com/search-media/310519664052097394/Mmy0eCYTyCn4YIKWqotrRD/HYDdGt2GT9Q8R89e76UVjM.jpg",
  lamp: "https://files.manuscdn.com/search-media/310519664052097394/Mmy0eCYTyCn4YIKWqotrRD/FrjUkLMJCXbd2HvMmFRdcA.jpg",
  lifestyle:
    "https://files.manuscdn.com/search-media/310519664052097394/Mmy0eCYTyCn4YIKWqotrRD/bPwKbtzYbTq5WZrCuhESrL.webp",
};

export type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  image: string;
  color: string;
  tag?: string;
  rating: number;
  reviews: number;
  stock: number;
  inStock?: boolean;
  materials: string;
  dimensions: string;
  origin: string;
  description: string;
  sku: string;
};

export type ColorOption = { name: string; hex: string };

export type CartItem = Product & {
  qty: number;
  selectedSize: string;
  selectedColor: string;
  cartKey: string;
};

export function getProductVariants(product: Product): {
  sizes: string[];
  colors: ColorOption[];
} {
  const name = product.name.toLowerCase();
  if (product.category === "Lighting") {
    return {
      sizes: ["Small (32 cm)", "Standard (42 cm)", "Tall (52 cm)"],
      colors: [
        { name: product.color, hex: "#d4bfa3" },
        { name: "Warm Brass", hex: "#b5914f" },
        { name: "Matte Charcoal", hex: "#2f2e2b" },
      ],
    };
  }
  if (product.category === "Textiles") {
    if (name.includes("cushion")) {
      return {
        sizes: ["40 × 40 cm", "50 × 50 cm", "60 × 60 cm"],
        colors: [
          { name: product.color, hex: "#ded5c5" },
          { name: "Terracotta", hex: "#c66a50" },
          { name: "Sage Green", hex: "#8e9b85" },
        ],
      };
    }
    if (name.includes("towel") || name.includes("robe")) {
      return {
        sizes: ["Hand Set", "Bath Set", "Full Spa Set"],
        colors: [
          { name: product.color, hex: "#efe9df" },
          { name: "Clay", hex: "#b98d77" },
          { name: "Olive Mist", hex: "#8c927d" },
        ],
      };
    }
    return {
      sizes: ["Single", "Queen", "King"],
      colors: [
        { name: product.color, hex: "#e4d9c8" },
        { name: "Charcoal", hex: "#3d3c38" },
        { name: "Rust", hex: "#b85d43" },
      ],
    };
  }
  if (product.category === "Kitchen") {
    if (name.includes("dinner") || name.includes("plate")) {
      return {
        sizes: ["Set of 4", "Set of 6", "Set of 12"],
        colors: [
          { name: product.color, hex: "#ece9e1" },
          { name: "Oat", hex: "#d5cbb8" },
          { name: "Slate", hex: "#5a6065" },
        ],
      };
    }
    if (name.includes("mug")) {
      return {
        sizes: ["Pair (2)", "Set of 4", "Set of 6"],
        colors: [
          { name: product.color, hex: "#b58b6f" },
          { name: "Cream", hex: "#eee8dc" },
          { name: "Moss", hex: "#7d8871" },
        ],
      };
    }
    return {
      sizes: ["Standard", "Medium", "Large"],
      colors: [
        { name: product.color, hex: "#cab8a2" },
        { name: "Walnut", hex: "#6f4e37" },
        { name: "Chalk", hex: "#eae7e0" },
      ],
    };
  }
  if (product.category === "Wellness") {
    return {
      sizes: ["150 ml / g", "250 ml / g", "Gift Duo"],
      colors: [
        { name: product.color, hex: "#c38e56" },
        { name: "Smoked Glass", hex: "#4a4641" },
        { name: "Clear", hex: "#e4e6e5" },
      ],
    };
  }
  return {
    sizes: ["Small", "Medium", "Large"],
    colors: [
      { name: product.color, hex: "#d8cfc2" },
      { name: "Terracotta", hex: "#c67152" },
      { name: "Charcoal", hex: "#383632" },
    ],
  };
}

export const categories = [
  "All",
  "Home",
  "Lighting",
  "Kitchen",
  "Wellness",
  "Textiles",
];

export const categoryCards = [
  {
    index: "01",
    name: "Home",
    title: "Warm touches,",
    em: "everyday calm.",
    count: "5 items",
    image: images.vases,
    large: true,
    warm: false,
  },
  {
    index: "02",
    name: "Kitchen",
    title: "Made to share",
    em: "every meal.",
    count: "5 items",
    image: images.still,
    large: false,
    warm: false,
  },
  {
    index: "03",
    name: "Lighting",
    title: "Soft glow",
    em: "for cozy nights.",
    count: "3 items",
    image: images.lamp,
    large: false,
    warm: true,
  },
];

export const products: Product[] = [
  {
    id: 1,
    name: "Solace Table Lamp",
    category: "Lighting",
    price: 12499,
    oldPrice: 15499,
    image: images.lamp,
    color: "Sandstone",
    tag: "20% off",
    rating: 4.9,
    reviews: 84,
    stock: 4,
    materials: "Hand-shaped clay base & natural linen shade",
    dimensions: "28 cm × 42 cm",
    origin: "Jaipur, Rajasthan",
    description:
      "A cozy bedside or living room lamp with a warm sandstone base and a soft linen shade that creates a relaxing evening glow.",
    sku: "LM-LGT-001",
  },
  {
    id: 2,
    name: "Pilar Stoneware Dinner Set",
    category: "Kitchen",
    price: 6999,
    image: images.still,
    color: "Chalk",
    tag: "Bestseller",
    rating: 4.8,
    reviews: 112,
    stock: 8,
    materials: "Hand-thrown speckled stoneware (4 pieces)",
    dimensions: "Plate 26 cm · Bowl 15 cm",
    origin: "Pondicherry",
    description:
      "Everyday plates and bowls with a smooth matte finish and gentle speckles. Safe for both your microwave and dishwasher.",
    sku: "LM-KTC-002",
  },
  {
    id: 3,
    name: "Noma Ribbed Ceramic Vase",
    category: "Home",
    price: 4999,
    image: images.vases,
    color: "Oat",
    tag: "New",
    rating: 4.7,
    reviews: 56,
    stock: 6,
    materials: "Matte ceramic with waterproof glaze inside",
    dimensions: "14 cm × 29 cm",
    origin: "Khurja, UP",
    description:
      "A simple textured vase that looks lovely on a dining table or shelf — whether filled with fresh flowers or styled on its own.",
    sku: "LM-HME-003",
  },
  {
    id: 4,
    name: "Moro Insulated Travel Mug",
    category: "Wellness",
    price: 3999,
    image: images.lifestyle,
    color: "Olive",
    rating: 4.8,
    reviews: 93,
    stock: 12,
    materials: "Double-wall stainless steel, soft matte coat",
    dimensions: "350 ml · Car cup-holder friendly",
    origin: "Bengaluru",
    description:
      "Keeps your morning coffee hot for 8 hours or iced drinks cold for 14 hours. Easy to carry with a leak-proof flip lid.",
    sku: "LM-WLN-004",
  },
  {
    id: 5,
    name: "Sabi Handloom Linen Throw",
    category: "Textiles",
    price: 9499,
    oldPrice: 11299,
    image: images.hero,
    color: "Natural",
    tag: "Limited",
    rating: 4.9,
    reviews: 47,
    stock: 3,
    materials: "100% pure washed flax linen",
    dimensions: "140 cm × 200 cm",
    origin: "Bhagalpur, Bihar",
    description:
      "Soft, airy throw blanket that feels gentle on your skin all year round. Drape it over a sofa or layer it on your bed.",
    sku: "LM-TXT-005",
  },
  {
    id: 6,
    name: "Kiso Scented Candle & Oil Set",
    category: "Wellness",
    price: 3199,
    image: "/products/candle-trio.jpg",
    color: "Amber",
    tag: "Gift ready",
    rating: 4.9,
    reviews: 128,
    stock: 10,
    materials: "Natural soy wax · lavender botanical oil",
    dimensions: "30 ml dropper + soy jar · 35 hr burn",
    origin: "Auroville",
    description:
      "A soothing lavender aromatherapy set in reusable amber glass — perfect for unwinding after a busy day.",
    sku: "LM-WLN-006",
  },
  {
    id: 7,
    name: "Aroa Ceramic Teapot & Carafe",
    category: "Kitchen",
    price: 3499,
    image: "/products/clay-carafe.jpg",
    color: "Ivory",
    tag: "New",
    rating: 4.6,
    reviews: 39,
    stock: 7,
    materials: "Glossy glazed porcelain & ceramic",
    dimensions: "950 ml",
    origin: "Pondicherry",
    description:
      "A graceful teapot and water carafe shaped for a clean, steady pour at morning tea or family dinners.",
    sku: "LM-KTC-007",
  },
  {
    id: 8,
    name: "Vela Brass Desk Lamp",
    category: "Lighting",
    price: 8999,
    image: "/products/brass-desk-lamp.jpg",
    color: "Warm Brass",
    rating: 4.7,
    reviews: 41,
    stock: 5,
    materials: "Brushed brass stand & matte metal shade",
    dimensions: "22 cm × 36 cm",
    origin: "Jaipur, Rajasthan",
    description:
      "A compact study or reading lamp with a warm brass glow that adds quiet charm to any desk or nightstand.",
    sku: "LM-LGT-008",
  },
  {
    id: 9,
    name: "Kora Textured Cushion",
    category: "Textiles",
    price: 2499,
    oldPrice: 2999,
    image: "/products/woven-cushion.jpg",
    color: "Oatmeal",
    tag: "Save 16%",
    rating: 4.8,
    reviews: 64,
    stock: 15,
    materials: "Woven cotton-linen cover with soft filler",
    dimensions: "50 cm × 50 cm",
    origin: "Kutch, Gujarat",
    description:
      "A plush, hand-woven cushion with a hidden zipper that instantly makes sofas, beds, and reading chairs feel extra cozy.",
    sku: "LM-TXT-009",
  },
  {
    id: 10,
    name: "Tala Aromatherapy Mist Set",
    category: "Wellness",
    price: 1899,
    image: "/products/incense-holder.jpg",
    color: "Charcoal",
    tag: "Bestseller",
    rating: 4.9,
    reviews: 105,
    stock: 18,
    materials: "Ceramic mist diffuser & essential oils",
    dimensions: "18 cm × 12 cm",
    origin: "Bengaluru",
    description:
      "Fills your bedroom or living space with a calm, gentle mist that softens the air and helps you relax.",
    sku: "LM-WLN-010",
  },
  {
    id: 11,
    name: "Rasa Matcha Bowl & Whisk",
    category: "Kitchen",
    price: 2899,
    image: "/products/matcha-bowl.jpg",
    color: "Moss",
    rating: 4.7,
    reviews: 29,
    stock: 9,
    materials: "Hand-glazed stoneware & bamboo whisk",
    dimensions: "12 cm × 7.5 cm",
    origin: "Khurja, UP",
    description:
      "A wide, comfortable matcha and tea bowl paired with a traditional bamboo whisk for smooth morning brews.",
    sku: "LM-KTC-011",
  },
  {
    id: 12,
    name: "Dune Round Wooden Tray",
    category: "Home",
    price: 4299,
    image: "/products/wooden-tray.jpg",
    color: "Natural Wood",
    rating: 4.8,
    reviews: 52,
    stock: 6,
    materials: "Solid turned mango wood",
    dimensions: "38 cm diameter",
    origin: "Saharanpur, UP",
    description:
      "Great for serving fruit and chai to guests or keeping candles, keys, and remotes tidy in one warm spot.",
    sku: "LM-HME-012",
  },
  {
    id: 13,
    name: "Mila Earthy Pottery Mugs",
    category: "Kitchen",
    price: 1999,
    oldPrice: 2399,
    image: "/products/earthy-mug.jpg",
    color: "Clay Brown",
    tag: "Value pair",
    rating: 4.9,
    reviews: 76,
    stock: 14,
    materials: "Lead-free speckled stoneware (2 × 280 ml)",
    dimensions: "8.5 cm × 9 cm each",
    origin: "Pondicherry",
    description:
      "Two comfy, easy-to-hold mugs crafted for slow filter coffee, ginger chai, or hot cocoa on rainy mornings.",
    sku: "LM-KTC-013",
  },
  {
    id: 14,
    name: "Kavi Rolled Cotton Towels",
    category: "Textiles",
    price: 3299,
    image: "/products/cotton-towels.jpg",
    color: "Warm Cream",
    tag: "New",
    rating: 4.8,
    reviews: 44,
    stock: 11,
    materials: "100% combed organic cotton (set of 3)",
    dimensions: "70 cm × 140 cm each",
    origin: "Karur, Tamil Nadu",
    description:
      "Soft, quick-drying bath towels that get fluffier after every wash. Lightweight enough for daily use or travel.",
    sku: "LM-TXT-014",
  },
  {
    id: 15,
    name: "Eka Spa Towel & Robe Set",
    category: "Textiles",
    price: 5499,
    image: "/products/wall-sconce.jpg",
    color: "Cloud White",
    tag: "New",
    rating: 4.8,
    reviews: 27,
    stock: 5,
    materials: "Plush waffle-weave organic cotton",
    dimensions: "Free size robe + 2 bath towels",
    origin: "Karur, Tamil Nadu",
    description:
      "Bring hotel-style calm home with a breathable cotton bathrobe paired with neatly folded spa towels.",
    sku: "LM-TXT-015",
  },
  {
    id: 16,
    name: "Sora Reed Oil Diffuser",
    category: "Wellness",
    price: 2799,
    image: "/products/oil-diffuser.jpg",
    color: "Stone",
    rating: 4.7,
    reviews: 61,
    stock: 9,
    materials: "Glass bottle · natural rattan reeds",
    dimensions: "150 ml · lasts up to 10 weeks",
    origin: "Bengaluru",
    description:
      "Flame-free fragrance for bedrooms and entryways with clean botanical notes of eucalyptus and cedar.",
    sku: "LM-WLN-016",
  },
  {
    id: 17,
    name: "Vana Mango Wood Serving Bowl",
    category: "Kitchen",
    price: 3699,
    image: "/products/wood-bowl.jpg",
    color: "Honey Wood",
    tag: "Bestseller",
    rating: 4.9,
    reviews: 82,
    stock: 7,
    materials: "Food-safe oiled solid mango wood",
    dimensions: "28 cm diameter × 10 cm",
    origin: "Saharanpur, UP",
    description:
      "A handsome centerpiece bowl for fresh fruit, tossed salads, or warm flatbreads when friends come over.",
    sku: "LM-KTC-017",
  },
  {
    id: 18,
    name: "Nila Dining & Plate Set",
    category: "Kitchen",
    price: 4599,
    image: "/products/linen-runner.jpg",
    color: "Natural Flax",
    rating: 4.6,
    reviews: 33,
    stock: 10,
    materials: "Ceramic plates with hand-finished wood tray",
    dimensions: "6-piece dining accent set",
    origin: "Bhagalpur, Bihar",
    description:
      "An effortless minimalist table setup for hosting weekend brunches and cozy family dinners.",
    sku: "LM-KTC-018",
  },
  {
    id: 19,
    name: "Zuri Terracotta Planter Trio",
    category: "Home",
    price: 2199,
    oldPrice: 2599,
    image: "/products/planter-pot.jpg",
    color: "Terracotta",
    tag: "Save 15%",
    rating: 4.8,
    reviews: 69,
    stock: 16,
    materials: "Breathable natural clay pots (set of 3)",
    dimensions: "12 cm / 15 cm / 18 cm",
    origin: "Khurja, UP",
    description:
      "Gives your favourite indoor plants a breathable, happy home with natural warmth and built-in drainage.",
    sku: "LM-HME-019",
  },
  {
    id: 20,
    name: "Asha Handcrafted Ceramic Cups",
    category: "Home",
    price: 2299,
    image: "/products/ceramic-set.jpg",
    color: "Speckled Cream",
    tag: "Handmade",
    rating: 4.9,
    reviews: 91,
    stock: 20,
    materials: "Hand-thrown pottery bowls & cups",
    dimensions: "Set of 4 assorted pieces",
    origin: "Auroville",
    description:
      "One-of-a-kind matte pottery cups and bowls shaped on the wheel for slow tea, dips, or tabletop styling.",
    sku: "LM-HME-020",
  },
];

export const heroSlides = [
  {
    id: "01",
    eyebrow: "Made for everyday comfort",
    titleLine1: "Make room",
    titleLine2Prefix: "for ",
    titleEm: "better",
    titleLine2Suffix: " things.",
    sub: "Thoughtful homeware made in small batches across India — designed to look good, feel cozy, and last for years.",
    badge: "New arrivals",
    noteTitle: "Pieces that\nfeel like home.",
    season: "Winter / 26",
    seasonSub: "20 curated home essentials",
    image: images.hero,
    ctaHref: "/shop",
    ctaLabel: "Shop all 20 items",
  },
  {
    id: "02",
    eyebrow: "Hand-shaped tableware",
    titleLine1: "Simple meals,",
    titleLine2Prefix: "served ",
    titleEm: "with",
    titleLine2Suffix: " care.",
    sub: "Plates, mugs, bowls, and wooden serving ware crafted by skilled potters and woodworkers in India.",
    badge: "Bestsellers",
    noteTitle: "Warm mornings\nstart here.",
    season: "Kitchen Edit",
    seasonSub: "Everyday tableware favorites",
    image: images.vases,
    ctaHref: "/shop?category=Kitchen",
    ctaLabel: "Shop kitchen",
  },
  {
    id: "03",
    eyebrow: "Cozy evening glow",
    titleLine1: "Soft light,",
    titleLine2Prefix: "calm ",
    titleEm: "evenings",
    titleLine2Suffix: ".",
    sub: "Sandstone table lamps, brass sconces, and soothing soy candles that turn any room into a calm retreat.",
    badge: "20% off",
    noteTitle: "Light made\nfor slow nights.",
    season: "Evening Edit",
    seasonSub: "Warm lighting & scents",
    image: images.lamp,
    ctaHref: "/shop?category=Lighting",
    ctaLabel: "Shop lighting",
  },
];

export const testimonials = [
  {
    quote:
      "Every piece from Luma feels thoughtfully made and genuinely sturdy. Our dining table and living room look so much warmer now.",
    author: "Anika R.",
    meta: "Bengaluru · Verified buyer",
  },
  {
    quote:
      "The Solace lamp arrived safely in plastic-free packaging in just three days. It gives off the nicest warm light every evening.",
    author: "Kabir M.",
    meta: "Mumbai · Verified buyer",
  },
  {
    quote:
      "Love how easy it is to shop and track orders here. The stoneware dinner set and linen throw are now my absolute favourites.",
    author: "Meera N.",
    meta: "Chennai · Verified buyer",
  },
];
