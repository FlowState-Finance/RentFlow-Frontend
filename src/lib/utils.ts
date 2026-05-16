import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, isPast, isToday } from "date-fns";
import type { PaymentStatus } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function truncateAddress(address: string, chars = 6): string {
  if (!address) return "";
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function formatXLM(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 7,
  }).format(amount);
}

export function formatDate(date: string): string {
  return format(new Date(date), "MMM d, yyyy");
}

export function formatRelativeDate(date: string): string {
  const d = new Date(date);
  if (isToday(d)) return "Today";
  return formatDistanceToNow(d, { addSuffix: true });
}

export function getPaymentStatus(dueDate: string, paidDate?: string): PaymentStatus {
  if (paidDate) return "paid";
  const due = new Date(dueDate);
  if (isPast(due)) return "overdue";
  const threeDaysFromNow = new Date();
  threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
  if (due <= threeDaysFromNow) return "due";
  return "upcoming";
}

export function isStellarAddress(address: string): boolean {
  return /^G[A-Z2-7]{55}$/.test(address);
}
