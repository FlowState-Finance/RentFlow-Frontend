# Contributing to RentFlow

Thank you for your interest in contributing. RentFlow is an open-source project and all contributions — code, documentation, bug reports, and ideas — are welcome.

---

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Branching Strategy](#branching-strategy)
- [Commit Conventions](#commit-conventions)
- [Pull Request Process](#pull-request-process)
- [Code Style](#code-style)
- [Testing](#testing)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)

---

## Code of Conduct

This project follows the [Contributor Covenant](https://www.contributor-covenant.org/version/2/1/code_of_conduct/). By participating, you agree to uphold a respectful and inclusive environment. Harassment, discrimination, or abusive behavior will not be tolerated.

---

## Getting Started

### 1. Fork and clone

```bash
# Fork the repo on GitHub, then:
git clone https://github.com/YOUR_USERNAME/RentFlow-Frontend.git
cd RentFlow-Frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment

```bash
cp .env.example .env.local
# Edit .env.local with your testnet values
```

### 4. Start the dev server

```bash
npm run dev
```

### 5. Verify everything works

Open [http://localhost:3000](http://localhost:3000). You should see the dashboard. Connect a Freighter wallet pointed at testnet to explore the full flow.

---

## Development Workflow

1. Check [open issues](https://github.com/your-org/RentFlow-Frontend/issues) for something to work on, or open a new one describing what you want to build.
2. Comment on the issue to let others know you're working on it.
3. Create a branch from `main` (see [Branching Strategy](#branching-strategy)).
4. Make your changes, following the [Code Style](#code-style) guidelines.
5. Run `npm run lint` and `npm run type-check` before pushing.
6. Open a pull request against `main`.

---

## Branching Strategy

| Branch pattern | Purpose |
|---|---|
| `main` | Stable, deployable code |
| `feat/short-description` | New features |
| `fix/short-description` | Bug fixes |
| `docs/short-description` | Documentation only |
| `chore/short-description` | Tooling, deps, config |
| `refactor/short-description` | Code restructuring without behavior change |

Examples:
```
feat/deposit-release-ui
fix/wallet-disconnect-state
docs/wallet-integration-guide
```

---

## Commit Conventions

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <short summary>

[optional body]

[optional footer]
```

**Types:**

| Type | When to use |
|---|---|
| `feat` | A new feature |
| `fix` | A bug fix |
| `docs` | Documentation changes only |
| `style` | Formatting, whitespace (no logic change) |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `test` | Adding or updating tests |
| `chore` | Build process, dependency updates, tooling |

**Examples:**

```
feat(agreements): add deposit release button for landlords
fix(wallet): handle Freighter not installed error gracefully
docs(contributing): add commit convention examples
chore(deps): bump stellar-sdk to 12.1.0
```

Keep the summary under 72 characters. Use the body to explain *why*, not *what*.

---

## Pull Request Process

1. **Title** — follow the commit convention format: `feat(scope): description`
2. **Description** — fill in the PR template:
   - What does this PR do?
   - How was it tested?
   - Screenshots (for UI changes)
   - Any breaking changes?
3. **Size** — keep PRs focused. One feature or fix per PR. Large PRs are hard to review.
4. **Checks** — all CI checks must pass before merging.
5. **Review** — at least one maintainer approval is required.
6. **Merge** — maintainers merge using squash-and-merge to keep history clean.

### PR Template

When you open a PR, use this template:

```markdown
## Summary
<!-- What does this PR do? -->

## Changes
- 
- 

## Testing
<!-- How did you test this? -->

## Screenshots
<!-- For UI changes, include before/after screenshots -->

## Checklist
- [ ] `npm run lint` passes
- [ ] `npm run type-check` passes
- [ ] No new console errors
- [ ] Responsive on mobile
```

---

## Code Style

### TypeScript

- Strict mode is enabled. No `any` without a comment explaining why.
- Prefer `interface` for object shapes, `type` for unions and aliases.
- Export types from `src/types/index.ts` if they're shared across files.

### React

- Functional components only.
- Keep components small and focused. If a component exceeds ~150 lines, consider splitting it.
- Co-locate state with the component that owns it. Only lift state when two siblings need it.
- Use `"use client"` only when necessary (event handlers, browser APIs, hooks).

### Naming

| Thing | Convention | Example |
|---|---|---|
| Components | PascalCase | `PaymentRow` |
| Hooks | camelCase with `use` prefix | `useWalletStore` |
| Utilities | camelCase | `formatXLM` |
| Constants | SCREAMING_SNAKE_CASE | `MOCK_LANDLORD` |
| Files | PascalCase for components, camelCase for libs | `Button.tsx`, `api.ts` |

### Styling

- Use Tailwind utility classes. No inline styles, no CSS modules.
- Use the `cn()` utility for conditional classes.
- Follow the existing color palette — don't introduce new colors without updating `tailwind.config.ts`.
- Dark mode is the only mode. Don't add light mode variants unless it's a tracked feature.

---

## Testing

> Testing infrastructure is not yet set up. This is a good first contribution!

When adding tests, use **Vitest** + **React Testing Library**. Place test files next to the component they test:

```
components/ui/Button.tsx
components/ui/Button.test.tsx
```

For now, manually verify:
- The feature works in the browser with a Freighter testnet wallet
- No TypeScript errors (`npm run type-check`)
- No lint errors (`npm run lint`)
- The UI is responsive at 375px, 768px, and 1280px widths

---

## Reporting Bugs

Open a [GitHub Issue](https://github.com/your-org/RentFlow-Frontend/issues/new) with:

1. **Title** — short, descriptive: `Wallet disconnect doesn't clear role`
2. **Steps to reproduce** — numbered list
3. **Expected behavior**
4. **Actual behavior**
5. **Environment** — browser, OS, Freighter version, Node version
6. **Screenshots or console errors** if applicable

---

## Suggesting Features

Open a [GitHub Issue](https://github.com/your-org/RentFlow-Frontend/issues/new) with the `enhancement` label. Describe:

1. The problem you're solving
2. Your proposed solution
3. Alternatives you considered
4. Any relevant mockups or references

For large features, consider opening a discussion first to get feedback before investing time in implementation.

---

## Questions?

Open a [GitHub Discussion](https://github.com/your-org/RentFlow-Frontend/discussions) or reach out in the project's community channels.
