"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, TrendingUp, AlertTriangle, Plus, ArrowRight } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardHeader, CardTitle, Button, AgreementStatusBadge, PaymentStatusBadge, EmptyState, Spinner } from "@/components/ui";
import { useWalletStore } from "@/store/wallet";
import { getAgreements, getAllPaymentsForAddress, getNotifications } from "@/lib/api";
import { formatXLM, formatDate, formatRelativeDate, truncateAddress } from "@/lib/utils";
import type { Agreement, Payment, Notification } from "@/types";

export default function DashboardPage() {
  const { address, role, isConnected } = useWalletStore();
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!address) return;
    Promise.all([
      getAgreements(address),
      getAllPaymentsForAddress(address),
      getNotifications(address),
    ]).then(([agrs, pays, notifs]) => {
      setAgreements(agrs);
      setPayments(pays);
      setNotifications(notifs);
      setLoading(false);
    });
  }, [address]);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeAgreements = agreements.filter((a) => a.status === "active");
  const overduePayments = payments.filter((p) => p.status === "overdue");
  const upcomingPayments = payments.filter((p) => p.status === "due" || p.status === "upcoming");
  const totalRent = activeAgreements.reduce((sum, a) => sum + a.rentAmount, 0);

  if (!isConnected) {
    return (
      <Layout>
        <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600/10 text-brand-400">
            <FileText className="h-8 w-8" />
          </div>
          <h1 className="text-xl font-semibold text-gray-100">Connect your wallet</h1>
          <p className="mt-2 max-w-sm text-sm text-gray-500">
            Connect your Freighter wallet to view your rental agreements and payments.
          </p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout unreadCount={unreadCount}>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-100">Dashboard</h1>
            <p className="mt-0.5 text-sm text-gray-500 font-mono">{truncateAddress(address!, 8)}</p>
          </div>
          {role === "landlord" && (
            <Link href="/agreements/new">
              <Button size="sm">
                <Plus className="h-3.5 w-3.5" />
                New Agreement
              </Button>
            </Link>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" className="text-brand-500" />
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <StatCard
                label="Active Agreements"
                value={activeAgreements.length}
                icon={<FileText className="h-4 w-4" />}
                color="brand"
              />
              <StatCard
                label="Monthly Rent"
                value={`${formatXLM(totalRent)} XLM`}
                icon={<TrendingUp className="h-4 w-4" />}
                color="emerald"
              />
              <StatCard
                label="Upcoming Payments"
                value={upcomingPayments.length}
                icon={<TrendingUp className="h-4 w-4" />}
                color="amber"
              />
              <StatCard
                label="Overdue"
                value={overduePayments.length}
                icon={<AlertTriangle className="h-4 w-4" />}
                color={overduePayments.length > 0 ? "red" : "gray"}
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Active Agreements */}
              <Card>
                <CardHeader>
                  <CardTitle>Active Agreements</CardTitle>
                  <Link href="/agreements" className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
                    View all <ArrowRight className="h-3 w-3" />
                  </Link>
                </CardHeader>
                {activeAgreements.length === 0 ? (
                  <EmptyState
                    title="No active agreements"
                    description={role === "landlord" ? "Create your first agreement to get started." : "No agreements found for your address."}
                    action={role === "landlord" ? <Link href="/agreements/new"><Button size="sm" variant="outline"><Plus className="h-3.5 w-3.5" />Create Agreement</Button></Link> : undefined}
                  />
                ) : (
                  <div className="space-y-3">
                    {activeAgreements.slice(0, 4).map((agr) => (
                      <AgreementRow key={agr.id} agreement={agr} role={role} />
                    ))}
                  </div>
                )}
              </Card>

              {/* Payments */}
              <Card>
                <CardHeader>
                  <CardTitle>Upcoming & Overdue</CardTitle>
                  <Link href="/payments" className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
                    View all <ArrowRight className="h-3 w-3" />
                  </Link>
                </CardHeader>
                {overduePayments.length === 0 && upcomingPayments.length === 0 ? (
                  <EmptyState title="All payments up to date" description="No upcoming or overdue payments." />
                ) : (
                  <div className="space-y-3">
                    {[...overduePayments, ...upcomingPayments].slice(0, 5).map((pay) => (
                      <PaymentRow key={pay.id} payment={pay} />
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: "brand" | "emerald" | "amber" | "red" | "gray";
}) {
  const colors = {
    brand: "text-brand-400 bg-brand-500/10",
    emerald: "text-emerald-400 bg-emerald-500/10",
    amber: "text-amber-400 bg-amber-500/10",
    red: "text-red-400 bg-red-500/10",
    gray: "text-gray-400 bg-gray-500/10",
  };
  return (
    <Card className="flex flex-col gap-3">
      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-lg font-semibold text-gray-100">{value}</p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
    </Card>
  );
}

function AgreementRow({ agreement, role }: { agreement: Agreement; role: string | null }) {
  const counterparty =
    role === "landlord" ? agreement.tenantAddress : agreement.landlordAddress;
  return (
    <Link href={`/agreements/${agreement.id}`}>
      <div className="flex items-center justify-between rounded-lg p-3 hover:bg-gray-800/60 transition-colors cursor-pointer">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-200 font-mono truncate">
            {truncateAddress(counterparty)}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            {formatXLM(agreement.rentAmount)} XLM / {agreement.paymentInterval}
          </p>
        </div>
        <AgreementStatusBadge status={agreement.status} />
      </div>
    </Link>
  );
}

function PaymentRow({ payment }: { payment: Payment }) {
  return (
    <div className="flex items-center justify-between rounded-lg p-3">
      <div>
        <p className="text-sm font-medium text-gray-200">{payment.periodLabel}</p>
        <p className="text-xs text-gray-500 mt-0.5">Due {formatDate(payment.dueDate)}</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm font-mono text-gray-300">{formatXLM(payment.amount)} XLM</span>
        <PaymentStatusBadge status={payment.status} />
      </div>
    </div>
  );
}
