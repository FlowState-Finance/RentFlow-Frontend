# Deployment Guide

This guide covers deploying RentFlow to production on Vercel (recommended) and other platforms.

---

## Table of Contents

- [Vercel (Recommended)](#vercel-recommended)
- [Other Platforms](#other-platforms)
- [Environment Variables](#environment-variables)
- [Production Checklist](#production-checklist)
- [Custom Domain](#custom-domain)

---

## Vercel (Recommended)

Vercel is the easiest deployment target for Next.js apps.

### One-click deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-org/RentFlow-Frontend)

### Manual deploy

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy (follow prompts)
vercel

# Deploy to production
vercel --prod
```

### GitHub integration

1. Push your fork to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import your repository
4. Add environment variables (see below)
5. Click **Deploy**

Vercel will automatically deploy on every push to `main` and create preview deployments for pull requests.

---

## Other Platforms

### Netlify

```bash
npm run build
# Deploy the `.next` directory
# Set build command: npm run build
# Set publish directory: .next
```

Note: Netlify requires the `@netlify/plugin-nextjs` plugin for full App Router support.

### Docker

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

Add `output: "standalone"` to `next.config.js` for Docker builds.

### Self-hosted (Node.js)

```bash
npm run build
npm start
# Runs on port 3000 by default
```

Use a reverse proxy (nginx, Caddy) in front of the Node.js process.

---

## Environment Variables

Set these in your deployment platform's environment variable settings. **Never commit `.env.local` to git.**

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_STELLAR_NETWORK` | Yes | `testnet` or `mainnet` |
| `NEXT_PUBLIC_STELLAR_HORIZON_URL` | Yes | Horizon API URL |
| `NEXT_PUBLIC_ESCROW_CONTRACT_ID` | Yes (production) | Deployed Soroban contract address |
| `NEXT_PUBLIC_APP_URL` | Yes | Full public URL, e.g. `https://rentflow.app` |

**Horizon URLs:**
- Testnet: `https://horizon-testnet.stellar.org`
- Mainnet: `https://horizon.stellar.org`

---

## Production Checklist

Before going live, verify:

**Stellar / Contract**
- [ ] Escrow contract deployed to mainnet
- [ ] `NEXT_PUBLIC_ESCROW_CONTRACT_ID` set to mainnet contract address
- [ ] `NEXT_PUBLIC_STELLAR_NETWORK` set to `mainnet`
- [ ] `NEXT_PUBLIC_STELLAR_HORIZON_URL` set to mainnet Horizon URL
- [ ] Contract audited (do not deploy unaudited contracts handling real funds)

**App**
- [ ] `NEXT_PUBLIC_APP_URL` set to production domain
- [ ] `npm run build` completes without errors
- [ ] `npm run type-check` passes
- [ ] `npm run lint` passes
- [ ] No `console.log` statements in production code
- [ ] Mock data removed from `lib/api.ts` (replaced with real contract calls)

**Security**
- [ ] No secrets in client-side code (all `NEXT_PUBLIC_` vars are public)
- [ ] CSP headers configured (via `next.config.js` or platform settings)
- [ ] HTTPS enforced

**UX**
- [ ] Tested with real Freighter wallet on mainnet
- [ ] Error states tested (wallet not installed, transaction rejected, network error)
- [ ] Responsive layout verified on mobile

---

## Custom Domain

On Vercel:
1. Go to your project → **Settings** → **Domains**
2. Add your domain
3. Update DNS records as instructed
4. Update `NEXT_PUBLIC_APP_URL` to your domain

SSL is provisioned automatically by Vercel.
