import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ShoppingItem,
  StripeSessionStatus,
  SubscriptionPlan,
  UserRole,
  UserSubscription,
} from "../backend.d";
import { useActor } from "./useActor";

// ── Plans ──────────────────────────────────────────────────
export function useAvailablePlans() {
  const { actor, isFetching } = useActor();
  return useQuery<SubscriptionPlan[]>({
    queryKey: ["availablePlans"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAvailablePlans();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Current Subscription ───────────────────────────────────
export function useCurrentSubscription() {
  const { actor, isFetching } = useActor();
  return useQuery<UserSubscription | null>({
    queryKey: ["currentSubscription"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCurrentSubscription();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── All Subscribers (admin) ────────────────────────────────
export function useAllSubscribers() {
  const { actor, isFetching } = useActor();
  return useQuery<UserSubscription[]>({
    queryKey: ["allSubscribers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSubscribers();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── User Role ──────────────────────────────────────────────
export function useUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery<UserRole | null>({
    queryKey: ["userRole"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Is Admin ───────────────────────────────────────────────
export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Is Stripe Configured ───────────────────────────────────
export function useIsStripeConfigured() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isStripeConfigured"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isStripeConfigured();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Stripe Session Status ──────────────────────────────────
export function useStripeSessionStatus(sessionId: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery<StripeSessionStatus | null>({
    queryKey: ["stripeSession", sessionId],
    queryFn: async () => {
      if (!actor || !sessionId) return null;
      return actor.getStripeSessionStatus(sessionId);
    },
    enabled: !!actor && !isFetching && !!sessionId,
    retry: 3,
    retryDelay: 1500,
  });
}

// ── Cancel Subscription Mutation ───────────────────────────
export function useCancelSubscription() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.cancelSubscription();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentSubscription"] });
      queryClient.invalidateQueries({ queryKey: ["allSubscribers"] });
    },
  });
}

// ── Create Checkout Session ────────────────────────────────
export function useCreateCheckoutSession() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      items,
      successUrl,
      cancelUrl,
    }: {
      items: ShoppingItem[];
      successUrl: string;
      cancelUrl: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createCheckoutSession(items, successUrl, cancelUrl);
    },
  });
}

// ── Create Or Update Subscription ─────────────────────────
export function useCreateOrUpdateSubscription() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      plan_name,
      stripe_customer_id,
      stripe_subscription_id,
    }: {
      plan_name: string;
      stripe_customer_id: string;
      stripe_subscription_id: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createOrUpdateSubscription(
        plan_name,
        stripe_customer_id,
        stripe_subscription_id,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentSubscription"] });
    },
  });
}
