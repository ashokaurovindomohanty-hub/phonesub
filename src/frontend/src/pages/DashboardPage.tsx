import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Crown,
  RefreshCw,
  ShoppingBag,
  Smartphone,
  TrendingUp,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { SubscriptionStatus } from "../backend.d";
import { StatusBadge } from "../components/StatusBadge";
import { SUBSCRIPTION_PLANS, formatINR } from "../data/products";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCancelSubscription,
  useCurrentSubscription,
} from "../hooks/useQueries";

const PLAN_ICONS: Record<string, typeof Zap> = {
  Free: Zap,
  Basic: Smartphone,
  Standard: TrendingUp,
  Premium: Crown,
  Pro: TrendingUp,
};

const PLAN_GRADIENTS: Record<string, string> = {
  Free: "from-muted/40 to-muted/20",
  Basic: "from-muted/40 to-muted/20",
  Standard: "from-primary/20 to-primary/5",
  Pro: "from-primary/20 to-primary/5",
  Premium: "from-warning/20 to-warning/5",
};

interface DashboardPageProps {
  onNavigateStore: () => void;
}

export function DashboardPage({ onNavigateStore }: DashboardPageProps) {
  const { identity } = useInternetIdentity();
  const { data: subscription, isLoading, isError } = useCurrentSubscription();
  const cancelMutation = useCancelSubscription();
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const principal = identity?.getPrincipal().toString();
  const shortPrincipal = principal
    ? `${principal.slice(0, 8)}...${principal.slice(-4)}`
    : "";

  function formatDate(time: bigint | undefined | null): string {
    if (!time) return "—";
    const ms = Number(time) / 1_000_000;
    return new Date(ms).toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  async function handleCancel() {
    try {
      await cancelMutation.mutateAsync();
      setShowCancelDialog(false);
      toast.success("Subscription cancelled successfully");
    } catch {
      toast.error("Failed to cancel subscription. Please try again.");
    }
  }

  if (isLoading) {
    return (
      <div
        className="px-5 py-6 space-y-4"
        data-ocid="subscription.loading_state"
      >
        <Skeleton className="h-8 w-48 rounded-xl shimmer" />
        <Skeleton className="h-48 w-full rounded-2xl shimmer" />
        <Skeleton className="h-24 w-full rounded-2xl shimmer" />
        <Skeleton className="h-12 w-full rounded-2xl shimmer" />
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="px-5 py-12 text-center space-y-3"
        data-ocid="subscription.error_state"
      >
        <div className="w-12 h-12 rounded-2xl bg-destructive/15 border border-destructive/30 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6 text-destructive" />
        </div>
        <p className="text-muted-foreground text-sm">
          Failed to load subscription data
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => window.location.reload()}
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Retry
        </Button>
      </div>
    );
  }

  const planName = subscription?.plan_name ?? "Free";
  const PlanIcon = PLAN_ICONS[planName] ?? Smartphone;
  const gradientClass = PLAN_GRADIENTS[planName] ?? PLAN_GRADIENTS.Free;
  const isActive = subscription?.status === SubscriptionStatus.active;
  const isCancelled = subscription?.status === SubscriptionStatus.cancelled;

  // Get matching plan perks
  const activePlan = SUBSCRIPTION_PLANS.find(
    (p) => p.name.toLowerCase() === planName.toLowerCase(),
  );

  const isPremiumLike = planName === "Premium";
  const isStandardLike = planName === "Standard" || planName === "Pro";

  return (
    <div className="px-5 py-6 space-y-5">
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-0.5"
      >
        <h1 className="font-display text-2xl font-bold text-foreground">
          My Orders
        </h1>
        {shortPrincipal && (
          <p className="text-xs text-muted-foreground font-mono">
            {shortPrincipal}
          </p>
        )}
      </motion.div>

      {/* No subscription empty state */}
      {!subscription && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="glass rounded-2xl p-8 text-center border-border/40 shadow-glass"
          data-ocid="dashboard.subscription.empty_state"
        >
          <div className="text-5xl mb-4">📱</div>
          <h3 className="font-display font-bold text-lg text-foreground mb-2">
            No active phone plan
          </h3>
          <p className="text-sm text-muted-foreground mb-5 max-w-[260px] mx-auto">
            Subscribe or get a phone on No-Cost EMI starting from ₹999/month.
          </p>
          <Button
            size="lg"
            className="h-12 rounded-2xl font-semibold gap-2 glow-primary"
            onClick={onNavigateStore}
            data-ocid="dashboard.upgrade.button"
          >
            <ShoppingBag className="w-4 h-4" />
            Browse Phones
          </Button>
        </motion.div>
      )}

      {/* Subscription Card */}
      {subscription && (
        <motion.div
          data-ocid="dashboard.subscription.card"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="relative glass rounded-2xl p-5 shadow-glass overflow-hidden"
        >
          <div
            className={`absolute inset-0 bg-gradient-to-br ${gradientClass} pointer-events-none`}
          />

          <div className="relative space-y-4">
            {/* Plan header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                    isPremiumLike
                      ? "bg-warning/20 border border-warning/30"
                      : isStandardLike
                        ? "bg-primary/20 border border-primary/30"
                        : "bg-muted/50 border border-border"
                  }`}
                >
                  <PlanIcon
                    className={`w-6 h-6 ${
                      isPremiumLike
                        ? "text-warning"
                        : isStandardLike
                          ? "text-primary"
                          : "text-muted-foreground"
                    }`}
                  />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                    Active Plan
                  </div>
                  <div
                    className={`font-display text-2xl font-extrabold ${
                      isPremiumLike
                        ? "text-gradient-gold"
                        : isStandardLike
                          ? "text-gradient"
                          : "text-foreground"
                    }`}
                  >
                    {planName}
                  </div>
                </div>
              </div>
              {subscription?.status && (
                <StatusBadge status={subscription.status} />
              )}
            </div>

            {/* Monthly amount */}
            {activePlan && (
              <div className="bg-background/40 rounded-xl p-3">
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
                  Monthly Amount
                </div>
                <div className="font-display font-extrabold text-2xl text-foreground">
                  {formatINR(activePlan.monthlyPriceINR)}
                  <span className="text-sm font-normal text-muted-foreground ml-1">
                    /month
                  </span>
                </div>
              </div>
            )}

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-background/40 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-muted-foreground text-[10px] uppercase tracking-wider mb-1">
                  <Calendar className="w-3 h-3" />
                  Started
                </div>
                <div className="text-sm font-semibold text-foreground">
                  {formatDate(subscription.start_date)}
                </div>
              </div>
              <div className="bg-background/40 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-muted-foreground text-[10px] uppercase tracking-wider mb-1">
                  <RefreshCw className="w-3 h-3" />
                  {subscription.end_date ? "Ends" : "Renews"}
                </div>
                <div className="text-sm font-semibold text-foreground">
                  {subscription.end_date
                    ? formatDate(subscription.end_date)
                    : "Auto-renew"}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Active perks */}
      {subscription && isActive && activePlan && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.16 }}
          className="glass rounded-2xl p-4 shadow-glass space-y-2"
        >
          <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-1">
            Your Benefits
          </div>
          {activePlan.features.map((perk) => (
            <div
              key={perk}
              className="flex items-center gap-2 text-sm text-foreground"
            >
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
              {perk}
            </div>
          ))}
        </motion.div>
      )}

      {/* Action buttons */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="space-y-3"
      >
        {subscription && isActive && (
          <Button
            variant="outline"
            size="lg"
            className="w-full h-12 rounded-2xl border-primary/30 text-primary hover:bg-primary/10"
            onClick={onNavigateStore}
            data-ocid="dashboard.upgrade.button"
          >
            <ShoppingBag className="w-4 h-4 mr-2" />
            Browse More Phones
          </Button>
        )}

        {subscription && isActive && (
          <Button
            variant="outline"
            size="lg"
            className="w-full h-12 rounded-2xl border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive font-medium"
            onClick={() => setShowCancelDialog(true)}
            data-ocid="dashboard.cancel.primary_button"
          >
            Cancel Subscription
          </Button>
        )}

        {isCancelled && (
          <Button
            size="lg"
            className="w-full h-14 rounded-2xl font-semibold text-base glow-primary gap-2"
            onClick={onNavigateStore}
            data-ocid="dashboard.upgrade.button"
          >
            <TrendingUp className="w-5 h-5" />
            Resubscribe
          </Button>
        )}
      </motion.div>

      {/* Cancel dialog */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent
          data-ocid="dashboard.cancel.dialog"
          className="glass border-border/50 max-w-[360px] rounded-2xl mx-auto"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-lg">
              Cancel Subscription?
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
              Your subscription will remain active until the end of the current
              billing period. You won't be charged again.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button
              variant="ghost"
              onClick={() => setShowCancelDialog(false)}
              data-ocid="dashboard.cancel.cancel_button"
              disabled={cancelMutation.isPending}
              className="w-full sm:w-auto rounded-xl"
            >
              Keep Subscription
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancel}
              data-ocid="dashboard.cancel.confirm_button"
              disabled={cancelMutation.isPending}
              className="w-full sm:w-auto rounded-xl gap-2"
            >
              {cancelMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-destructive-foreground/40 border-t-destructive-foreground rounded-full animate-spin" />
                  Cancelling...
                </>
              ) : (
                "Yes, Cancel"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
