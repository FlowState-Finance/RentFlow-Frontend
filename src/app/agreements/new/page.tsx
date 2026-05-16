"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Layout } from "@/components/layout/Layout";
import { Card, Button, Input, Select, TxStatusBanner } from "@/components/ui";
import { useWalletStore } from "@/store/wallet";
import { createAgreement } from "@/lib/api";
import { isStellarAddress } from "@/lib/utils";
import type { CreateAgreementInput, TxStatus } from "@/types";

const INTERVAL_OPTIONS = [
  { value: "monthly", label: "Monthly" },
  { value: "weekly", label: "Weekly" },
  { value: "quarterly", label: "Quarterly" },
];

const INITIAL: CreateAgreementInput = {
  tenantAddress: "",
  rentAmount: "",
  paymentInterval: "monthly",
  startDate: "",
  depositAmount: "",
};

export default function NewAgreementPage() {
  const router = useRouter();
  const { address, role } = useWalletStore();
  const [form, setForm] = useState<CreateAgreementInput>(INITIAL);
  const [errors, setErrors] = useState<Partial<CreateAgreementInput>>({});
  const [txStatus, setTxStatus] = useState<TxStatus>("idle");
  const [createdId, setCreatedId] = useState<string | null>(null);

  if (role !== "landlord") {
    return (
      <Layout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-gray-500">Only landlords can create agreements.</p>
        </div>
      </Layout>
    );
  }

  const validate = (): boolean => {
    const errs: Partial<CreateAgreementInput> = {};
    if (!isStellarAddress(form.tenantAddress)) errs.tenantAddress = "Invalid Stellar address";
    if (!form.rentAmount || isNaN(Number(form.rentAmount)) || Number(form.rentAmount) <= 0)
      errs.rentAmount = "Enter a valid amount";
    if (!form.depositAmount || isNaN(Number(form.depositAmount)) || Number(form.depositAmount) <= 0)
      errs.depositAmount = "Enter a valid amount";
    if (!form.startDate) errs.startDate = "Select a start date";
    if (form.tenantAddress === address) errs.tenantAddress = "Cannot create agreement with yourself";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !address) return;
    setTxStatus("pending");
    try {
      const agreement = await createAgreement(form, address);
      setTxStatus("success");
      setCreatedId(agreement.id);
      toast.success("Agreement created successfully");
    } catch (err: unknown) {
      setTxStatus("error");
      toast.error(err instanceof Error ? err.message : "Failed to create agreement");
    }
  };

  const set = (field: keyof CreateAgreementInput) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => setForm((f) => ({ ...f, [field]: e.target.value }));

  if (createdId) {
    return (
      <Layout>
        <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10">
            <CheckCircle className="h-8 w-8 text-emerald-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-100">Agreement Created</h2>
          <p className="mt-2 text-sm text-gray-500">
            The agreement has been created and is awaiting the tenant&apos;s deposit.
          </p>
          <div className="mt-6 flex gap-3">
            <Link href={`/agreements/${createdId}`}>
              <Button>View Agreement</Button>
            </Link>
            <Link href="/agreements">
              <Button variant="outline">All Agreements</Button>
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-xl space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/agreements">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-xl font-semibold text-gray-100">New Agreement</h1>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Tenant Stellar Address"
              placeholder="G..."
              value={form.tenantAddress}
              onChange={set("tenantAddress")}
              error={errors.tenantAddress}
              hint="The tenant's public Stellar address"
              className="font-mono"
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Rent Amount"
                type="number"
                min="0"
                step="0.01"
                placeholder="500"
                value={form.rentAmount}
                onChange={set("rentAmount")}
                error={errors.rentAmount}
                suffix="XLM"
              />
              <Input
                label="Security Deposit"
                type="number"
                min="0"
                step="0.01"
                placeholder="1000"
                value={form.depositAmount}
                onChange={set("depositAmount")}
                error={errors.depositAmount}
                suffix="XLM"
              />
            </div>

            <Select
              label="Payment Interval"
              options={INTERVAL_OPTIONS}
              value={form.paymentInterval}
              onChange={set("paymentInterval")}
            />

            <Input
              label="Start Date"
              type="date"
              value={form.startDate}
              onChange={set("startDate")}
              error={errors.startDate}
            />

            {txStatus !== "idle" && (
              <TxStatusBanner status={txStatus} />
            )}

            <Button
              type="submit"
              fullWidth
              loading={txStatus === "pending"}
              disabled={txStatus === "pending"}
            >
              Create Agreement
            </Button>
          </form>
        </Card>

        <p className="text-center text-xs text-gray-600">
          Creating an agreement will deploy a Soroban escrow contract on the Stellar network.
        </p>
      </div>
    </Layout>
  );
}
