import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  PRODUCTS,
  type Product,
  TENURE_OPTIONS,
  calculateEMI,
  formatINR,
} from "../data/products";

type BrandFilter = "All" | "Apple" | "Samsung" | "OnePlus" | "Xiaomi";
type CategoryFilter = "All Phones" | "No-Cost EMI" | "Under ₹70K" | "Flagship";

interface StorePageProps {
  onSelectProduct: (productId: string) => void;
}

const BRAND_FILTERS: BrandFilter[] = [
  "All",
  "Apple",
  "Samsung",
  "OnePlus",
  "Xiaomi",
];
const CATEGORY_FILTERS: CategoryFilter[] = [
  "All Phones",
  "No-Cost EMI",
  "Under ₹70K",
  "Flagship",
];

const BRAND_PILL_COLORS: Record<BrandFilter, string> = {
  All: "",
  Apple: "bg-slate-700/50 text-slate-200 border-slate-600/40",
  Samsung: "bg-blue-900/50 text-blue-200 border-blue-700/40",
  OnePlus: "bg-red-900/50 text-red-200 border-red-700/40",
  Xiaomi: "bg-orange-900/50 text-orange-200 border-orange-700/40",
};

function ProductCard({
  product,
  index,
  onSelect,
}: {
  product: Product;
  index: number;
  onSelect: () => void;
}) {
  const emi = calculateEMI(product.basePriceINR, TENURE_OPTIONS[1]); // 6-month default

  return (
    <motion.div
      data-ocid={`store.product.card.${index + 1}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
      className="glass rounded-2xl overflow-hidden shadow-glass border border-border/40 flex flex-col cursor-pointer group"
      onClick={onSelect}
    >
      {/* Product image area */}
      <div
        className={`relative bg-gradient-to-br ${product.imageBg} p-5 flex flex-col items-center justify-center h-36`}
      >
        {product.badge && (
          <div className="absolute top-2.5 right-2.5">
            <span className="bg-warning/90 text-warning-foreground text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
              {product.badge}
            </span>
          </div>
        )}
        <div className="text-5xl mb-1 group-hover:scale-110 transition-transform duration-200">
          {product.imageEmoji}
        </div>
        <div className="text-[10px] font-semibold uppercase tracking-widest text-white/50 mt-1">
          {product.brand}
        </div>
      </div>

      {/* Product info */}
      <div className="p-3.5 flex flex-col flex-1">
        <div className="font-display font-bold text-sm text-foreground leading-tight mb-1.5">
          {product.model}
        </div>

        {/* Specs mini row */}
        <div className="flex flex-wrap gap-1 mb-2.5">
          <span className="text-[10px] text-muted-foreground bg-muted/30 px-1.5 py-0.5 rounded">
            {product.specs.ram}
          </span>
          <span className="text-[10px] text-muted-foreground bg-muted/30 px-1.5 py-0.5 rounded">
            {product.specs.camera}
          </span>
          <span className="text-[10px] text-muted-foreground bg-muted/30 px-1.5 py-0.5 rounded">
            {product.specs.battery}
          </span>
        </div>

        {/* EMI price */}
        <div className="mt-auto">
          <div className="flex items-baseline gap-1 mb-0.5">
            <span className="font-display font-extrabold text-lg text-primary">
              {formatINR(emi.monthlyEMI)}
            </span>
            <span className="text-xs text-muted-foreground">/mo</span>
          </div>
          <div className="flex items-center gap-1.5 mb-2.5">
            <Badge className="bg-success/15 text-success border-success/30 text-[9px] h-4 px-1.5 rounded-full">
              No-Cost EMI
            </Badge>
            <span className="text-[11px] text-muted-foreground">
              {formatINR(product.basePriceINR)}
            </span>
          </div>

          <Button
            size="sm"
            className="w-full h-8 rounded-xl text-xs font-semibold gap-1"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
          >
            View Details
            <ArrowRight className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

export function StorePage({ onSelectProduct }: StorePageProps) {
  const [activeBrand, setActiveBrand] = useState<BrandFilter>("All");
  const [activeCategory, setActiveCategory] =
    useState<CategoryFilter>("All Phones");

  const filteredProducts = PRODUCTS.filter((p) => {
    const brandOk = activeBrand === "All" || p.brand === activeBrand;
    const categoryOk =
      activeCategory === "All Phones" ||
      activeCategory === "No-Cost EMI" ||
      (activeCategory === "Under ₹70K" && p.basePriceINR < 70000) ||
      (activeCategory === "Flagship" && p.category === "flagship");
    return brandOk && categoryOk;
  });

  return (
    <div className="pb-6">
      {/* Store header */}
      <div className="px-5 pt-5 pb-3">
        <h1 className="font-display text-2xl font-extrabold text-foreground">
          All Phones
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {filteredProducts.length} phones · No-Cost EMI available
        </p>
      </div>

      {/* Brand filter */}
      <div className="px-5 mb-3">
        <div
          data-ocid="store.filter.tab"
          className="flex gap-2 overflow-x-auto pb-1 scrollbar-none"
        >
          {BRAND_FILTERS.map((brand) => {
            const isActive = activeBrand === brand;
            const brandColor = BRAND_PILL_COLORS[brand];
            return (
              <button
                key={brand}
                type="button"
                onClick={() => setActiveBrand(brand)}
                className={`flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full border transition-all ${
                  isActive
                    ? "bg-primary text-primary-foreground border-primary"
                    : brandColor
                      ? `${brandColor} opacity-70 hover:opacity-100`
                      : "glass border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/40"
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category filter */}
      <div className="px-5 mb-5">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORY_FILTERS.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`flex-shrink-0 text-xs font-medium px-3 py-1 rounded-full border transition-all ${
                  isActive
                    ? "bg-accent text-accent-foreground border-accent"
                    : "glass border-border/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product grid */}
      {filteredProducts.length === 0 ? (
        <div
          data-ocid="store.products.empty_state"
          className="px-5 py-16 text-center"
        >
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="font-display font-bold text-lg text-foreground mb-2">
            No phones found
          </h3>
          <p className="text-sm text-muted-foreground mb-5">
            Try a different filter combination
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setActiveBrand("All");
              setActiveCategory("All Phones");
            }}
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <div
          data-ocid="store.products.list"
          className="px-5 grid grid-cols-2 gap-3"
        >
          {filteredProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              index={index}
              onSelect={() => onSelectProduct(product.id)}
            />
          ))}
        </div>
      )}

      {/* Trust bar */}
      <div className="px-5 mt-6">
        <div className="glass rounded-xl p-3 border-border/30 text-center">
          <p className="text-[11px] text-muted-foreground">
            🔒 All payments secured by{" "}
            <span className="text-foreground font-semibold">Stripe</span> · RBI
            Compliant · No hidden charges
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center text-xs text-muted-foreground mt-6 pb-2">
        © {new Date().getFullYear()}.{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-primary transition-colors"
        >
          Built with ♥ using caffeine.ai
        </a>
      </footer>
    </div>
  );
}
