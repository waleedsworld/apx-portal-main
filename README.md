<div align="center">

# Apex Home Services — Operations Portal

### One renovation business. Five kinds of people. One React app that gives each of them their own front door.

[![React](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![React Router](https://img.shields.io/badge/Router-6-CA4245?logo=reactrouter&logoColor=white)](https://reactrouter.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E.svg)](#license)

**Live demo:** deploying soon

<img src="assets/demo.gif" alt="Apex Operations Portal walkthrough" width="90%" />

<sub>Contractors, field managers, admins, investors, and homeowners — five purpose-built portals, one codebase, zero backend required.</sub>

</div>

---

## The pitch

**Apex Home Services** is a multi-role operations portal for a residential renovation & repair company. Instead of five separate tools bolted together, it's a single **Vite + React + TypeScript** app that routes each signed-in role to a portal built just for them — and hands customers a passwordless *magic-link* view of their own job.

Everything runs on realistic mock data, so you can click through the entire business end-to-end — quote to sign-off to payout — **without a backend, database, or API key.**

<p align="center">
  <img src="docs/media/login.png" width="80%" alt="Login with quick demo role switcher" />
</p>

## Why it's interesting

- **Five audiences, one mental model.** Each role gets its own navigation, data scope, and dashboard — but they share one design system, one theme engine, and one router.
- **Passwordless customer journey.** Homeowners never create an account. A tokenized link in their quote/invoice opens a live job tracker scoped to exactly one job.
- **Genuinely responsive.** A hand-built "floating island" sidebar on desktop folds into a thumb-friendly bottom nav on mobile — nothing gets stranded off-screen.
- **Clickable, not hand-wavy.** Recharts dashboards, Leaflet live-tracking maps, and on-site signature capture all work against seed data today.

## Five portals, one codebase

| Portal | Who it's for | What they get |
|--------|--------------|---------------|
| **Contractor** | Field crews | Job board, active-job view with signature capture, compliance hub (insurance/licensing), wallet with payout history |
| **Field Manager** | On-site leads | Job visits, AI-suggested material lists, change-order forms |
| **Admin** | Operations HQ | Revenue & job-status charts, disputes, financial ledger, payout approvals, investor accounting, lead pipeline, meeting scheduling |
| **Investor** | Capital partners | Property portfolio, work orders, downloadable-style reports |
| **Customer** | Homeowners | No login — a live job tracker: task timeline, contractor comments, before/after photos, material status, quote approval |

<p align="center">
  <img src="docs/media/contractor-dashboard.png" width="49%" alt="Contractor portal" />
  <img src="docs/media/investor-dashboard.png" width="49%" alt="Investor portal" />
</p>

### Under the hood

- **Role-based routing** — `ProtectedRoute` guards mean a contractor can never wander into the admin ledger, and the root route redirects each role to its home dashboard.
- **Persistent light & dark mode** driven by a `ThemeContext`, wired into every surface including the glassmorphism utilities in `index.css`.
- **A small design system** — `Button`, `Card`, `Input`, `Badge` — plus per-portal widgets.
- **Rich UI libraries** — Recharts for dashboards, react-leaflet for live maps, react-signature-canvas for on-site sign-off, React Hook Form + Zod for validated forms.

<p align="center">
  <img src="docs/media/admin-dashboard.png" width="80%" alt="Admin command center dashboard" />
</p>

## Demo logins

The login screen has a **Quick Demo Login** panel — one click drops you into any role. Or type an email:

| Role          | Email             |
|---------------|-------------------|
| Admin         | `alice@apex.com`  |
| Field Manager | `frank@apex.com`  |
| Contractor    | `cory@apex.com`   |
| Investor      | `irene@apex.com`  |
| Customer      | via magic link    |

> The password field is decorative in this demo — auth is mocked against the seed users.

## Quickstart

You'll need **Node 18+** and npm (ships with Node). Check with `node -v`.

```bash
# 1. Clone
git clone https://github.com/waleedsworld/apx-portal-main.git
cd apx-portal-main

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open the URL Vite prints (usually **http://localhost:5173**) and click a demo user. That's it — no `.env`, no database, no API keys. It's mock data all the way down.

### Scripts

```bash
npm run dev        # start the Vite dev server
npm run build      # production build → dist/
npm run preview    # serve the production build locally
npm run type-check # tsc, no emit
npm run lint       # eslint (zero-warning gate)
```

## Usage walkthrough

1. **Land on the login screen** and pick a role from the Quick Demo Login panel.
2. **Admin?** Head to the command center — watch revenue and job-status charts render from seed data, then dig into disputes, the ledger, payout approvals, or the lead pipeline.
3. **Contractor?** Claim a job from the board, open the active-job view, and capture a signature on completion.
4. **Field Manager?** Log an on-site visit and raise a change order with an AI-suggested material list.
5. **Investor?** Browse the property portfolio and open a report.
6. **Customer?** Skip the login entirely — open a `/track/:jobId` or `/quote/:token` link to see the homeowner's live job tracker.

## Architecture

A single-page React app. `AuthContext` decides *who you are*; the router decides *what you can reach*; `src/data` decides *what you see*. Swap the mocks for live API calls and the UI is unchanged.

```
Login ──► AuthContext (role + session)
             │
             ▼
     ProtectedRoute guards ──► role-scoped portal
             │                        │
             ▼                        ▼
   ThemeContext (light/dark)    src/data mock layer
```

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

**Routing at a glance** — five role prefixes plus public magic links:

| Prefix | Guard | Example route |
|--------|-------|---------------|
| `/admin/*` | `admin` | `/admin/ledger`, `/admin/disputes/:id` |
| `/contractor/*` | `contractor` | `/contractor/jobs/:jobId` |
| `/fm/*` | `fm` | `/fm/visits/:jobId/change-order` |
| `/investor/*` | `investor` | `/investor/property/:address` |
| `/customer/*` | `customer` | `/customer/dashboard` |
| `/track/:jobId`, `/quote/:token` | *public* | homeowner magic links |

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

Every portal is responsive. On phones the desktop "island" sidebar folds into a bottom navigation bar, and the profile/settings sheet carries the theme toggle and logout so nothing is stranded off-screen.

<p align="center">
  <img src="docs/media/mobile-contractor.png" width="30%" alt="Mobile view" />
  <img src="docs/media/admin-dark.png" width="64%" alt="Dark mode" />
</p>

## Tech stack

React 18 · TypeScript 5 · Vite 5 · React Router 6 · Tailwind CSS 3 · Recharts · React Leaflet · React Hook Form + Zod · Lucide icons · react-signature-canvas

## Notes

This is a front-end demo built on mock data — a faithful, clickable prototype of how the real operations platform would feel. Swapping the `src/data` mocks for live API calls is the natural next step.

> The hero above (`assets/demo.gif`) ships as a still frame — drop in a recorded walkthrough at the same path to animate it.

## License

Released under the **MIT License** — do what you like, just keep the notice. Built with care by Waleed Ajmal.
