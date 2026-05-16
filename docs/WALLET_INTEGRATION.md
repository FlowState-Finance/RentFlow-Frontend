# Wallet Integration Guide

This document covers the Freighter wallet integration and how to wire up real Soroban smart contract calls to replace the mock API.

---

## Table of Contents

- [Freighter Overview](#freighter-overview)
- [Current Integration](#current-integration)
- [Connecting a Wallet](#connecting-a-wallet)
- [Signing Transactions](#signing-transactions)
- [Replacing Mock Data with Contract Calls](#replacing-mock-data-with-contract-calls)
- [Contract Interface (Expected)](#contract-interface-expected)
- [Error Handling](#error-handling)
- [Testing on Testnet](#testing-on-testnet)

---

## Freighter Overview

[Freighter](https://freighter.app) is a browser extension wallet for the Stellar network. It exposes a JavaScript API (`@stellar/freighter-api`) that allows web apps to:

- Request the user's public key
- Ask the user to sign a transaction XDR
- Query the current network (testnet / mainnet)

Freighter **never exposes the private key** to the application. All signing happens inside the extension.

---

## Current Integration

The integration is split across three files:

```
src/lib/freighter.ts      ← Low-level Freighter API wrappers
src/store/wallet.ts       ← Zustand store that manages wallet state
src/components/wallet/
  WalletConnect.tsx       ← UI component that drives the store
```

### `lib/freighter.ts`

```typescript
import { getAddress, isConnected, signTransaction, getNetwork } from "@stellar/freighter-api";

// Check if Freighter is installed
export async function checkFreighterInstalled(): Promise<boolean>

// Connect and return address + network
export async function connectFreighter(): Promise<{ address: string; network: string }>

// Sign a transaction XDR and return the signed XDR
export async function signTx(xdr: string, network: string): Promise<string>
```

### `store/wallet.ts`

```typescript
const { address, role, isConnected, connect, disconnect, setRole } = useWalletStore();
```

State is persisted to `localStorage` so the wallet stays connected across page refreshes.

---

## Connecting a Wallet

```typescript
import { useWalletStore } from "@/store/wallet";

function MyComponent() {
  const { connect, isConnecting } = useWalletStore();

  const handleConnect = async () => {
    try {
      await connect(); // triggers Freighter popup
    } catch (err) {
      // "Freighter is not installed" or user rejected
      console.error(err.message);
    }
  };
}
```

The `connect()` action:
1. Calls `connectFreighter()` from `lib/freighter.ts`
2. Freighter extension prompts the user to approve the connection
3. Returns the public key and network
4. Stores them in Zustand + localStorage

---

## Signing Transactions

When a tenant pays rent, the flow is:

```typescript
import { signTx } from "@/lib/freighter";
import { useWalletStore } from "@/store/wallet";

async function payRent(paymentId: string, amount: number) {
  const { address, network } = useWalletStore.getState();

  // 1. Build the transaction XDR (Soroban contract call)
  const xdr = await buildPaymentXdr({
    contractId: process.env.NEXT_PUBLIC_ESCROW_CONTRACT_ID,
    paymentId,
    amount,
    sender: address,
    network,
  });

  // 2. Ask Freighter to sign it
  const signedXdr = await signTx(xdr, network);

  // 3. Submit to Stellar network
  const result = await submitToHorizon(signedXdr, network);
  return result.hash;
}
```

---

## Replacing Mock Data with Contract Calls

All data fetching is centralized in `src/lib/api.ts`. To integrate real contracts, replace the function bodies. The TypeScript signatures stay the same — pages and components don't need to change.

### Example: `getAgreements`

**Current (mock):**
```typescript
export async function getAgreements(address: string): Promise<Agreement[]> {
  await delay(600);
  return mockAgreements.filter(
    (a) => a.landlordAddress === address || a.tenantAddress === address
  );
}
```

**Future (Soroban):**
```typescript
import { Contract, Networks, rpc } from "@stellar/stellar-sdk";

const server = new rpc.Server(process.env.NEXT_PUBLIC_STELLAR_HORIZON_URL!);

export async function getAgreements(address: string): Promise<Agreement[]> {
  const contract = new Contract(process.env.NEXT_PUBLIC_ESCROW_CONTRACT_ID!);
  const result = await server.simulateTransaction(
    contract.call("get_agreements_for_address", address)
  );
  return parseAgreementsFromScVal(result.result?.retval);
}
```

### Example: `submitPayment`

**Current (mock):**
```typescript
export async function submitPayment(paymentId: string, signedXdr: string) {
  await delay(2000);
  // ... update mock data
  return { txHash: "mock_hash" };
}
```

**Future (Soroban):**
```typescript
export async function submitPayment(paymentId: string, signedXdr: string) {
  const tx = TransactionBuilder.fromXDR(signedXdr, Networks.TESTNET);
  const response = await server.sendTransaction(tx);
  if (response.status === "ERROR") throw new Error(response.errorResult?.toString());
  // Poll for confirmation
  const confirmed = await pollTransaction(response.hash);
  return { txHash: confirmed.hash };
}
```

---

## Contract Interface (Expected)

The Soroban escrow contract is expected to expose these functions. Adjust `api.ts` to match your actual contract ABI.

```rust
// Expected Soroban contract interface (Rust pseudocode)

fn create_agreement(
    landlord: Address,
    tenant: Address,
    rent_amount: i128,
    interval: Symbol,   // "monthly" | "weekly" | "quarterly"
    start_date: u64,    // Unix timestamp
    deposit: i128,
) -> AgreementId

fn pay_rent(agreement_id: Symbol, period: Symbol) -> ()

fn get_agreements_for_address(address: Address) -> Vec<Agreement>

fn get_payments(agreement_id: Symbol) -> Vec<Payment>

fn release_deposit(agreement_id: Symbol) -> ()
```

---

## Error Handling

Freighter errors to handle:

| Error message | Cause | Handling |
|---|---|---|
| `"Freighter is not installed"` | Extension not present | Show install prompt with link to freighter.app |
| `"User declined access"` | User rejected connection | Show dismissible error toast |
| `"Transaction rejected"` | User rejected signing | Show error, allow retry |
| `"Network mismatch"` | App on testnet, wallet on mainnet | Show network warning |

All errors from `lib/freighter.ts` are thrown as standard `Error` objects and caught in the UI layer with `toast.error()`.

---

## Testing on Testnet

1. Install [Freighter](https://freighter.app) and create a testnet account
2. Fund it at [Stellar Laboratory Friendbot](https://laboratory.stellar.org/#account-creator?network=test)
3. Set `NEXT_PUBLIC_STELLAR_NETWORK=testnet` in `.env.local`
4. Connect your wallet in the app — you'll see your testnet address
5. Use the mock data to explore the UI without a deployed contract

To test with a real contract:
1. Deploy the escrow contract to testnet (see the contract repo)
2. Set `NEXT_PUBLIC_ESCROW_CONTRACT_ID` in `.env.local`
3. Replace the mock functions in `lib/api.ts` with real contract calls
