export interface Product {
  id: string;
  name: string;
  brand: string;
  model: string;
  storageOptions: string[];
  colorOptions: string[];
  basePriceINR: number;
  imageEmoji: string;
  imageBg: string;
  specs: {
    ram: string;
    display: string;
    camera: string;
    battery: string;
  };
  badge: string | null;
  category: "flagship" | "premium" | "budget";
}

export const PRODUCTS: Product[] = [
  {
    id: "iphone-15-pro-max",
    name: "iPhone 15 Pro Max",
    brand: "Apple",
    model: "iPhone 15 Pro Max",
    storageOptions: ["256GB", "512GB", "1TB"],
    colorOptions: ["Natural Titanium", "Blue Titanium", "Black Titanium"],
    basePriceINR: 134900,
    imageEmoji: "📱",
    imageBg: "from-slate-800 to-slate-900",
    specs: {
      ram: "8GB",
      display: '6.7" Super Retina XDR',
      camera: "48MP Triple",
      battery: "4422 mAh",
    },
    badge: "Bestseller",
    category: "flagship",
  },
  {
    id: "iphone-15",
    name: "iPhone 15",
    brand: "Apple",
    model: "iPhone 15",
    storageOptions: ["128GB", "256GB", "512GB"],
    colorOptions: ["Black", "Blue", "Green", "Yellow", "Pink"],
    basePriceINR: 79900,
    imageEmoji: "📱",
    imageBg: "from-blue-900 to-blue-950",
    specs: {
      ram: "6GB",
      display: '6.1" Super Retina XDR',
      camera: "48MP Dual",
      battery: "3349 mAh",
    },
    badge: null,
    category: "premium",
  },
  {
    id: "samsung-s24-ultra",
    name: "Samsung Galaxy S24 Ultra",
    brand: "Samsung",
    model: "Galaxy S24 Ultra",
    storageOptions: ["256GB", "512GB", "1TB"],
    colorOptions: ["Titanium Black", "Titanium Gray", "Titanium Violet"],
    basePriceINR: 129999,
    imageEmoji: "📱",
    imageBg: "from-purple-900 to-purple-950",
    specs: {
      ram: "12GB",
      display: '6.8" QHD+ AMOLED 2X',
      camera: "200MP Quad",
      battery: "5000 mAh",
    },
    badge: "S Pen Included",
    category: "flagship",
  },
  {
    id: "samsung-s24-plus",
    name: "Samsung Galaxy S24+",
    brand: "Samsung",
    model: "Galaxy S24+",
    storageOptions: ["256GB", "512GB"],
    colorOptions: ["Cobalt Violet", "Onyx Black", "Marble Gray"],
    basePriceINR: 99999,
    imageEmoji: "📱",
    imageBg: "from-indigo-900 to-indigo-950",
    specs: {
      ram: "12GB",
      display: '6.7" QHD+ AMOLED 2X',
      camera: "50MP Triple",
      battery: "4900 mAh",
    },
    badge: null,
    category: "flagship",
  },
  {
    id: "oneplus-12",
    name: "OnePlus 12",
    brand: "OnePlus",
    model: "OnePlus 12",
    storageOptions: ["256GB", "512GB"],
    colorOptions: ["Flowy Emerald", "Silky Black"],
    basePriceINR: 64999,
    imageEmoji: "📱",
    imageBg: "from-red-900 to-red-950",
    specs: {
      ram: "16GB",
      display: '6.82" LTPO AMOLED 120Hz',
      camera: "50MP Triple Hasselblad",
      battery: "5400 mAh",
    },
    badge: "Best Value",
    category: "premium",
  },
  {
    id: "xiaomi-14-ultra",
    name: "Xiaomi 14 Ultra",
    brand: "Xiaomi",
    model: "Xiaomi 14 Ultra",
    storageOptions: ["512GB", "1TB"],
    colorOptions: ["Black", "White"],
    basePriceINR: 99999,
    imageEmoji: "📱",
    imageBg: "from-orange-900 to-orange-950",
    specs: {
      ram: "16GB",
      display: '6.73" LTPO AMOLED 120Hz',
      camera: "50MP Quad Leica",
      battery: "5300 mAh",
    },
    badge: "Leica Camera",
    category: "flagship",
  },
];

export function calculateEMI(
  basePriceINR: number,
  tenureMonths: number,
): {
  monthlyEMI: number;
  totalCost: number;
  damageProtection: number;
  processingFee: number;
  isNoCostEMI: boolean;
  savings: number;
} {
  const monthlyEMI = Math.ceil(basePriceINR / tenureMonths);
  const totalCost = basePriceINR;
  const damageProtection = basePriceINR > 100000 ? 299 : 199;
  const processingFee = 0;
  const savings = basePriceINR > 50000 ? Math.round(basePriceINR * 0.05) : 0;
  return {
    monthlyEMI,
    totalCost,
    damageProtection,
    processingFee,
    isNoCostEMI: true,
    savings,
  };
}

export const TENURE_OPTIONS = [3, 6, 9, 12];

export interface SubscriptionPlan {
  id: string;
  name: string;
  monthlyPriceINR: number;
  deviceCategory: string;
  description: string;
  color: string;
  features: string[];
  popular: boolean;
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "basic",
    name: "Basic",
    monthlyPriceINR: 999,
    deviceCategory: "Budget",
    description: "Perfect for everyday use",
    color: "text-muted-foreground",
    features: [
      "Budget smartphones (up to ₹20,000)",
      "Monthly upgrades available",
      "Basic damage protection",
      "24/7 support",
    ],
    popular: false,
  },
  {
    id: "standard",
    name: "Standard",
    monthlyPriceINR: 1499,
    deviceCategory: "Mid-Range",
    description: "Great performance, great price",
    color: "text-primary",
    features: [
      "Mid-range phones (up to ₹50,000)",
      "Yearly upgrades included",
      "Full damage protection",
      "Priority support",
      "Screen replacement once/year",
    ],
    popular: true,
  },
  {
    id: "premium",
    name: "Premium",
    monthlyPriceINR: 1999,
    deviceCategory: "Flagship",
    description: "The best of everything",
    color: "text-warning",
    features: [
      "Latest flagships (iPhone, Samsung S24)",
      "Yearly upgrade + early access",
      "100% damage protection",
      "Dedicated account manager",
      "Unlimited screen replacements",
      "Free accessories worth ₹2,000",
    ],
    popular: false,
  },
];

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
