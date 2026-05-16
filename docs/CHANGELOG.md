# Changelog

All notable changes to RentFlow will be documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/). This project uses [Semantic Versioning](https://semver.org/).

---

## [Unreleased]

### Planned
- Soroban escrow contract integration
- Multi-asset support (USDC, custom Stellar assets)
- Deposit release workflow
- Dispute resolution UI

---

## [0.1.0] — 2026-05-16

### Added
- Initial project scaffold with Next.js 14 App Router
- Freighter wallet connection with role selection (landlord / tenant)
- Dashboard with stats, active agreements, and payment alerts
- Agreement list and detail pages
- Create agreement form (landlord only) with validation
- Tenant rent payment flow with transaction state UI
- Payments page with filter tabs (all / overdue / due / upcoming / paid)
- Notifications center with read/unread state
- Reusable UI component library (Button, Card, Badge, Input, Select, Modal, Spinner, TxStatusBanner, EmptyState)
- Mock data and API layer ready for Soroban contract swap-in
- Zustand wallet store with localStorage persistence
- Full TypeScript types for all domain models
- Dark-mode design system (Tailwind CSS)
- Responsive layout across mobile, tablet, and desktop
- Toast notifications via react-hot-toast
- Stellar Explorer links on confirmed transactions
- Project documentation (README, ARCHITECTURE, CONTRIBUTING, WALLET_INTEGRATION, DEPLOYMENT)

[Unreleased]: https://github.com/your-org/RentFlow-Frontend/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/your-org/RentFlow-Frontend/releases/tag/v0.1.0
