<div align="center">

# Formly

**A full-stack form and quiz builder with a unified one-screen editor, 10 curated themes, auto-graded answer keys, and document-to-form import.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/sajal525/Formly/actions/workflows/ci.yml/badge.svg)](https://github.com/sajal525/Formly/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Live Demo](https://img.shields.io/badge/Live_Demo-formly--dusky.vercel.app-5B3DF5?logo=vercel&logoColor=white)](https://formly-dusky.vercel.app)

[Live Demo](https://formly-dusky.vercel.app) · [Features](#key-features) · [Screenshots](#screenshots) · [Architecture](#architecture) · [Tech Stack](#tech-stack) · [Getting Started](#getting-started) · [Contributing](#contributing)

<br />

<img src="docs/assets/builder-hero-desktop.jpg" alt="Formly one-screen form builder showing a cover banner, inline multiple-choice question with answer key, and live Theme, Settings, and Import with AI inspector rail" width="100%" />

</div>

---

## Overview

Formly is a solo-built, full-stack web application for creating, theming, sharing, and analyzing forms and quizzes—without bouncing between disconnected builder tabs.

**Key engineering decisions:**
- **Single-screen workspace with one source of truth:** Questions, theme presets, accent swatches, form settings, device preview toggles (`Desktop`, `Tablet`, `Mobile`), and **Import with AI** all read and write the same debounced draft definition in `BuilderShell` with optimistic concurrency (`expectedRevision` + HTTP `409` conflict handling).
- **Idempotent writes & server-side scoring:** Form creation supports `clientRequestId` deduplication, quiz submissions are scored server-side via `scoreSubmission`, and public respondent links support both **single scrollable page** (default) and **step-by-step** layouts driven by `settings.oneQuestionPerPage`.
- **Portable `.formly` schema & graceful fallbacks:** Forms can be bootstrapped from `.formly`, `.json`, `.docx`, `.pdf`, `.txt`, `.md`, or `.tex` files—automatically normalizing question types, metadata, and answer keys even when no external LLM key is configured.

---

## Key Features

### Unified Form Builder
- **One-screen editor** (`/forms/[formId]/edit`) with inline editing, drag-and-drop question reordering (`@dnd-kit`), undo/redo history, cover image uploads with cropping (`react-easy-crop`), and autosave status indicators.
- **3-step Create Form wizard** (`/forms/new`) to pick a theme first, name the form, and either start blank or import an existing document/template right away.
- **Categorized question types** grouped into Text & Q&A Inputs, Choice & Selection, and Scales, Ratings & Grids (including `SHORT_TEXT`, `LONG_TEXT`, `MULTIPLE_CHOICE`, `CHECKBOX`, `DROPDOWN`, `LINEAR_SCALE`, `RATING`, `MULTIPLE_CHOICE_GRID`, `CHECKBOX_GRID`, and more).

### Quiz Mode & Answer Keys
- Assign point values, switch between **Exact answer (Right/Wrong)** and **Any answer accepted**, highlight correct options, add text-answer matchers, and configure per-question feedback.
- Live `Total: X pts` badge in the builder header and automatic server-side grading on submission (`/api/public/forms/[formId]/submit`).

### Themes & Respondent Experience
- **10 curated themes** (`Minimal`, `Classic Royal`, `Tech`, `Gen-Z`, `Vintage`, `Cartoon Broadcast`, `NVIDIA`, `Dior`, `Space`, and `Nothing`) plus 6 accent color swatches applied live across the editor, thumbnails, preview, and published form.
- **Two respondent modes** controlled by `settings.oneQuestionPerPage`:
  - **Single scrollable page (default):** All questions stacked vertically with progress tracking (`X of Y answered`) and required-field validation scrolling to the first missing question.
  - **Step-by-step mode:** One question per card with `Previous` / `NEXT →` navigation, keyboard `Enter` advancement, and per-question validation.
- Optional **password protection**, **progress indicator**, **multiple-response toggle**, and **response limits**.

### Import with AI & Master Template
- Upload `.formly`, `.json`, `.docx`, `.pdf`, `.txt`, `.md`, or `.tex` files (up to 10 MB) from the Create Wizard or the builder inspector.
- Downloadable `formly-master-template.formly` starter schema with built-in AI instructions for generating forms and quiz answer keys.
- Automatically detects and applies `themeKey`, `themeOverrides`, `settings`, and `answerKey` entries while stripping instruction metadata.

### Workspace, Analytics & Auth
- **Dashboard & My Forms** (`/dashboard`, `/my-forms`) with KPI cards, status filter pills (`All`, `Drafts`, `Published`, `Closed`, `Archived`), Grid/List toggle, debounced search, `⌘K` global search, and bulk actions.
- **Analytics & Responses** (`/analytics`, `/responses`) with CSV/data export routes (`/api/v1/forms/[formId]/analytics/export`, `/api/v1/forms/[formId]/responses/export`).
- **Notifications, Profile, Settings & Trash** (`/profile`, `/settings`, `/trash`) with avatar/cover uploads and soft-delete restore/cleanup endpoints.
- **Authentication** powered by Better Auth with email/password and username support.

---

## Screenshots

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/assets/builder-theme-picker.jpg" alt="Formly builder with expanded theme gallery showing 10 curated themes and accent swatches" width="100%" />
      <p align="center"><sub><b>Theme Gallery</b> — 10 curated presets &amp; accent swatches inside the one-screen builder</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/assets/builder-quiz-tablet.png" alt="Formly builder in tablet viewport mode showing quiz answer key highlights and total points" width="100%" />
      <p align="center"><sub><b>Quiz &amp; Answer Keys (Tablet Preview)</b> — inline right/wrong marking with live point totals</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/assets/respondent-single-page.jpg" alt="Published Formly quiz rendered as a single scrollable page with Gen-Z theme and floating Submit button" width="100%" />
      <p align="center"><sub><b>Respondent Single-Page View</b> — default Google Forms–style scrollable layout</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/assets/respondent-step-by-step.png" alt="Published Formly quiz rendered one question per page with progress bar and Next button" width="100%" />
      <p align="center"><sub><b>Respondent Step-by-Step View</b> — enabled via the &ldquo;One question per page&rdquo; toggle</sub></p>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <img src="docs/assets/my-forms-dark-mode.jpg" alt="Formly My Forms page in dark mode showing sidebar rail, global search, status pills, and published form card" width="100%" />
      <p align="center"><sub><b>My Forms (Dark Mode)</b> — status filters, Grid/List toggle, <code>⌘K</code> search, and cover thumbnails</sub></p>
    </td>
  </tr>
</table>

---

## Architecture

```mermaid
flowchart LR
    subgraph Client["Browser Client (React 19 + Next.js App Router)"]
        UI["Workspace UI (Dashboard, My Forms, Analytics)"]
        Builder["One-Screen Builder (BuilderShell)"]
        Public["Public Form Renderer (/f/[formId])"]
    end

    subgraph Server["Next.js Server & API Routes (Vercel Functions)"]
        Auth["Better Auth (/api/auth/[...all])"]
        V1["Authenticated REST API (/api/v1/*)"]
        PubAPI["Public Form API (/api/public/forms/*)"]
        Import["AI &amp; Template Extractor (ai-form-extractor)"]
        Score["Quiz Scoring Engine (quiz-scoring)"]
    end

    subgraph Data["Data & Storage Services"]
        DB[("Neon Postgres (Prisma ORM)")]
        Obj[("S3 / R2 Object Storage")]
        LLM["Optional LLM Gateway (AI_GATEWAY / OpenAI)"]
    end

    UI --> Auth
    UI --> V1
    Builder --> V1
    Builder --> Import
    Public --> PubAPI
    PubAPI --> Score
    Import -.-> LLM
    Auth --> DB
    V1 --> DB
    V1 --> Obj
    PubAPI --> DB
    PubAPI --> Obj
```

---

## Tech Stack

| Category | Technology | Role in Project |
| :--- | :--- | :--- |
| **Framework** | Next.js 15 (`App Router`), React 19 | Full-stack SSR, routing, and API route handlers |
| **Language** | TypeScript 5 (`strict: true`) | End-to-end type safety across client and server |
| **Styling** | Tailwind CSS 3, `clsx`, `tailwind-merge` | Design tokens, light/dark modes, and 10 form themes |
| **Icons** | `lucide-react` | Consistent UI and question-type iconography |
| **Database & ORM** | Neon Postgres, Prisma 6.4.1, `@neondatabase/serverless` | Relational schema, pooled runtime connections, migrations |
| **Authentication** | Better Auth (`username` plugin) | Email/password & username sessions and protected routes |
| **Forms & Validation** | React Hook Form, Zod | Shared client/server schemas and draft/import validation |
| **Interactions** | `@dnd-kit/*`, `react-easy-crop` | Drag-and-drop question ordering and image cropping |
| **Object Storage** | `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner` | Cover images, question images, and profile avatars |
| **Deployment** | Vercel (Node `22.x`) | Production hosting, CI builds, and serverless functions |

---

## Getting Started

### Prerequisites
- **Node.js** `22.x` (or `>= 20.x`)
- **pnpm** `10.x` (repository uses `pnpm-lock.yaml`)
- A **PostgreSQL** database (e.g., [Neon](https://neon.tech/) free tier)

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/sajal525/Formly.git
cd Formly

# 2. Install dependencies
pnpm install

# 3. Configure environment variables
cp .env.example .env.local
# Fill in DATABASE_URL, DIRECT_URL, BETTER_AUTH_SECRET, etc.

# 4. Generate Prisma Client and push the schema
pnpm exec prisma generate
pnpm exec prisma db push

# 5. Start the development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Starts the Next.js development server |
| `pnpm build` | Compiles the production Next.js bundle |
| `pnpm start` | Serves the compiled production build |
| `pnpm flashmode` | Runs `next build && next start -p 3000` |
| `pnpm typecheck` | Runs TypeScript type-checking (`tsc --noEmit`) |

---

## Environment Variables

Copy `.env.example` to `.env.local` and supply your own values. **Never commit real credentials.**

| Variable | Required | Description | Example Placeholder |
| :--- | :---: | :--- | :--- |
| `DATABASE_URL` | **Yes** | Pooled PostgreSQL connection string for runtime | `postgresql://user:pass@host-pooler/db?sslmode=require&pgbouncer=true` |
| `DIRECT_URL` | **Yes** | Direct PostgreSQL connection string for Prisma CLI | `postgresql://user:pass@host/db?sslmode=require` |
| `DATABASE_URL_UNPOOLED` | Optional | Unpooled database URL alias (used by some Neon setups) | `postgresql://user:pass@host/db?sslmode=require` |
| `BETTER_AUTH_SECRET` | **Yes** | Random secret used by Better Auth to sign sessions | `replace-with-32-byte-random-hex` |
| `BETTER_AUTH_URL` | **Yes** | Base URL of the app for auth callbacks/cookies | `http://localhost:3000` |
| `APP_URL` | **Yes** | Public app origin added to Better Auth `trustedOrigins` | `http://localhost:3000` |
| `PASSWORD_PEPPER` | Optional | Additional secret pepper for password handling | `replace-with-random-hex` |
| `IP_HASH_SALT` | Optional | Salt used for hashing respondent IPs | `replace-with-random-hex` |
| `CRON_SECRET` | Optional | Bearer secret protecting `/api/internal/jobs/trash-cleanup` | `replace-with-random-hex` |
| `TRUST_PROXY` | Optional | Set `true` behind reverse proxies (e.g., Vercel) | `false` |
| `NEON_BRANCH` | Optional | Active Neon branch label | `production` |
| `AWS_ENDPOINT_URL_S3` | Storage | S3-compatible endpoint URL (Neon Storage / R2) | `https://your-storage-endpoint` |
| `AWS_ACCESS_KEY_ID` | Storage | S3 access key ID | `your-access-key-id` |
| `AWS_SECRET_ACCESS_KEY` | Storage | S3 secret access key | `your-secret-access-key` |
| `AWS_REGION` | Storage | S3 region | `eu-central-1` |
| `S3_BUCKET_NAME` | Storage | Target bucket name for uploaded form assets | `formly-assets` |
| `R2_BUCKET` / `R2_ENDPOINT` / `R2_REGION` / `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` | Storage | Cloudflare R2-compatible aliases for object storage | `formly-assets` |
| `AI_GATEWAY_TOKEN` / `AI_GATEWAY_URL` / `AI_MODEL` / `NEON_AI_GATEWAY_KEY` / `OPENAI_API_KEY` / `OPENAI_BASE_URL` | Optional | Enable LLM-assisted parsing in Import with AI (falls back to native JSON & heuristic parser when unset) | `sk-placeholder` |
| `NEXT_PUBLIC_ONE_SCREEN_BUILDER` | Optional | Feature flag for the one-screen builder (enabled by default) | `true` |

---

## Project Structure

```text
Formly/
├── prisma/
│   └── schema.prisma                  # PostgreSQL models (User, Form, FormResponse, FormAsset, etc.)
├── src/
│   ├── app/
│   │   ├── (auth)/                    # Login & Register pages
│   │   ├── dashboard/                 # Main workspace KPI dashboard
│   │   ├── my-forms/                  # Filterable forms library (Grid/List)
│   │   ├── forms/
│   │   │   ├── new/                   # 3-step Create Form wizard
│   │   │   └── [formId]/              # One-screen editor & preview routes
│   │   ├── f/[formId]/                # Public respondent form/quiz page
│   │   ├── analytics/ & responses/    # Insights and response management
│   │   ├── templates/, profile/, settings/, trash/
│   │   └── api/                       # Better Auth, /api/v1/*, /api/public/*, and cleanup job
│   ├── components/
│   │   └── app-shell/                 # Shared sidebar rail, topbar, and global search
│   ├── features/
│   │   ├── auth/                      # Login & registration UI
│   │   ├── builder/                   # BuilderShell, QuestionCard, themes, AI import, quiz scoring
│   │   ├── dashboard/                 # Welcome header, KPI stats, recent forms
│   │   ├── forms/                     # Create wizard, My Forms client, theme catalog
│   │   └── responses/                 # PublicRespondentForm (single-page & step-by-step)
│   └── lib/                           # Prisma client, Better Auth config, env helpers
├── docs/
│   ├── assets/                        # README screenshots
│   └── perf-baseline.md               # Performance baseline measurements
├── MASTER.md                          # Detailed internal architecture reference
├── FORMLY_CAPABILITIES.md             # Exact schema/question/settings inventory
└── .github/                           # CI workflow, Dependabot, Issue & PR templates
```

---

## Building, Testing & Deployment

### Verification Commands
```bash
pnpm exec prisma generate
pnpm typecheck
pnpm build
```

### Deploying to Vercel
1. Import the GitHub repository (`sajal525/Formly`) in Vercel.
2. Set **Build Command** to `prisma generate && next build` and **Node.js Version** to `22.x`.
3. Add all required environment variables from `.env.example`, setting both `BETTER_AUTH_URL` and `APP_URL` to your production domain and `TRUST_PROXY=true`.
4. Ensure `DATABASE_URL` uses your pooled Neon connection string with `sslmode=require&pgbouncer=true&connect_timeout=15`.
5. Keep Vercel **SSO Protection** set to Preview-only so public `/f/[formId]` respondent links remain accessible without login.

---

## Roadmap

Planned improvements *(not yet implemented)*:
- [ ] Add automated unit and end-to-end tests covering draft locking, quiz scoring, and respondent validation
- [ ] Add server-side duplicate form and "Most responses" sorting on My Forms
- [ ] Add ESLint configuration and lint step to CI
- [ ] Reduce cold-load query counts and bundle size per `docs/perf-baseline.md`
- [ ] Support custom domains and richer analytics visualizations

---

## Contributing & License

Contributions, bug reports, and feature suggestions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) before opening a pull request. To report a security issue, see [SECURITY.md](SECURITY.md).

Distributed under the **MIT License**. See [LICENSE](LICENSE) for more information.

---

<div align="center">

**Built by Sajal Jaiswal ([@sajal525](https://github.com/sajal525))**

[GitHub](https://github.com/sajal525) · [LinkedIn](https://www.linkedin.com/in/sajal-jaiswal-9a5210333) · [sajaljaiswal525@gmail.com](mailto:sajaljaiswal525@gmail.com)

<sub>If you found this project useful, consider giving it a star!</sub>

</div>
