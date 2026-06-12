# Apex Home Services — Operations Portal

> One home-services business, five very different people who need to see it. Apex is a single React
> app that hands each of them their own front door: contractors, field managers, admins, investors,
> and the homeowner whose kitchen is currently in pieces.

Apex Home Services is a multi-role operations portal for a residential renovation & repair company.
Instead of five separate tools bolted together, it's one Vite + React + TypeScript app that routes
each signed-in role to a purpose-built portal — and gives customers a passwordless "magic link" view
of just their own job. Everything runs on realistic mock data, so you can click through the entire
business end-to-end without a backend.

![Login](docs/media/login.png)

## What's inside

Five portals, one codebase:

- **Contractor portal** — job board, active-job view with signature capture, a compliance hub
  (insurance/licensing status), and a wallet with payout history.
- **Field Manager portal** — on-site job visits, AI-suggested material lists, and change-order forms.
- **Admin portal** — the command center: revenue & job-status charts, disputes, a financial ledger,
  payout approvals, investor accounting, lead pipeline, and meeting scheduling.
- **Investor portal** — property portfolio, work orders, and downloadable-style reports.
- **Customer portal (magic links)** — no login required. Homeowners get a link in their quote/invoice
  email that opens a live job tracker: task-by-task timeline, contractor comments, before/after
  photos, material sourcing status, and quote approval — all scoped to their one job.

Under the hood:

- **Role-based routing** with `ProtectedRoute` guards, so a contractor can never wander into the admin ledger.
- **Light & dark mode** that persists, with a hand-built "floating island" sidebar on desktop and a
  thumb-friendly bottom nav on mobile.
- **Recharts** dashboards, **react-leaflet** live tracking maps, **react-signature-canvas** for on-site sign-off.
- A small **design system** (`Button`, `Card`, `Input`, `Badge`) plus glassmorphism utilities in `index.css`.

![Admin dashboard](docs/media/admin-dashboard.png)

## Demo logins

The login screen has a **Quick Demo Login** panel — one click drops you into any role. Or type an email:

| Role         | Email             |
|--------------|-------------------|
| Admin        | `alice@apex.com`  |
| Field Manager| `frank@apex.com`  |
| Contractor   | `cory@apex.com`   |
| Investor     | `irene@apex.com`  |
| Customer     | via magic link    |

(The password field is decorative in this demo — auth is mocked against the seed users.)

<p align="center">
  <img src="docs/media/contractor-dashboard.png" width="49%" alt="Contractor portal" />
  <img src="docs/media/investor-dashboard.png" width="49%" alt="Investor portal" />
</p>

## Getting started

You'll need **Node 18+** and npm (comes with Node). Check with `node -v`.

```bash
# 1. Clone
git clone https://github.com/waleedsworld/apx-portal-main.git
cd apx-portal-main

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Then open the URL Vite prints (usually **http://localhost:5173**) and click a demo user. That's it —
no `.env`, no database, no API keys. It's mock data all the way down.

### Other commands

```bash
npm run build      # production build → dist/
npm run preview    # serve the production build locally
npm run type-check # tsc, no emit
npm run lint       # eslint
```

## Live demo

Live demo — deploying soon.

## Tech stack

React 18 · TypeScript · Vite 5 · React Router 6 · Tailwind CSS 3 · Recharts · React Leaflet ·
React Hook Form + Zod · Lucide icons · react-signature-canvas.

## Project layout

```
src/
  components/     # design-system UI + per-portal widgets
  context/        # AuthContext (role + session), ThemeContext, ABTestContext
  data/           # mock data — users, jobs, ledger, customer portal
  hooks/          # useExperiment (A/B variant + tracking)
  layouts/        # CustomerPortalLayout
  pages/          # admin/ contractor/ fm/ investor/ customer/  + Login
  lib/            # cn(), formatting helpers, abTesting primitives
  types/          # shared TS types
```

## A/B testing

A tiny, dependency-free experimentation harness lives in `src/lib/abTesting.ts`
and is wired app-wide through `ABTestProvider` (see `src/main.tsx`). Assignment is
deterministic — a given unit is always bucketed into the same variant for an
experiment (stable across sessions via `localStorage`), and exposures/conversions
flow through a pluggable event sink (dev-only console logging by default).

Drop it into any component with the `useExperiment` hook:

```tsx
import { useExperiment } from '@/hooks/useExperiment';

function BookCta() {
    const { isVariant, convert } = useExperiment({
        key: 'book_cta_copy',
        variants: ['control', 'urgent'] as const,
    });
    return (
        <Button onClick={() => convert()}>
            {isVariant('urgent') ? 'Book today — slots filling' : 'Book a visit'}
        </Button>
    );
}
```

The hook auto-emits a single exposure event on mount; call `convert()` to record a
conversion. Point a real analytics pipeline at it by passing a `sink` to
`ABTestProvider`. Weighted splits (`weights`) and a signed-in `unitId` override are
supported.

## Mobile

Every portal is responsive. On phones the desktop "island" sidebar folds into a bottom navigation bar,
and the profile/settings sheet carries the theme toggle and logout so nothing is stranded off-screen.

<p align="center">
  <img src="docs/media/mobile-contractor.png" width="30%" alt="Mobile view" />
  <img src="docs/media/admin-dark.png" width="64%" alt="Dark mode" />
</p>

## Notes

This is a front-end demo built on mock data — a faithful, clickable prototype of how the real
operations platform would feel. Swapping the `src/data` mocks for live API calls is the natural next step.

## License

MIT — do what you like, just keep the notice. Built with care by Waleed Ajmal.
