# RentFlow

> Decentralized rent payments and escrow on the Stellar blockchain.

RentFlow is an open-source frontend for a rental escrow platform. Landlords create on-chain rental agreements, tenants pay rent directly through their Stellar wallet, and funds are held in a Soroban smart contract until release conditions are met — no middlemen, no delays, full transparency.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org)
[![Stellar](https://img.shields.io/badge/Stellar-Soroban-7B2FBE)](https://stellar.org)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./docs/CONTRIBUTING.md)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Screenshots](#screenshots)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Documentation](#documentation)
- [Tech Stack](#tech-stack)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

RentFlow removes the friction and opacity from rental payments. Instead of bank transfers, cheques, or third-party payment processors, rent is paid on-chain using XLM (or any Stellar asset). Agreements are encoded in Soroban smart contracts, deposits are held in escrow, and every payment is permanently recorded on the ledger.

The frontend is a clean, dark-mode Next.js application inspired by the design language of Stripe, Vercel, and Linear.

---

## Features

| Feature | Description |
|---|---|
| **Wallet Connection** | Connect/disconnect Freighter wallet, select role (landlord or tenant) |
| **Dashboard** | Overview of active agreements, upcoming payments, overdue alerts |
| **Create Agreement** | Landlords define tenant address, rent amount, interval, start date, and deposit |
| **Tenant View** | View agreement details, pay rent, see full payment history |
| **Payment UI** | Filterable payment list with clear "Pay Now" actions and status badges |
| **Notifications** | Real-time alerts for upcoming payments, overdue warnings, and confirmations |
| **Transaction States** | Pending / success / failure banners with Stellar Explorer links |
| **Responsive Design** | Fully responsive across mobile, tablet, and desktop |

---

## Getting Started

### Prerequisites

- Node.js 18+
- [Freighter wallet](https://freighter.app) browser extension
- A Stellar testnet account (get one at [Stellar Laboratory](https://laboratory.stellar.org))

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/RentFlow-Frontend.git
cd RentFlow-Frontend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

| Variable | Description | Default |
|---|---|---|
| `NEXT_PUBLIC_STELLAR_NETWORK` | `testnet` or `mainnet` | `testnet` |
| `NEXT_PUBLIC_STELLAR_HORIZON_URL` | Horizon API endpoint | Testnet URL |
| `NEXT_PUBLIC_ESCROW_CONTRACT_ID` | Deployed Soroban contract address | — |
| `NEXT_PUBLIC_APP_URL` | Public URL of the app | `http://localhost:3000` |

---

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── dashboard/          # Main dashboard
│   ├── agreements/         # Agreement list, detail, and creation
│   │   ├── [id]/           # Agreement detail (landlord + tenant view)
│   │   └── new/            # Create agreement form
│   ├── payments/           # Payment list with filters
│   ├── notifications/      # Notification center
│   ├── layout.tsx          # Root layout with toast provider
│   └── globals.css         # Global styles
├── components/
│   ├── ui/                 # Reusable design system components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Modal.tsx
│   │   ├── Spinner.tsx
│   │   ├── TxStatusBanner.tsx
│   │   └── EmptyState.tsx
│   ├── layout/             # App shell components
│   │   ├── Navbar.tsx
│   │   └── Layout.tsx
│   └── wallet/             # Wallet-specific components
│       └── WalletConnect.tsx
├── lib/
│   ├── api.ts              # API integration layer (swap for real contract calls)
│   ├── freighter.ts        # Freighter wallet helpers
│   ├── mock-data.ts        # Development mock data
│   └── utils.ts            # Shared utilities
├── store/
│   └── wallet.ts           # Zustand wallet state
└── types/
    └── index.ts            # Shared TypeScript types
```

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for a full architectural overview.

---

## Documentation

| Document | Description |
|---|---|
| [ARCHITECTURE.md](./docs/ARCHITECTURE.md) | System design, data flow, and component architecture |
| [CONTRIBUTING.md](./docs/CONTRIBUTING.md) | How to contribute — setup, conventions, PR process |
| [WALLET_INTEGRATION.md](./docs/WALLET_INTEGRATION.md) | Freighter integration guide and Soroban contract wiring |
| [DEPLOYMENT.md](./docs/DEPLOYMENT.md) | Deploying to Vercel, environment setup, and production checklist |
| [CHANGELOG.md](./docs/CHANGELOG.md) | Version history and release notes |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 14](https://nextjs.org) (App Router) |
| Language | TypeScript |
| Styling | [Tailwind CSS](https://tailwindcss.com) |
| Wallet | [Freighter API](https://freighter.app) |
| Blockchain | [Stellar](https://stellar.org) / [Soroban](https://soroban.stellar.org) |
| State | [Zustand](https://zustand-demo.pmnd.rs) |
| Toasts | [react-hot-toast](https://react-hot-toast.com) |
| Icons | [Lucide React](https://lucide.dev) |
| Date utils | [date-fns](https://date-fns.org) |

---

## Roadmap

- [ ] Soroban escrow contract integration (replace mock API)
- [ ] Multi-asset support (USDC, custom Stellar assets)
- [ ] Deposit release workflow
- [ ] Dispute resolution UI
- [ ] Email/push notification integration
- [ ] Landlord analytics dashboard
- [ ] Mobile app (React Native)
- [ ] Multi-language support

---

## Contributing

Contributions are welcome and appreciated. Please read [CONTRIBUTING.md](./docs/CONTRIBUTING.md) before opening a pull request.

For bugs and feature requests, [open an issue](https://github.com/your-org/RentFlow-Frontend/issues).

---

## License

MIT © RentFlow Contributors. See [LICENSE](./LICENSE) for details.
