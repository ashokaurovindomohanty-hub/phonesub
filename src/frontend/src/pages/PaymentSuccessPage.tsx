import { Button } from "@/components/ui/button";
import { CheckCircle2, Home, Loader2, XCircle } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import {
  useCreateOrUpdateSubscription,
  useStripeSessionStatus,
} from "../hooks/useQueries";

interface PaymentSuccessPageProps {
  sessionId: string;
  planName: string;
  onGoHome: () => void;
}

export function PaymentSuccessPage({
  sessionId,
  planName,
  onGoHome,
}: PaymentSuccessPageProps) {
  const {
    data: sessionStatus,
    isLoading,
    isError,
  } = useStripeSessionStatus(sessionId);
  const createSubMutation = useCreateOrUpdateSubscription();
  const hasActivated = useRef(false);

  useEffect(() => {
    if (!sessionStatus || hasActivated.current) return;

    if (sessionStatus.__kind__ === "completed") {
      hasActivated.current = true;
      const { userPrincipal, response } = sessionStatus.completed;

      let customerId = "";
      let subscriptionId = "";
      try {
        const parsed = JSON.parse(response);
        customerId = parsed.customer ?? userPrincipal ?? "";
        subscriptionId = parsed.subscription ?? parsed.id ?? "";
      } catch {
        customerId = userPrincipal ?? "";
        subscriptionId = sessionId;
      }

      createSubMutation.mutate({
        plan_name: planName,
        stripe_customer_id: customerId,
        stripe_subscription_id: subscriptionId,
      });
    }
  }, [sessionStatus, planName, sessionId, createSubMutation]);

  const isSuccess =
    sessionStatus?.__kind__ === "completed" &&
    (createSubMutation.isSuccess || createSubMutation.isPending);
  const isActivationError = createSubMutation.isError;
  const isFetchError = isError || sessionStatus?.__kind__ === "failed";

  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center p-5">
      <div className="w-full max-w-[400px]">
        {/* Loading */}
        {(isLoading || createSubMutation.isPending) && !isActivationError && (
          <motion.div
            data-ocid="payment.loading_state"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-3xl p-8 text-center space-y-5 shadow-glass"
          >
            <div className="flex justify-center">
              <div className="w-20 h-20 rounded-3xl bg-primary/15 border border-primary/30 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-bold text-foreground">
                {isLoading ? "Verifying Payment..." : "Activating Plan..."}
              </h2>
              <p className="text-muted-foreground text-sm">
                {isLoading
                  ? "Confirming your payment with Stripe"
                  : `Setting up your ${planName} EMI plan`}
              </p>
            </div>
            <div className="flex justify-center gap-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-2 h-2 rounded-full bg-primary"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{
                    duration: 1.2,
                    repeat: Number.POSITIVE_INFINITY,
                    delay: i * 0.2,
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}

        {/* Success */}
        {isSuccess && !createSubMutation.isPending && (
          <motion.div
            data-ocid="payment.success_state"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="glass rounded-3xl p-8 text-center space-y-5 shadow-glass"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 20,
                delay: 0.1,
              }}
              className="flex justify-center"
            >
              <div className="relative">
                <div className="w-20 h-20 rounded-3xl bg-success/15 border border-success/30 flex items-center justify-center glow-success">
                  <CheckCircle2 className="w-10 h-10 text-success" />
                </div>
                {(
                  [
                    { scale: 1, delay: 0 },
                    { scale: 1.5, delay: 0.15 },
                    { scale: 2, delay: 0.3 },
                  ] as { scale: number; delay: number }[]
                ).map(({ scale: s, delay }) => (
                  <motion.div
                    key={s}
                    className="absolute inset-0 rounded-3xl border border-success/20"
                    initial={{ scale: 1, opacity: 0.6 }}
                    animate={{ scale: s, opacity: 0 }}
                    transition={{ duration: 1, delay, ease: "easeOut" }}
                  />
                ))}
              </div>
            </motion.div>

            <div className="space-y-2">
              <h2 className="font-display text-2xl font-bold text-foreground">
                Payment Successful! 🎉
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Your EMI plan for{" "}
                <strong className="text-foreground">{planName}</strong> is now
                active. Enjoy your new phone!
              </p>
            </div>

            {/* Plan details summary */}
            <div className="glass rounded-2xl p-4 text-left space-y-2 border-success/20">
              <div className="flex items-center gap-2 text-xs text-success font-semibold uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Plan Details
              </div>
              <div className="text-sm font-semibold text-foreground">
                {planName}
              </div>
              <div className="text-xs text-muted-foreground">
                No-Cost EMI · Damage Protection Included
              </div>
            </div>

            <Button
              size="lg"
              className="w-full h-12 rounded-2xl font-semibold gap-2 glow-primary"
              onClick={onGoHome}
            >
              <Home className="w-4 h-4" />
              Go to Dashboard
            </Button>
          </motion.div>
        )}

        {/* Error */}
        {(isFetchError || isActivationError) && (
          <motion.div
            data-ocid="payment.error_state"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-3xl p-8 text-center space-y-5 shadow-glass"
          >
            <div className="flex justify-center">
              <div className="w-20 h-20 rounded-3xl bg-destructive/15 border border-destructive/30 flex items-center justify-center">
                <XCircle className="w-10 h-10 text-destructive" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-bold text-foreground">
                Something went wrong
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {isFetchError && sessionStatus?.__kind__ === "failed"
                  ? sessionStatus.failed.error
                  : "We couldn't verify your payment. Please contact support."}
              </p>
            </div>
            <Button
              size="lg"
              className="w-full h-12 rounded-2xl font-semibold gap-2"
              onClick={onGoHome}
            >
              <Home className="w-4 h-4" />
              Go to Dashboard
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
