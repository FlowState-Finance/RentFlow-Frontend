export type UserRole = "landlord" | "tenant" | null;

export type AgreementStatus = "active" | "pending" | "completed" | "cancelled";

export type PaymentStatus = "paid" | "due" | "overdue" | "upcoming";

export type TxStatus = "idle" | "pending" | "success" | "error";

export interface WalletState {
  address: string | null;
  role: UserRole;
  isConnected: boolean;
  isConnecting: boolean;
  network: "testnet" | "mainnet";
}

export interface Agreement {
  id: string;
  landlordAddress: string;
  tenantAddress: string;
  rentAmount: number; // in XLM
  paymentInterval: "weekly" | "monthly" | "quarterly";
  startDate: string; // ISO date
  endDate?: string;
  status: AgreementStatus;
  depositAmount: number;
  depositPaid: boolean;
  contractId?: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  agreementId: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: PaymentStatus;
  txHash?: string;
  periodLabel: string; // e.g. "May 2025"
}

export interface Notification {
  id: string;
  type: "upcoming" | "overdue" | "paid" | "agreement" | "system";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  agreementId?: string;
  paymentId?: string;
}

export interface CreateAgreementInput {
  tenantAddress: string;
  rentAmount: string;
  paymentInterval: Agreement["paymentInterval"];
  startDate: string;
  depositAmount: string;
}
