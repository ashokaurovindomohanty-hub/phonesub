import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertTriangle,
  IndianRupee,
  Loader2,
  RefreshCw,
  Save,
  Shield,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { SubscriptionStatus } from "../backend.d";
import { StatusBadge } from "../components/StatusBadge";
import { SUBSCRIPTION_PLANS } from "../data/products";
import { useActor } from "../hooks/useActor";
import { useAllSubscribers } from "../hooks/useQueries";

export function AdminPage() {
  const {
    data: subscribers,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useAllSubscribers();
  const { actor } = useActor();
  const [stripeKey, setStripeKey] = useState("");
  const [isSavingKey, setIsSavingKey] = useState(false);

  const totalRevenue = subscribers
    ? subscribers.reduce((sum, sub) => {
        const plan = SUBSCRIPTION_PLANS.find(
          (p) => p.name.toLowerCase() === sub.plan_name.toLowerCase(),
        );
        return sum + (plan?.monthlyPriceINR ?? 0);
      }, 0)
    : 0;

  async function handleSaveStripeKey() {
    if (!actor || !stripeKey.trim()) return;
    setIsSavingKey(true);
    try {
      await actor.setStripeConfiguration({
        secretKey: stripeKey.trim(),
        allowedCountries: ["IN"],
      });
      toast.success("Stripe configuration saved");
      setStripeKey("");
    } catch {
      toast.error("Failed to save Stripe configuration");
    } finally {
      setIsSavingKey(false);
    }
  }

  function formatDate(time: bigint | undefined | null): string {
    if (!time) return "—";
    const ms = Number(time) / 1_000_000;
    return new Date(ms).toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function shortenId(bytes: Uint8Array): string {
    const hex = Array.from(bytes.slice(0, 6))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    return hex;
  }

  return (
    <div className="px-5 py-6 space-y-5">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
            <Shield className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-foreground">
              Admin Panel
            </h1>
            <p className="text-xs text-muted-foreground">PhoneSub management</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="h-9 w-9 p-0 rounded-xl"
        >
          <RefreshCw
            className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`}
          />
        </Button>
      </motion.div>

      {/* Stats */}
      {subscribers && (
        <motion.div
          data-ocid="admin.stats.card"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="grid grid-cols-3 gap-3"
        >
          {[
            {
              label: "Total",
              value: subscribers.length.toString(),
              icon: Users,
              color: "text-foreground",
              bg: "bg-muted/20",
            },
            {
              label: "Active",
              value: subscribers
                .filter((s) => s.status === SubscriptionStatus.active)
                .length.toString(),
              icon: Shield,
              color: "text-success",
              bg: "bg-success/10",
            },
            {
              label: "Revenue",
              value: `₹${(totalRevenue / 1000).toFixed(1)}K`,
              icon: IndianRupee,
              color: "text-warning",
              bg: "bg-warning/10",
            },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div
              key={label}
              className={`glass rounded-xl p-3 text-center shadow-glass ${bg}`}
            >
              <Icon className={`w-4 h-4 mx-auto mb-1 ${color}`} />
              <div className={`font-display text-xl font-extrabold ${color}`}>
                {value}
              </div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
                {label}
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Stripe Config */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.12 }}
        className="glass rounded-2xl p-4 shadow-glass space-y-3"
      >
        <div className="font-display font-bold text-sm text-foreground">
          Stripe Configuration
        </div>
        <p className="text-xs text-muted-foreground">
          Enter your Stripe secret key to enable payments in INR.
        </p>
        <div className="flex gap-2">
          <Input
            type="password"
            placeholder="sk_live_... or sk_test_..."
            value={stripeKey}
            onChange={(e) => setStripeKey(e.target.value)}
            data-ocid="admin.stripe.input"
            className="glass border-border/50 h-10 rounded-xl flex-1 text-sm"
          />
          <Button
            onClick={handleSaveStripeKey}
            disabled={isSavingKey || !stripeKey.trim()}
            data-ocid="admin.stripe.save_button"
            className="h-10 px-4 rounded-xl gap-1.5 shrink-0"
          >
            {isSavingKey ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save
          </Button>
        </div>
      </motion.div>

      {/* Loading */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-2xl shimmer" />
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="glass rounded-2xl p-6 text-center space-y-3">
          <div className="w-10 h-10 rounded-xl bg-destructive/15 border border-destructive/30 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-5 h-5 text-destructive" />
          </div>
          <p className="text-sm text-muted-foreground">
            Failed to load subscriber data
          </p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Try Again
          </Button>
        </div>
      )}

      {/* Subscribers table */}
      {!isLoading && !isError && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.16 }}
        >
          <div className="font-display font-bold text-sm text-foreground mb-3">
            Subscribers{" "}
            <span className="text-muted-foreground font-normal">
              ({subscribers?.length ?? 0})
            </span>
          </div>

          {subscribers && subscribers.length === 0 ? (
            <div
              className="glass rounded-2xl p-10 text-center space-y-3"
              data-ocid="admin.subscribers.empty_state"
            >
              <div className="w-12 h-12 rounded-2xl bg-muted/40 border border-border flex items-center justify-center mx-auto">
                <Users className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                No subscribers yet
              </p>
            </div>
          ) : (
            <div data-ocid="admin.subscribers.table" className="space-y-3">
              {subscribers?.map((sub, i) => (
                <motion.div
                  key={
                    sub.stripe_customer_id ||
                    sub.stripe_subscription_id ||
                    String(i)
                  }
                  data-ocid={`admin.subscribers.row.${i + 1}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                  className="glass rounded-2xl p-4 shadow-glass space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <div className="font-semibold text-sm text-foreground truncate">
                        {sub.plan_name} Plan
                      </div>
                      <div className="text-[10px] text-muted-foreground font-mono">
                        ID: {shortenId(sub.id)}...
                      </div>
                    </div>
                    <StatusBadge status={sub.status} size="sm" />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">Started: </span>
                      <span className="text-foreground font-medium">
                        {formatDate(sub.start_date)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">
                        {sub.end_date ? "Ended: " : "Renews: "}
                      </span>
                      <span className="text-foreground font-medium">
                        {sub.end_date ? formatDate(sub.end_date) : "Auto"}
                      </span>
                    </div>
                  </div>

                  {sub.stripe_customer_id && (
                    <div className="text-[10px] text-muted-foreground font-mono truncate border-t border-border/30 pt-2">
                      Stripe: {sub.stripe_customer_id.slice(0, 20)}...
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}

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
