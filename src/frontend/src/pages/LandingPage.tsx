import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Shield,
  ShoppingBag,
  Smartphone,
  Star,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { SUBSCRIPTION_PLANS, formatINR } from "../data/products";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07, delayChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
    },
  },
};

const TRUST_BADGES = [
  { icon: Zap, label: "No Upfront Cost" },
  { icon: RefreshCw, label: "No-Cost EMI" },
  { icon: Star, label: "Yearly Upgrades" },
  { icon: Shield, label: "100% Damage Protection" },
];

const BRANDS = [
  {
    name: "Apple",
    color: "bg-slate-700/60 text-slate-200 border-slate-600/40",
  },
  { name: "Samsung", color: "bg-blue-900/60 text-blue-200 border-blue-700/40" },
  { name: "OnePlus", color: "bg-red-900/60 text-red-200 border-red-700/40" },
  {
    name: "Xiaomi",
    color: "bg-orange-900/60 text-orange-200 border-orange-700/40",
  },
];

interface LandingPageProps {
  onBrowseStore: () => void;
}

export function LandingPage({ onBrowseStore }: LandingPageProps) {
  const { login, isLoggingIn, isInitializing } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 glass border-b border-border/40 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src="/assets/generated/logo-transparent.dim_200x200.png"
            alt="PhoneSub"
            className="w-8 h-8 object-contain rounded-lg"
          />
          <span className="font-display font-bold text-lg text-gradient">
            PhoneSub
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBrowseStore}
            data-ocid="landing.store.button"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            <ShoppingBag className="w-4 h-4 mr-1.5" />
            Browse
          </Button>
          <Button
            size="sm"
            onClick={login}
            disabled={isLoggingIn || isInitializing}
            data-ocid="auth.login.primary_button"
            className="rounded-xl h-8 px-4 text-sm font-medium"
          >
            {isLoggingIn ? "Signing in..." : "Sign In"}
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section
        data-ocid="landing.hero.section"
        className="relative overflow-hidden"
      >
        {/* Hero background image */}
        <div className="relative h-[340px] sm:h-[420px]">
          <img
            src="/assets/generated/hero-banner.dim_1200x500.jpg"
            alt="PhoneSub hero"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/70 to-background/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />

          {/* Hero content overlay */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="relative h-full flex flex-col justify-center px-5 sm:px-8 max-w-[500px]"
          >
            <motion.div variants={itemVariants}>
              <span className="inline-flex items-center gap-1.5 bg-success/15 border border-success/30 text-success text-[11px] font-semibold rounded-full px-3 py-1 mb-4">
                <Smartphone className="w-3 h-3" />
                India's First Phone Subscription
              </span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="font-display text-3xl sm:text-4xl font-extrabold leading-tight text-foreground mb-3"
            >
              Own the Latest <span className="text-gradient">Smartphones</span>
              <br />
              from <span className="text-gradient-gold">₹999/month</span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6 max-w-[320px]"
            >
              No upfront cost. No-Cost EMI. Yearly upgrades. Full damage
              protection. The smartest way to own a phone.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-wrap gap-3"
            >
              <Button
                size="lg"
                onClick={onBrowseStore}
                data-ocid="landing.store.button"
                className="h-12 px-6 rounded-2xl font-semibold text-sm gap-2 glow-primary"
              >
                Browse Phones
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={login}
                disabled={isLoggingIn || isInitializing}
                data-ocid="auth.login.primary_button"
                className="h-12 px-6 rounded-2xl font-semibold text-sm border-border/60 hover:bg-accent"
              >
                {isLoggingIn ? "Signing in..." : "Sign In"}
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="px-4 py-5 border-b border-border/30">
        <div className="flex overflow-x-auto gap-3 pb-1 scrollbar-none">
          {TRUST_BADGES.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex-shrink-0 flex items-center gap-2 glass rounded-xl px-3 py-2.5 border border-border/40"
            >
              <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center">
                <Icon className="w-3.5 h-3.5 text-primary" />
              </div>
              <span className="text-xs font-medium text-foreground whitespace-nowrap">
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Brand pills */}
      <section className="px-5 py-5">
        <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold mb-3">
          Top Brands
        </p>
        <div className="flex flex-wrap gap-2">
          {BRANDS.map((brand) => (
            <button
              key={brand.name}
              type="button"
              onClick={onBrowseStore}
              className={`text-sm font-semibold px-4 py-2 rounded-full border transition-opacity hover:opacity-80 ${brand.color}`}
            >
              {brand.name}
            </button>
          ))}
        </div>
      </section>

      {/* Plans section */}
      <section className="px-5 py-4">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          <motion.div variants={itemVariants} className="mb-4">
            <h2 className="font-display text-xl font-bold text-foreground">
              Subscription Plans
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Pick a plan, get any phone in that tier
            </p>
          </motion.div>

          <div className="space-y-3">
            {SUBSCRIPTION_PLANS.map((plan, i) => (
              <motion.div
                key={plan.id}
                variants={itemVariants}
                className={`glass rounded-2xl p-4 shadow-glass relative overflow-hidden ${
                  plan.popular
                    ? "border-primary/40 bg-primary/5"
                    : "border-border/40"
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 right-0">
                    <div className="bg-primary text-primary-foreground text-[10px] font-bold px-3 py-1 rounded-bl-xl rounded-tr-2xl">
                      POPULAR
                    </div>
                  </div>
                )}

                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-display font-bold text-lg text-foreground">
                      {plan.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {plan.description}
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`font-display font-extrabold text-2xl ${
                        i === 2
                          ? "text-gradient-gold"
                          : i === 1
                            ? "text-gradient"
                            : "text-foreground"
                      }`}
                    >
                      {formatINR(plan.monthlyPriceINR)}
                    </div>
                    <div className="text-xs text-muted-foreground">/ month</div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {plan.features.slice(0, 3).map((feature) => (
                    <div
                      key={feature}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
                      {feature}
                    </div>
                  ))}
                  {plan.features.length > 3 && (
                    <div className="text-xs text-primary font-medium mt-1">
                      +{plan.features.length - 3} more perks
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Bottom CTA */}
      <section className="px-5 py-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="glass rounded-2xl p-6 text-center border-primary/20 shadow-glass"
        >
          <div className="text-2xl mb-2">📱</div>
          <h3 className="font-display font-bold text-lg text-foreground mb-1">
            Ready to upgrade your phone?
          </h3>
          <p className="text-sm text-muted-foreground mb-5">
            Join thousands of Indians who subscribe instead of buying.
          </p>
          <Button
            size="lg"
            onClick={onBrowseStore}
            className="w-full h-12 rounded-2xl font-semibold gap-2 glow-primary"
          >
            <ShoppingBag className="w-4 h-4" />
            Shop All Phones
          </Button>
          <p className="text-[11px] text-muted-foreground mt-3">
            🔒 Secured by Stripe · RBI Compliant · EMI available on all cards
          </p>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="text-center text-xs text-muted-foreground py-5 px-5 border-t border-border/30">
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
