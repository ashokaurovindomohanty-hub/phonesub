import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Battery,
  Camera,
  CheckCircle2,
  Cpu,
  Monitor,
  ShoppingCart,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { CheckoutData } from "../App";
import {
  PRODUCTS,
  SUBSCRIPTION_PLANS,
  TENURE_OPTIONS,
  calculateEMI,
  formatINR,
} from "../data/products";

interface ProductDetailPageProps {
  productId: string;
  onBack: () => void;
  onCheckout: (data: CheckoutData) => void;
}

export function ProductDetailPage({
  productId,
  onBack,
  onCheckout,
}: ProductDetailPageProps) {
  const product = PRODUCTS.find((p) => p.id === productId);

  const [selectedStorage, setSelectedStorage] = useState<string>(
    product?.storageOptions[0] ?? "",
  );
  const [selectedColor, setSelectedColor] = useState<string>(
    product?.colorOptions[0] ?? "",
  );
  const [selectedTenure, setSelectedTenure] = useState<number>(6);

  if (!product) {
    return (
      <div className="px-5 py-12 text-center">
        <p className="text-muted-foreground">Product not found</p>
        <Button variant="outline" onClick={onBack} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  const emiData = calculateEMI(product.basePriceINR, selectedTenure);

  const coveringPlan = SUBSCRIPTION_PLANS.find((plan) => {
    if (product.category === "flagship") return plan.id === "premium";
    if (product.category === "premium") return plan.id === "standard";
    return plan.id === "basic";
  });

  function handleEMICheckout() {
    onCheckout({
      productId: product!.id,
      productName: product!.name,
      planType: "emi",
      tenureMonths: selectedTenure,
      monthlyAmountINR: emiData.monthlyEMI,
      totalAmountINR: emiData.totalCost,
      selectedStorage,
      selectedColor,
    });
  }

  function handleSubscriptionCheckout(planId: string) {
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);
    if (!plan) return;
    onCheckout({
      productId: product!.id,
      productName: `${product!.name} (${plan.name} Plan)`,
      planType: "subscription",
      monthlyAmountINR: plan.monthlyPriceINR,
      totalAmountINR: plan.monthlyPriceINR,
      selectedStorage,
      selectedColor,
    });
  }

  function handleBuyOutright() {
    onCheckout({
      productId: product!.id,
      productName: product!.name,
      planType: "emi",
      tenureMonths: 1,
      monthlyAmountINR: product!.basePriceINR,
      totalAmountINR: product!.basePriceINR,
      selectedStorage,
      selectedColor,
    });
  }

  return (
    <div className="pb-8">
      {/* Product hero */}
      <div
        className={`relative bg-gradient-to-br ${product.imageBg} px-5 pt-4 pb-8`}
      >
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 text-white/70 hover:text-white text-sm mb-5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="flex flex-col items-center text-center"
        >
          {product.badge && (
            <span className="bg-warning/90 text-warning-foreground text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wide mb-3">
              {product.badge}
            </span>
          )}
          <div className="text-8xl mb-4">{product.imageEmoji}</div>
          <div className="text-xs font-semibold uppercase tracking-widest text-white/50 mb-1">
            {product.brand}
          </div>
          <h1 className="font-display font-extrabold text-2xl text-white leading-tight">
            {product.model}
          </h1>
          <div className="flex items-center gap-2 mt-3">
            <span className="font-display font-bold text-2xl text-white/90">
              {formatINR(product.basePriceINR)}
            </span>
            <Badge className="bg-success/80 text-white border-0 text-[10px]">
              No-Cost EMI
            </Badge>
          </div>
        </motion.div>
      </div>

      {/* Selectors */}
      <div className="px-5 py-4 space-y-4">
        {/* Storage */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
            Storage
          </p>
          <div className="flex flex-wrap gap-2">
            {product.storageOptions.map((storage) => (
              <button
                key={storage}
                type="button"
                onClick={() => setSelectedStorage(storage)}
                className={`text-sm font-medium px-4 py-2 rounded-xl border transition-all ${
                  selectedStorage === storage
                    ? "bg-primary text-primary-foreground border-primary"
                    : "glass border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/40"
                }`}
              >
                {storage}
              </button>
            ))}
          </div>
        </div>

        {/* Color */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
            Color — <span className="text-foreground">{selectedColor}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {product.colorOptions.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedColor(color)}
                className={`text-xs font-medium px-3 py-1.5 rounded-xl border transition-all ${
                  selectedColor === color
                    ? "bg-primary text-primary-foreground border-primary"
                    : "glass border-border/50 text-muted-foreground hover:text-foreground"
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-5">
        <Tabs defaultValue="emi">
          <TabsList className="w-full glass h-10 rounded-xl p-1">
            <TabsTrigger
              value="emi"
              data-ocid="product.emi.tab"
              className="flex-1 text-xs font-semibold rounded-lg"
            >
              No-Cost EMI
            </TabsTrigger>
            <TabsTrigger
              value="subscription"
              data-ocid="product.subscription.tab"
              className="flex-1 text-xs font-semibold rounded-lg"
            >
              Subscription
            </TabsTrigger>
            <TabsTrigger
              value="outright"
              className="flex-1 text-xs font-semibold rounded-lg"
            >
              Buy Outright
            </TabsTrigger>
          </TabsList>

          {/* EMI Tab */}
          <TabsContent value="emi" className="mt-4 space-y-4">
            {/* Tenure selector */}
            <div>
              <p
                data-ocid="product.tenure.select"
                className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2"
              >
                Choose Tenure
              </p>
              <div className="grid grid-cols-4 gap-2">
                {TENURE_OPTIONS.map((tenure) => (
                  <button
                    key={tenure}
                    type="button"
                    onClick={() => setSelectedTenure(tenure)}
                    className={`flex flex-col items-center py-2.5 px-1 rounded-xl border transition-all ${
                      selectedTenure === tenure
                        ? "bg-primary text-primary-foreground border-primary"
                        : "glass border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/30"
                    }`}
                  >
                    <span className="font-display font-bold text-base">
                      {tenure}
                    </span>
                    <span className="text-[10px] opacity-70">months</span>
                  </button>
                ))}
              </div>
            </div>

            {/* EMI breakdown card */}
            <motion.div
              key={selectedTenure}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="glass rounded-2xl p-4 border-primary/20 shadow-glass space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground mb-0.5">
                    Monthly EMI
                  </div>
                  <div className="font-display font-extrabold text-3xl text-primary">
                    {formatINR(emiData.monthlyEMI)}
                  </div>
                </div>
                <Badge className="bg-success/15 text-success border-success/30 text-xs h-6 px-2.5 rounded-full">
                  <Zap className="w-3 h-3 mr-1" />
                  No Cost
                </Badge>
              </div>

              <div className="border-t border-border/30 pt-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {selectedTenure} × {formatINR(emiData.monthlyEMI)}
                  </span>
                  <span className="font-semibold text-foreground">
                    {formatINR(emiData.totalCost)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Interest</span>
                  <span className="font-semibold text-success">₹0 (FREE)</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Processing fee</span>
                  <span className="font-semibold text-success">₹0</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Damage protection
                  </span>
                  <span className="font-semibold text-foreground">
                    +{formatINR(emiData.damageProtection)}/mo
                  </span>
                </div>
              </div>

              {emiData.savings > 0 && (
                <div className="bg-success/10 border border-success/20 rounded-xl p-2.5 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                  <span className="text-xs text-success font-medium">
                    You save {formatINR(emiData.savings)} with No-Cost EMI!
                  </span>
                </div>
              )}
            </motion.div>

            <Button
              size="lg"
              className="w-full h-13 rounded-2xl font-semibold text-base gap-2 glow-primary"
              data-ocid="product.checkout.primary_button"
              onClick={handleEMICheckout}
            >
              <ShoppingCart className="w-5 h-5" />
              Proceed to Checkout
            </Button>
            <p className="text-center text-[11px] text-muted-foreground">
              First EMI due on delivery · Secured by Stripe
            </p>
          </TabsContent>

          {/* Subscription Tab */}
          <TabsContent value="subscription" className="mt-4 space-y-3">
            <p className="text-xs text-muted-foreground">
              Subscribe and use any phone in your plan's tier. Upgrade yearly.
            </p>

            {SUBSCRIPTION_PLANS.map((plan) => {
              const isCovering = plan.id === coveringPlan?.id;
              const covers =
                (product.category === "flagship" && plan.id === "premium") ||
                (product.category === "premium" &&
                  (plan.id === "standard" || plan.id === "premium")) ||
                (product.category === "budget" && plan.id === "basic");

              return (
                <div
                  key={plan.id}
                  className={`glass rounded-2xl p-4 border transition-all ${
                    isCovering
                      ? "border-primary/40 bg-primary/5"
                      : "border-border/30 opacity-80"
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-base text-foreground">
                          {plan.name}
                        </span>
                        {isCovering && (
                          <span className="text-[9px] bg-primary/20 text-primary border border-primary/30 rounded-full px-2 py-0.5 font-bold uppercase">
                            Covers this phone
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {plan.description}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-display font-extrabold text-xl text-foreground">
                        {formatINR(plan.monthlyPriceINR)}
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        /month
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1 mb-3">
                    {plan.features.slice(0, 3).map((f) => (
                      <div
                        key={f}
                        className="flex items-center gap-1.5 text-xs text-muted-foreground"
                      >
                        <CheckCircle2
                          className={`w-3 h-3 shrink-0 ${covers ? "text-success" : "text-muted-foreground"}`}
                        />
                        {f}
                      </div>
                    ))}
                  </div>

                  <Button
                    size="sm"
                    variant={isCovering ? "default" : "outline"}
                    className="w-full h-8 rounded-xl text-xs font-semibold"
                    data-ocid="product.checkout.primary_button"
                    onClick={() => handleSubscriptionCheckout(plan.id)}
                  >
                    Subscribe — {formatINR(plan.monthlyPriceINR)}/mo
                  </Button>
                </div>
              );
            })}
          </TabsContent>

          {/* Buy Outright Tab */}
          <TabsContent value="outright" className="mt-4 space-y-4">
            <div className="glass rounded-2xl p-5 border-border/40 shadow-glass">
              <div className="text-center space-y-3">
                <div className="text-4xl">💳</div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">
                    Full Price (One-time)
                  </div>
                  <div className="font-display font-extrabold text-4xl text-foreground">
                    {formatINR(product.basePriceINR)}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  {selectedStorage} · {selectedColor}
                </div>
              </div>
            </div>

            <Button
              size="lg"
              className="w-full h-13 rounded-2xl font-semibold text-base gap-2"
              data-ocid="product.checkout.primary_button"
              onClick={handleBuyOutright}
            >
              Buy at {formatINR(product.basePriceINR)}
            </Button>
            <p className="text-center text-[11px] text-muted-foreground">
              One-time payment · Secured by Stripe
            </p>
          </TabsContent>
        </Tabs>
      </div>

      {/* Specs section */}
      <div className="px-5 mt-6">
        <h3 className="font-display font-bold text-base text-foreground mb-3">
          Specifications
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { icon: Cpu, label: "RAM", value: product.specs.ram },
            { icon: Monitor, label: "Display", value: product.specs.display },
            { icon: Camera, label: "Camera", value: product.specs.camera },
            { icon: Battery, label: "Battery", value: product.specs.battery },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="glass rounded-xl p-3 border border-border/30"
            >
              <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                <Icon className="w-3.5 h-3.5" />
                <span className="text-[10px] uppercase tracking-wider font-semibold">
                  {label}
                </span>
              </div>
              <div className="text-sm font-semibold text-foreground">
                {value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
