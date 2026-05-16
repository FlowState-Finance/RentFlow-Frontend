import { cn } from "@/lib/utils";
import type { AgreementStatus, PaymentStatus } from "@/types";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "neutral";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = "default", children, className }: BadgeProps) {
  const variants: Record<BadgeVariant, string> = {
    default: "bg-brand-500/10 text-brand-400 ring-brand-500/20",
    success: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
    warning: "bg-amber-500/10 text-amber-400 ring-amber-500/20",
    danger: "bg-red-500/10 text-red-400 ring-red-500/20",
    info: "bg-sky-500/10 text-sky-400 ring-sky-500/20",
    neutral: "bg-gray-500/10 text-gray-400 ring-gray-500/20",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const map: Record<PaymentStatus, { label: string; variant: BadgeVariant }> = {
    paid: { label: "Paid", variant: "success" },
    due: { label: "Due Soon", variant: "warning" },
    overdue: { label: "Overdue", variant: "danger" },
    upcoming: { label: "Upcoming", variant: "neutral" },
  };
  const { label, variant } = map[status];
  return <Badge variant={variant}>{label}</Badge>;
}

export function AgreementStatusBadge({ status }: { status: AgreementStatus }) {
  const map: Record<AgreementStatus, { label: string; variant: BadgeVariant }> = {
    active: { label: "Active", variant: "success" },
    pending: { label: "Pending", variant: "warning" },
    completed: { label: "Completed", variant: "neutral" },
    cancelled: { label: "Cancelled", variant: "danger" },
  };
  const { label, variant } = map[status];
  return <Badge variant={variant}>{label}</Badge>;
}
