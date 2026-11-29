# PromptLens

PromptLens is a small SaaS app that turns design screenshots into structured, AI-ready prompts. You upload one to three screenshots; [Claude](https://www.anthropic.com/claude) Vision extracts colours, typography, spacing, borders, shadows and layout, then writes a prompt you can paste into a design-to-code tool.

Live demo: [showdonttell.vercel.app](https://showdonttell.vercel.app)

This is a portfolio project. It uses Claude, not a local model.

## Features

- Upload up to three design screenshots and name the prompt
- Style extraction: colour palette with hex values, typography, spacing, borders, shadows and a layout summary
- A generated natural-language prompt, plus export formats for Google Stitch, Anima and a generic design-to-code format
- Email/password and Google sign-in, with email verification
- A personal prompt library, and an Explore page for prompts marked public
- Free plan (3 prompts a month) and a Pro plan at £7/month via Stripe
- A monthly usage-reset cron on Vercel

If no Anthropic key is configured, analysis returns built-in mock styles and a mock prompt so the flow can be tried locally.

## Stack

- **App:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, shadcn/ui
- **Auth and data:** Supabase Auth and Postgres, with Row Level Security
- **Vision:** Anthropic Claude (`claude-sonnet-4-20250514`) via the Messages API
- **Payments:** Stripe Checkout and the customer portal
- **Host:** Vercel (including a monthly cron at `/api/usage-reset`)

Package manager: [pnpm](https://pnpm.io).

## Architecture

```mermaid
flowchart LR
  Browser --> NextJS["Next.js App Router"]
  NextJS --> MW["Middleware: session check"]
  NextJS --> Analyze["/api/analyze"]
  NextJS --> Upload["/api/upload"]
  NextJS --> Prompts["/api/prompts"]
  NextJS --> StripeAPI["/api/stripe and webhooks"]
  Analyze --> Claude["Claude Vision"]
  Upload --> Supabase
  Prompts --> Supabase
  MW --> Supabase
  StripeAPI --> Stripe
  StripeAPI --> Supabase
```

Auth middleware runs only on `/login`, `/signup`, `/signup/verify` and `/dashboard/*`. It uses `@supabase/ssr` (`createServerClient` and `getUser()`). If the public Supabase URL or anon key is missing, or the session check throws, middleware does not crash: auth pages are served and dashboard requests are sent to `/login`.

Schema lives in `supabase/migrations`. The main tables are `profiles`, `prompts` and `usage_logs`. A trigger creates a profile when a user signs up.

## Local setup

1. Install [Node.js](https://nodejs.org/) 20+ and [pnpm](https://pnpm.io/installation).
2. Clone the repo and install dependencies:

   ```bash
   pnpm install
   cp .env.example .env.local
   ```

3. Fill in `.env.local`. The names are documented in `.env.example`. You need a [Supabase](https://supabase.com) project, with the migrations in `supabase/migrations` applied, for sign-in to work. Claude and Stripe keys are optional for a UI-only run; analysis falls back to mock data, and checkout stays disabled.
4. Start the app:

   ```bash
   pnpm dev
   ```

   Then open [http://localhost:3000](http://localhost:3000).

Useful scripts:

```bash
pnpm test    # unit tests for the Supabase env guard
pnpm lint
pnpm build
pnpm start   # production server from the last build
```

Do not commit `.env.local` or other `*.local` files.

## Status

The marketing pages (home, blog, Explore, legal) are up on the Vercel demo. Before this change, `/login`, `/signup` and `/dashboard` returned HTTP 500 (`MIDDLEWARE_INVOCATION_FAILED`) because middleware called `createServerClient` with no guard when `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` was missing. Middleware now falls through instead of crashing. Sign-in and analysis still need those variables, plus an Anthropic key for real Claude results, to be set in the Vercel project. This repository does not change hosting, Stripe or Supabase settings.

The last product work on `main` was in March 2026. There is currently no licence file in the repository.
