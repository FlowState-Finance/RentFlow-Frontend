"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, CreditCard } from "lucide-react";
import toast from "react-hot-toast";
import { Layout } from "@/components/layout/Layout";
import { Card, CardHeader, CardTitle, Button, PaymentStatusBadge, EmptyState, Spinner, TxStatusBanner } from "@/components/ui";
import { useWalletStore } from "@/store/wallet";
import { getAllPaymentsForAddress, submitPayment } from "@/lib/api";
import { formatXLM, formatDate } from "@/lib/utils";
import type { Payment, TxStatus } from "@/types";

type Filter = "all" | "overdue" | "due" | "upcoming" | "paid";

export default function PaymentsPage() {
  const { address, role } = useWalletStore();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [payingId, setPayingId] = useState<string | null>(null);
  const [txStatus, setTxStatus] = useState<TxStatus>("idle");
  const [txHash, setTxHash] = useState<string | undefined>();

  useEffect(() => {
    if (!address) return;
    getAllPaymentsForAddress(address).then((data) => {
      setPayments(data);
      setLoading(false);
    });
  }, [address]);

  const handlePay = async (payment: Payment) => {
    setPayingId(payment.id);
    setTxStatus("pending");
    try {
      const { txHash: hash } = await submitPayment(payment.id, "mock_signed_xdr");
      setTxHash(hash);
      setTxStatus("success");
      toast.success("Payment confirmed!");
      const updated = await getAllPaymentsForAddress(address!);
      setPayments(updated);
    } catch (err: unknown) {
      setTxStatus("error");
      toast.error(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setPayingId(null);
    }
  };

  const filtered = filter === "all" ? payments : payments.filter((p) => p.status === filter);
  const overdueCnt = payments.filter((p) => p.status === "overdue").length;

  const FILTERS: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "overdue", label: `Overdue${overdueCnt > 0 ? ` (${overdueCnt})` : ""}` },
    { key: "due", label: "Due Soon" },
    { key: "upcoming", label: "Upcoming" },
    { key: "paid", label: "Paid" },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-xl font-semibold text-gray-100">Payments</h1>

        {txStatus !== "idle" && (
          <TxStatusBanner status={txStatus} txHash={txHash} />
        )}

        {/* Filter tabs */}
        <div className="flex gap-1 overflow-x-auto pb-1">
          {FILTERS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm transition-colors ${
                filter === key
                  ? "bg-gray-800 text-gray-100"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" className="text-brand-500" />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<CreditCard className="h-10 w-10" />}
            title="No payments found"
            description="Payments matching this filter will appear here."
          />
        ) : (
          <Card>
            <div className="divide-y divide-gray-800">
              {filtered.map((pay) => (
                <PaymentRow
                  key={pay.id}
                  payment={pay}
                  isTenant={role === "tenant"}
                  onPay={handlePay}
                  paying={payingId === pay.id}
                  disabled={!!payingId}
                />
              ))}
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
}

function PaymentRow({
  payment,
  isTenant,
  onPay,
  paying,
  disabled,
}: {
  payment: Payment;
  isTenant: boolean;
  onPay: (p: Payment) => void;
  paying: boolean;
  disabled: boolean;
}) {
  const isActionable = payment.status === "overdue" || payment.status === "due";

  return (
    <div className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-gray-200">{payment.periodLabel}</p>
          <PaymentStatusBadge status={payment.status} />
        </div>
        <p className="text-xs text-gray-500 mt-0.5">
          Due {formatDate(payment.dueDate)}
          {payment.paidDate && ` · Paid ${formatDate(payment.paidDate)}`}
        </p>
      </div>
      <div className="flex items-center gap-3 ml-4">
        <span className="text-sm font-mono font-semibold text-gray-100 whitespace-nowrap">
          {formatXLM(payment.amount)} XLM
        </span>
        {payment.txHash && (
          <a
            href={`https://stellar.expert/explorer/testnet/tx/${payment.txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-600 hover:text-brand-400 transition-colors"
            aria-label="View transaction"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
        {isTenant && isActionable && (
          <Button size="sm" onClick={() => onPay(payment)} loading={paying} disabled={disabled}>
            Pay Now
          </Button>
        )}
      </div>
    </div>
  );
}
