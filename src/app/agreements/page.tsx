"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, FileText } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Card, Button, AgreementStatusBadge, EmptyState, Spinner } from "@/components/ui";
import { useWalletStore } from "@/store/wallet";
import { getAgreements } from "@/lib/api";
import { formatXLM, formatDate, truncateAddress } from "@/lib/utils";
import type { Agreement } from "@/types";

export default function AgreementsPage() {
  const { address, role } = useWalletStore();
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!address) return;
    getAgreements(address).then((data) => {
      setAgreements(data);
      setLoading(false);
    });
  }, [address]);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-100">Agreements</h1>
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
        ) : agreements.length === 0 ? (
          <EmptyState
            icon={<FileText className="h-10 w-10" />}
            title="No agreements found"
            description="Your rental agreements will appear here."
            action={
              role === "landlord" ? (
                <Link href="/agreements/new">
                  <Button size="sm">
                    <Plus className="h-3.5 w-3.5" />
                    Create Agreement
                  </Button>
                </Link>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {agreements.map((agr) => (
              <AgreementCard key={agr.id} agreement={agr} role={role} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

function AgreementCard({ agreement, role }: { agreement: Agreement; role: string | null }) {
  const counterparty =
    role === "landlord" ? agreement.tenantAddress : agreement.landlordAddress;
  const counterpartyLabel = role === "landlord" ? "Tenant" : "Landlord";

  return (
    <Link href={`/agreements/${agreement.id}`}>
      <Card hover className="h-full">
        <div className="flex items-start justify-between mb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/10">
            <FileText className="h-4 w-4 text-brand-400" />
          </div>
          <AgreementStatusBadge status={agreement.status} />
        </div>
        <div className="space-y-2">
          <div>
            <p className="text-xs text-gray-500">{counterpartyLabel}</p>
            <p className="text-sm font-mono text-gray-300 mt-0.5">{truncateAddress(counterparty)}</p>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-gray-800">
            <div>
              <p className="text-base font-semibold text-gray-100">
                {formatXLM(agreement.rentAmount)} XLM
              </p>
              <p className="text-xs text-gray-500 capitalize">{agreement.paymentInterval}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Started</p>
              <p className="text-xs text-gray-400 mt-0.5">{formatDate(agreement.startDate)}</p>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
