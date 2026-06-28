# Collabify

Collabify is an influencer-marketing collaboration platform. Talent agents
run brand campaigns, invite influencers, and review the content they produce;
influencers receive their assignments, submit drafts for approval, and mark
posts live — all in one shared workspace.

## How it works

There are two roles:

- **Agent** — the default account created at public signup. Agents create
  campaigns, manage their roster of influencers, assign deliverables, and
  review submissions.
- **Influencer** — created when an agent invites someone. The invite email
  carries a single-use setup link; accepting it provisions the influencer's
  account and links it to their record.

A typical campaign moves through these stages:

1. An agent creates a **campaign** (`draft` → `active` → `completed`).
2. The agent adds **influencers** and invites them by email.
3. The agent assigns **deliverables** — a piece of content for a given
   platform (TikTok, Instagram, YouTube) and format (post, carousel, reel,
   story, video), with a brief and reference files.
4. The influencer uploads a **submission** (caption + media). Each deliverable
   can go through multiple submission rounds.
5. The agent reviews each round and either **approves** it or **requests
   changes** with feedback.
6. Once approved, the influencer publishes and **marks the deliverable
   posted**, attaching the live post URL.

A deliverable's displayed status (`assigned`, `draft`, `in_review`,
`changes_requested`, `approved`, `posted`) is derived from its latest
submission plus its posted state — it is never stored on the row.

## Tech stack

- **[Next.js 16](https://nextjs.org)** (App Router, React 19, React Compiler)
- **[Convex](https://convex.dev)** — backend, database, and realtime queries
- **[Convex Auth](https://labs.convex.dev/auth)** — password-based auth
- **[Resend](https://resend.com)** (via `@convex-dev/resend`) — invite emails
- **[Tailwind CSS v4](https://tailwindcss.com)** + **[Base UI](https://base-ui.com)** + **lucide-react**
- **TypeScript**, **pnpm**

## Getting started

### Prerequisites

- Node.js 20+
- [pnpm](https://pnpm.io) 11+
- A [Convex](https://convex.dev) account

### Install

```bash
pnpm install
```

### Configure Convex

Start the Convex dev backend. On first run it provisions a deployment and
writes the connection details into your `.env.local`:

```bash
pnpm dlx convex dev
```

Set the following environment variables. Public (client) values go in
`.env.local`; backend values are set on the Convex deployment with
`pnpm dlx convex env set <NAME> <value>`.

| Variable                 | Where  | Purpose                                                              |
| ------------------------ | ------ | ------------------------------------------------------------------- |
| `NEXT_PUBLIC_CONVEX_URL` | client | Convex deployment URL (written by `convex dev`)                     |
| `CONVEX_SITE_URL`        | Convex | Auth issuer domain                                                  |
| `APP_URL`                | Convex | Base URL used to build influencer invite links                      |
| `MAIL_FROM`              | Convex | Sender for invite emails (defaults to the Resend onboarding address) |
| `TEST_MAIL`              | Convex | Optional — redirect all invite emails here during development        |

### Run

Run the Next.js dev server and the Convex backend in two terminals:

```bash
pnpm dev
```

```bash
pnpm dlx convex dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
pnpm dev        # start the Next.js dev server
pnpm build      # production build
pnpm start      # serve the production build
pnpm lint       # run ESLint
pnpm typecheck  # run the TypeScript compiler with no emit
```

## Project layout

```
app/        Next.js App Router routes
  (app)/    authenticated app (home, campaigns, deliverables, influencers, profile)
  setup/    influencer invite acceptance
  signin/   agent signup & login
components/  shared and UI components
convex/     backend schema, queries, mutations, auth, email
types/      shared enums and domain types
hooks/, lib/ client helpers
```
