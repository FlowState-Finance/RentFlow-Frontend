# Architecture

This document describes the system design, data flow, and component architecture of RentFlow.

---

## Table of Contents

- [Overview](#overview)
- [Tech Decisions](#tech-decisions)
- [Folder Structure](#folder-structure)
- [Data Flow](#data-flow)
- [Component Architecture](#component-architecture)
- [State Management](#state-management)
- [API Layer](#api-layer)
- [Wallet Integration](#wallet-integration)
- [Styling System](#styling-system)

---

## Overview

RentFlow is a **client-side Next.js application** that communicates with the Stellar blockchain via the Freighter browser wallet. There is no traditional backend — all persistent state lives on-chain in Soroban smart contracts. The frontend reads contract state via Horizon (Stellar's REST API) and submits signed transactions through Freighter.

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (Next.js)                   │
│                                                         │
│  ┌──────────┐   ┌──────────┐   ┌─────────────────────┐ │
│  │  Pages   │──▶│  Store   │   │  Freighter Extension│ │
│  │ (App     │   │ (Zustand)│   │  (wallet signer)    │ │
│  │  Router) │   └──────────┘   └──────────┬──────────┘ │
│  └────┬─────┘                             │            │
│       │                                   │            │
│  ┌────▼─────────────────────────────────┐ │            │
│  │           API Layer (lib/api.ts)     │ │            │
│  │  (mock now → Soroban calls later)    │ │            │
│  └────┬─────────────────────────────────┘ │            │
└───────┼───────────────────────────────────┼────────────┘
        │                                   │
        ▼                                   ▼
┌───────────────┐                 ┌─────────────────────┐
│  Horizon API  │                 │  Stellar Network    │
│  (read state) │                 │  (submit signed tx) │
└───────────────┘                 └─────────────────────┘
```

---

## Tech Decisions

### Why Next.js App Router?
- File-based routing maps cleanly to the feature set (dashboard, agreements, payments, notifications)
- Server components allow future SSR of public agreement pages
- Built-in image optimization and font loading

### Why Zustand over Redux/Context?
- Minimal boilerplate for a focused wallet state slice
- `persist` middleware handles localStorage hydration with one line
- Easy to extend without restructuring

### Why no backend?
- All agreement and payment state lives in Soroban contracts — the blockchain is the database
- Reduces operational complexity and attack surface
- Aligns with the decentralized ethos of the project

### Why Tailwind CSS?
- Consistent dark-mode design system without a component library dependency
- Utility classes keep styles co-located with markup
- Easy to enforce design tokens via `tailwind.config.ts`

---

## Folder Structure

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # Root HTML shell, Toaster provider
│   ├── page.tsx            # Redirects / → /dashboard
│   ├── globals.css         # Tailwind directives + base styles
│   ├── dashboard/
│   │   └── page.tsx        # Stats, active agreements, payment alerts
│   ├── agreements/
│   │   ├── page.tsx        # Agreement list (card grid)
│   │   ├── new/
│   │   │   └── page.tsx    # Create agreement form (landlord only)
│   │   └── [id]/
│   │       └── page.tsx    # Agreement detail + pay rent (tenant) + history
│   ├── payments/
│   │   └── page.tsx        # Filterable payment list with Pay Now
│   └── notifications/
│       └── page.tsx        # Notification center with read/unread state
│
├── components/
│   ├── ui/                 # Primitive design system components
│   │   ├── Button.tsx      # Variants: primary, secondary, ghost, danger, outline
│   │   ├── Card.tsx        # Card + CardHeader + CardTitle
│   │   ├── Badge.tsx       # Generic + PaymentStatusBadge + AgreementStatusBadge
│   │   ├── Input.tsx       # Labeled input with error/hint/suffix
│   │   ├── Select.tsx      # Labeled select with options array
│   │   ├── Modal.tsx       # Accessible dialog with backdrop + Escape key
│   │   ├── Spinner.tsx     # Animated loading indicator
│   │   ├── TxStatusBanner.tsx  # Pending/success/error transaction states
│   │   ├── EmptyState.tsx  # Empty list placeholder with optional CTA
│   │   └── index.ts        # Barrel export
│   ├── layout/
│   │   ├── Navbar.tsx      # Sticky top nav with active link + notification dot
│   │   └── Layout.tsx      # Page wrapper (Navbar + main content)
│   └── wallet/
│       └── WalletConnect.tsx  # Connect button + role selector + disconnect menu
│
├── lib/
│   ├── api.ts              # All data fetching — swap mock for contract calls here
│   ├── freighter.ts        # Freighter wallet helpers (connect, sign)
│   ├── mock-data.ts        # Seed data for development
│   └── utils.ts            # cn(), formatXLM(), truncateAddress(), etc.
│
├── store/
│   └── wallet.ts           # Zustand store: address, role, connect/disconnect
│
└── types/
    └── index.ts            # Agreement, Payment, Notification, WalletState, etc.
```

---

## Data Flow

### Wallet Connection

```
User clicks "Connect Wallet"
  → WalletConnect calls useWalletStore.connect()
  → store calls connectFreighter() (lib/freighter.ts)
  → Freighter extension prompts user
  → address + network returned, stored in Zustand + localStorage
  → Role selection modal shown
  → Role stored in Zustand + localStorage
```

### Paying Rent

```
Tenant clicks "Pay Now" on a payment
  → Page calls submitPayment(paymentId, signedXdr)
  → [Production] lib/freighter.ts builds XDR from contract call
  → Freighter extension prompts user to sign
  → Signed XDR submitted to Stellar network via Horizon
  → TxStatusBanner shows pending → success/error
  → Payment list refreshed
```

### Creating an Agreement

```
Landlord fills form → validates inputs
  → createAgreement(input, landlordAddress) called
  → [Production] Soroban contract deployed with escrow parameters
  → Agreement ID returned, user redirected to detail page
  → Tenant notified (off-chain notification or on-chain event)
```

---

## Component Architecture

Components follow a strict layering rule:

```
Pages (app/)
  └── Layout (components/layout/)
        └── Feature components (inline in pages)
              └── UI primitives (components/ui/)
```

- **Pages** own data fetching and page-level state
- **Layout** provides the shell (navbar, padding, max-width)
- **UI primitives** are stateless and accept only props — no data fetching, no store access
- **Wallet components** are the only components that access the Zustand store directly

---

## State Management

The only global state is wallet state. Everything else is local to the page that needs it.

```typescript
// store/wallet.ts
interface WalletStore {
  address: string | null      // Stellar public key
  role: "landlord" | "tenant" | null
  isConnected: boolean
  isConnecting: boolean
  network: "testnet" | "mainnet"
  connect: () => Promise<void>
  disconnect: () => void
  setRole: (role) => void
}
```

State is persisted to `localStorage` via Zustand's `persist` middleware so the wallet stays connected across page refreshes.

---

## API Layer

`src/lib/api.ts` is the single integration point between the UI and the data source. Every function currently returns mock data with a simulated delay. To integrate real Soroban contracts, replace the function bodies — the signatures stay the same.

```typescript
// Current (mock)
export async function getAgreements(address: string): Promise<Agreement[]> {
  await delay(600);
  return mockAgreements.filter(...);
}

// Future (Soroban)
export async function getAgreements(address: string): Promise<Agreement[]> {
  const contract = new Contract(ESCROW_CONTRACT_ID);
  const result = await contract.call("get_agreements", address);
  return parseAgreements(result);
}
```

---

## Wallet Integration

See [WALLET_INTEGRATION.md](./WALLET_INTEGRATION.md) for the full guide.

The integration is split into two files:

- `lib/freighter.ts` — low-level Freighter API wrappers (connect, sign)
- `store/wallet.ts` — Zustand store that calls the wrappers and manages state
- `components/wallet/WalletConnect.tsx` — UI that drives the store

---

## Styling System

Tailwind CSS with a custom `brand` color palette (indigo-based) and dark-mode-first design.

Key design tokens:
- Background: `gray-950` (page), `gray-900` (cards), `gray-800` (hover states)
- Border: `gray-800` (default), `gray-700` (hover)
- Text: `gray-100` (primary), `gray-400` (secondary), `gray-500` (muted)
- Accent: `brand-500` / `brand-600` (indigo)
- Status: `emerald` (success), `amber` (warning), `red` (danger)

All components use the `cn()` utility (clsx + tailwind-merge) for conditional class composition.
