import { SubscriptionStatus } from "../backend.d";

interface StatusBadgeProps {
  status: SubscriptionStatus;
  size?: "sm" | "md";
}

const STATUS_CONFIG = {
  [SubscriptionStatus.active]: {
    label: "Active",
    classes: "bg-success/15 text-success border-success/30",
    dot: "bg-success",
  },
  [SubscriptionStatus.cancelled]: {
    label: "Cancelled",
    classes: "bg-destructive/15 text-destructive border-destructive/30",
    dot: "bg-destructive",
  },
  [SubscriptionStatus.past_due]: {
    label: "Past Due",
    classes: "bg-warning/15 text-warning border-warning/30",
    dot: "bg-warning",
  },
};

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const config =
    STATUS_CONFIG[status] ?? STATUS_CONFIG[SubscriptionStatus.cancelled];
  const sizeClasses =
    size === "sm" ? "text-[10px] px-2 py-0.5" : "text-xs px-2.5 py-1";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${sizeClasses} ${config.classes}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${config.dot} animate-pulse`}
      />
      {config.label}
    </span>
  );
}
