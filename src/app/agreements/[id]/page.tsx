"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Copy } from "lucide-react";
import toast from "react-hot-toast";
import { Layout } from "@/components/layout/Layout";
import {
  Card, CardHeader, CardTitle, Button, Badge,
  AgreementStatusBadge, PaymentStatusBadge, TxStatusBanner, Spinner, EmptyState,
} from "@/components/ui";
import { useWalletStore } from "@/store/wallet";
import { getAgreementById, getPayments, submitPayment } from "@/lib/api";
import { formatXLM, formatDate, formatRelativeDate, truncateAddress } from "@/lib/utils";
import type { Agreement, Payment, TxStatus } from "@/types";

export default function AgreementDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { address } = useWalletStore();
  const [agreement, setAgreement] = useState<Agreement | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [txStatus, setTxStatus] = useState<TxStatus>("idle");
  const [txHash, setTxHash] = useState<string | undefined>();

  useEffect(() => {
    Promise.all([getAgreementById(id), getPayments(id)]).then(([agr, pays]) => {
      setAgreement(agr);
      setPayments(pays);
      setLoading(false);
    });
  }, [id]);

  const isTenant = agreement?.tenantAddress === address;
  const isLandlord = agreement?.landlordAddress === address;

  const handlePay = async (payment: Payment) => {
    setPayingId(payment.id);
    setTxStatus("pending");
    try {
      // In production: build XDR, sign with Freighter, then submit
      const { txHash: hash } = await submitPayment(payment.id, "mock_signed_xdr");
      setTxHash(hash);
      setTxStatus("success");
      toast.success("Payment confirmed!");
      // Refresh payments
      const updated = await getPayments(id);
      setPayments(updated);
    } catch (err: unknown) {
      setTxStatus("error");
      toast.error(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setPayingId(null);
    }
  };

  const copyAddress = (addr: string) => {
    navigator.clipboard.writeText(addr);
    toast.success("Address copied");
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center py-20">
          <Spinner size="lg" className="text-brand-500" />
        </div>
      </Layout>
    );
  }

  if (!agreement) {
    return (
      <Layout>
        <EmptyState title="Agreement not found" description="This agreement does not exist or you don't have access." />
      </Layout>
    );
  }

  const actionablePayments = payments.filter((p) => p.status === "overdue" || p.status === "due");
  const historyPayments = payments.filter((p) => p.status === "paid");

  return (
    <Layout>
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Link href="/agreements">
            <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /></Button>
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold text-gray-100 truncate">Agreement #{agreement.id}</h1>
              <AgreementStatusBadge status={agreement.status} />
            </div>
            <p className="text-xs text-gray-500 mt-0.5">Created {formatRelativeDate(agreement.createdAt)}</p>
          </div>
        </div>

        {/* Tx status */}
        {txStatus !== "idle" && (
          <TxStatusBanner status={txStatus} txHash={txHash} />
        )}

        {/* Details */}
        <Card>
          <CardHeader>
            <CardTitle>Agreement Details</CardTitle>
            {agreement.contractId && (
              <a
                href={`https://stellar.expert/explorer/testnet/contract/${agreement.contractId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300"
              >
                Contract <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </CardHeader>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <DetailItem label="Rent Amount" value={`${formatXLM(agreement.rentAmount)} XLM`} mono />
            <DetailItem label="Interval" value={agreement.paymentInterval} className="capitalize" />
            <DetailItem label="Start Date" value={formatDate(agreement.startDate)} />
            <DetailItem
              label="Deposit"
              value={`${formatXLM(agreement.depositAmount)} XLM`}
              mono
              suffix={
                <Badge variant={agreement.depositPaid ? "success" : "warning"}>
                  {agreement.depositPaid ? "Paid" : "Pending"}
                </Badge>
              }
            />
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs text-gray-500 mb-1">Landlord</p>
              <button
                onClick={() => copyAddress(agreement.landlordAddress)}
                className="flex items-center gap-1 text-xs font-mono text-gray-300 hover:text-gray-100 transition-colors"
              >
                {truncateAddress(agreement.landlordAddress)}
                <Copy className="h-3 w-3 text-gray-600" />
              </button>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs text-gray-500 mb-1">Tenant</p>
              <button
                onClick={() => copyAddress(agreement.tenantAddress)}
                className="flex items-center gap-1 text-xs font-mono text-gray-300 hover:text-gray-100 transition-colors"
              >
                {truncateAddress(agreement.tenantAddress)}
                <Copy className="h-3 w-3 text-gray-600" />
              </button>
            </div>
          </div>
        </Card>

        {/* Actionable payments (tenant only) */}
        {isTenant && actionablePayments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Payments Due</CardTitle>
            </CardHeader>
            <div className="space-y-3">
              {actionablePayments.map((pay) => (
                <div key={pay.id} className="flex items-center justify-between rounded-lg border border-gray-800 p-4">
                  <div>
                    <p className="text-sm font-medium text-gray-200">{pay.periodLabel}</p>
                    <p className="text-xs text-gray-500 mt-0.5">Due {formatDate(pay.dueDate)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono font-semibold text-gray-100">
                      {formatXLM(pay.amount)} XLM
                    </span>
                    <PaymentStatusBadge status={pay.status} />
                    <Button
                      size="sm"
                      onClick={() => handlePay(pay)}
                      loading={payingId === pay.id}
                      disabled={!!payingId}
                    >
                      Pay Now
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Payment history */}
        <Card>
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
          </CardHeader>
          {historyPayments.length === 0 ? (
            <EmptyState title="No payments yet" description="Completed payments will appear here." />
          ) : (
            <div className="space-y-2">
              {historyPayments.map((pay) => (
                <div key={pay.id} className="flex items-center justify-between py-3 border-b border-gray-800/60 last:border-0">
                  <div>
                    <p className="text-sm text-gray-300">{pay.periodLabel}</p>
                    <p className="text-xs text-gray-600 mt-0.5">Paid {pay.paidDate ? formatDate(pay.paidDate) : "—"}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono text-gray-400">{formatXLM(pay.amount)} XLM</span>
                    {pay.txHash && (
                      <a
                        href={`https://stellar.expert/explorer/testnet/tx/${pay.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1"
                      >
                        Tx <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <PaymentStatusBadge status={pay.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Landlord: upcoming payments */}
        {isLandlord && (
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Payments</CardTitle>
            </CardHeader>
            {payments.filter((p) => p.status === "upcoming").length === 0 ? (
              <EmptyState title="No upcoming payments" />
            ) : (
              <div className="space-y-2">
                {payments.filter((p) => p.status === "upcoming").map((pay) => (
                  <div key={pay.id} className="flex items-center justify-between py-3 border-b border-gray-800/60 last:border-0">
                    <div>
                      <p className="text-sm text-gray-300">{pay.periodLabel}</p>
                      <p className="text-xs text-gray-600 mt-0.5">Due {formatDate(pay.dueDate)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-mono text-gray-400">{formatXLM(pay.amount)} XLM</span>
                      <PaymentStatusBadge status={pay.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}
      </div>
    </Layout>
  );
}

function DetailItem({
  label,
  value,
  mono,
  suffix,
  className,
}: {
  label: string;
  value: string;
  mono?: boolean;
  suffix?: React.ReactNode;
  className?: string;
}) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <div className="flex items-center gap-2 mt-0.5">
        <p className={`text-sm text-gray-200 ${mono ? "font-mono" : ""} ${className ?? ""}`}>{value}</p>
        {suffix}
      </div>
    </div>
  );
}
