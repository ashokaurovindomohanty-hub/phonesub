import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckCircle2,
  Crown,
  Loader2,
  Lock,
  TrendingUp,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { SubscriptionStatus } from "../backend.d";
import {
  useAvailablePlans,
  useCreateCheckoutSession,
  useCurrentSubscription,
} from "../hooks/useQueries";

const PLAN_META: Record<
  string,
  {
    icon: typeof Zap;
    gradient: string;
    border: string;
    iconColor: string;
    iconBg: string;
    badge?: string;
    popular?: boolean;
  }
> = {
  Free: {
    icon: Zap,
    gradient: "from-muted/30 to-transparent",
    border: "border-border/60",
    iconColor: "text-muted-foreground",
    iconBg: "bg-muted/40 border-border/50",
  },
  Pro: {
    icon: TrendingUp,
    gradient: "from-primary/20 to-primary/5",
    border: "border-primary/40",
    iconColor: "text-primary",
    iconBg: "bg-primary/15 border-primary/30",
    badge: "Most Popular",
    popular: true,
  },
  Premium: {
    icon: Crown,
    gradient: "from-warning/15 to-warning/5",
    border: "border-warning/30",
    iconColor: "text-warning",
    iconBg: "bg-warning/10 border-warning/25",
    badge: "Best Value",
  },
};

export function PlansPage() {
  const { data: plans, isLoading } = useAvailablePlans();
  const { data: subscription } = useCurrentSubscription();
  const checkoutMutation = useCreateCheckoutSession();

  const currentPlanName = subscription?.plan_name;
  const isSubscribed = subscription?.status === SubscriptionStatus.active;

  async function handleSubscribe(plan: {
    name: string;
    price_cents: bigint;
    features: string[];
  }) {
    if (plan.price_cents === BigInt(0)) return;

    const origin = window.location.origin;
    const successUrl = `${origin}?payment=success&plan=${encodeURIComponent(plan.name)}&session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${origin}?payment=cancelled`;

    try {
      const checkoutUrl = await checkoutMutation.mutateAsync({
        items: [
          {
            productName: `SubSync ${plan.name}`,
            currency: "usd",
            quantity: BigInt(1),
            priceInCents: plan.price_cents,
            productDescription: `SubSync ${plan.name} Monthly Subscription - ${plan.features.slice(0, 2).join(", ")}`,
          },
        ],
        successUrl,
        cancelUrl,
      });
      window.location.href = checkoutUrl;
    } catch {
      toast.error("Failed to start checkout. Please try again.");
    }
  }

  // Sort plans: Free, Pro, Premium
  const sortedPlans = plans
    ? [...plans].sort((a, b) => Number(a.price_cents - b.price_cents))
    : [];

  const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.45,
        ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
      },
    },
  };

  return (
    <div className="px-5 py-6 space-y-5">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-1"
      >
        <h1 className="font-display text-2xl font-bold text-foreground">
          Plans
        </h1>
        <p className="text-sm text-muted-foreground">
          Choose the plan that works for you
        </p>
      </motion.div>

      {/* Plan cards */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-56 w-full rounded-2xl shimmer" />
          ))}
        </div>
      ) : (
        <motion.div
          data-ocid="plans.list"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-4"
        >
          {(sortedPlans.length > 0 ? sortedPlans : FALLBACK_PLANS).map(
            (plan, i) => {
              const ocidIndex = i + 1;
              const meta = PLAN_META[plan.name] ?? PLAN_META.Free;
              const PlanIcon = meta.icon;
              const isCurrent = isSubscribed && currentPlanName === plan.name;
              const isFree = plan.price_cents === BigInt(0);
              const formattedPrice = isFree
                ? "Free"
                : `$${(Number(plan.price_cents) / 100).toFixed(2)}/mo`;
              const isPending = checkoutMutation.isPending;

              return (
                <motion.div
                  key={plan.name}
                  variants={cardVariants}
                  data-ocid={`plans.item.${ocidIndex}`}
                  className={`relative glass rounded-2xl p-5 shadow-glass overflow-hidden border ${meta.border} ${
                    meta.popular ? "ring-1 ring-primary/30" : ""
                  }`}
                >
                  {/* Background gradient */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${meta.gradient} pointer-events-none`}
                  />

                  {/* Popular badge */}
                  {meta.badge && (
                    <div
                      className={`absolute top-4 right-4 text-[10px] font-semibold rounded-full px-2 py-0.5 ${
                        meta.popular
                          ? "bg-primary/20 text-primary border border-primary/30"
                          : "bg-warning/15 text-warning border border-warning/25"
                      }`}
                    >
                      {meta.badge}
                    </div>
                  )}

                  <div className="relative space-y-4">
                    {/* Header */}
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center ${meta.iconBg}`}
                      >
                        <PlanIcon className={`w-5 h-5 ${meta.iconColor}`} />
                      </div>
                      <div>
                        <div className="font-display text-xl font-extrabold text-foreground">
                          {plan.name}
                        </div>
                        <div
                          className={`text-sm font-semibold ${
                            plan.name === "Premium"
                              ? "text-gradient-gold"
                              : plan.name === "Pro"
                                ? "text-gradient"
                                : "text-muted-foreground"
                          }`}
                        >
                          {formattedPrice}
                        </div>
                      </div>
                    </div>

                    {/* Features */}
                    <ul className="space-y-2">
                      {plan.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2 text-sm text-foreground/80"
                        >
                          <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                          {feature}
                        </li>
                      ))}
                    </ul>

                    {/* CTA */}
                    {isCurrent ? (
                      <div className="flex items-center gap-2 rounded-xl bg-success/10 border border-success/25 px-4 py-2.5">
                        <CheckCircle2 className="w-4 h-4 text-success" />
                        <span className="text-sm font-medium text-success">
                          Current Plan
                        </span>
                      </div>
                    ) : isFree ? (
                      <div className="flex items-center gap-2 rounded-xl bg-muted/30 border border-border/50 px-4 py-2.5">
                        <Zap className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          {currentPlanName && currentPlanName !== "Free"
                            ? "Downgrade to Free"
                            : "Free tier active"}
                        </span>
                      </div>
                    ) : (
                      <Button
                        size="lg"
                        className={`w-full h-12 rounded-xl font-semibold gap-2 ${
                          meta.popular ? "glow-primary" : ""
                        }`}
                        onClick={() => handleSubscribe(plan)}
                        disabled={isPending}
                        data-ocid={`plans.subscribe.primary_button.${ocidIndex}`}
                      >
                        {isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Loading checkout...
                          </>
                        ) : (
                          <>
                            <Lock className="w-4 h-4" />
                            Subscribe — {formattedPrice}
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </motion.div>
              );
            },
          )}
        </motion.div>
      )}

      {/* Trust indicators */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="glass rounded-2xl p-4 text-center space-y-1.5"
      >
        <div className="text-xs text-muted-foreground">
          🔒 Secure payments powered by Stripe
        </div>
        <div className="text-xs text-muted-foreground">
          Cancel anytime · No hidden fees · Instant activation
        </div>
      </motion.div>

      {/* Footer */}
      <footer className="text-center text-xs text-muted-foreground pb-2">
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

// Fallback plan data when backend returns empty
const FALLBACK_PLANS = [
  {
    name: "Free",
    price_cents: BigInt(0),
    features: ["Basic features", "Community support", "Up to 3 projects"],
  },
  {
    name: "Pro",
    price_cents: BigInt(999),
    features: [
      "Everything in Free",
      "Priority support",
      "Advanced analytics",
      "Unlimited projects",
    ],
  },
  {
    name: "Premium",
    price_cents: BigInt(1999),
    features: [
      "Everything in Pro",
      "Dedicated support",
      "Custom integrations",
      "API access",
      "Team collaboration",
    ],
  },
];
