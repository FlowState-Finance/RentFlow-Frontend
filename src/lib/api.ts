/**
 * API integration layer.
 * Currently uses mock data. Replace with real Soroban contract calls
 * by swapping the implementations below.
 */
import type { Agreement, Payment, Notification, CreateAgreementInput } from "@/types";
import {
  mockAgreements,
  mockPayments,
  mockNotifications,
} from "@/lib/mock-data";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ─── Agreements ──────────────────────────────────────────────────────────────

export async function getAgreements(address: string): Promise<Agreement[]> {
  await delay(600);
  return mockAgreements.filter(
    (a) => a.landlordAddress === address || a.tenantAddress === address
  );
}

export async function getAgreementById(id: string): Promise<Agreement | null> {
  await delay(300);
  return mockAgreements.find((a) => a.id === id) ?? null;
}

export async function createAgreement(
  input: CreateAgreementInput,
  landlordAddress: string
): Promise<Agreement> {
  await delay(1500); // simulate contract call
  const agreement: Agreement = {
    id: `agr_${Date.now()}`,
    landlordAddress,
    tenantAddress: input.tenantAddress,
    rentAmount: parseFloat(input.rentAmount),
    paymentInterval: input.paymentInterval,
    startDate: input.startDate,
    status: "pending",
    depositAmount: parseFloat(input.depositAmount),
    depositPaid: false,
    createdAt: new Date().toISOString(),
  };
  mockAgreements.push(agreement);
  return agreement;
}

// ─── Payments ─────────────────────────────────────────────────────────────────

export async function getPayments(agreementId: string): Promise<Payment[]> {
  await delay(400);
  return mockPayments.filter((p) => p.agreementId === agreementId);
}

export async function getAllPaymentsForAddress(address: string): Promise<Payment[]> {
  await delay(600);
  const agreementIds = mockAgreements
    .filter((a) => a.landlordAddress === address || a.tenantAddress === address)
    .map((a) => a.id);
  return mockPayments.filter((p) => agreementIds.includes(p.agreementId));
}

export async function submitPayment(
  paymentId: string,
  _signedXdr: string
): Promise<{ txHash: string }> {
  await delay(2000); // simulate blockchain confirmation
  const payment = mockPayments.find((p) => p.id === paymentId);
  if (!payment) throw new Error("Payment not found");
  const txHash = Array.from({ length: 64 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join("");
  payment.status = "paid";
  payment.paidDate = new Date().toISOString();
  payment.txHash = txHash;
  return { txHash };
}

// ─── Notifications ────────────────────────────────────────────────────────────

export async function getNotifications(address: string): Promise<Notification[]> {
  await delay(300);
  // In production, filter by address
  void address;
  return [...mockNotifications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function markNotificationRead(id: string): Promise<void> {
  await delay(100);
  const notif = mockNotifications.find((n) => n.id === id);
  if (notif) notif.read = true;
}

export async function markAllNotificationsRead(address: string): Promise<void> {
  await delay(200);
  void address;
  mockNotifications.forEach((n) => (n.read = true));
}
