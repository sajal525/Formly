# Formly Performance Baseline

> Recorded: 2026-12-24 (dev server: `pnpm exec next dev -p 3000`, no code changes made).
> No `next build` was run because the project rule reserves production builds for `"flashmode"`.

---

## 1. Baseline Metrics Table

| Metric | Current Baseline (Measured / Code Audit) | Target | Notes |
| :--- | :--- | :--- | :--- |
| Time to first usable `/my-forms` | `662 ms` (unauthenticated `307` redirect in `next dev`); authenticated cold load not yet measured in Chrome DevTools | `< 1.5 s` local, `< 2.5 s` Neon | First-hit route compilation in `next dev` adds multi-second spikes (see Section 2) |
| Time from "Create Form" click to editor visible | Not yet measured with browser stopwatch / `performance.mark` | `< 800 ms` after theme choice | Currently skips theme step and creates DB row immediately |
| Click-to-response for any button | Not yet measured with `performance.now()` | `< 100 ms` perceived | Will measure in Phase 2/3 before & after |
| Prisma queries per page — **Dashboard** (`getDashboardData`) | **7** parallel Prisma queries (`profile.findUnique`, 3× `form.count`, `formResponse.count`, `responseSession.count`, `form.findMany`) + `getCurrentSession()` (**8 DB ops total**) | `≤ 4` queries | 3× `form.count` can collapse into 1× `groupBy(["status"])`; also selects full `definition` JSON per card |
| Prisma queries per page — **My Forms** (`getMyFormsPage`) | **3** parallel Prisma queries (`groupBy`, `count`, `findMany`) + `getAuthenticatedUser()` (`getCurrentSession()` + `profile.findUnique` + occasional `user.update` self-heal write) (**5–6 DB ops total**) | `≤ 4` queries | Also selects full `definition` JSON per card just to read `coverImage` |
| Client JS on `/forms/[id]/edit` | Not yet measured (`next build` route table requires `"flashmode"`) | Reduce by `≥ 25%` | Heavy deps statically imported in builder (`@dnd-kit`, `react-easy-crop`, AI import, preview) |
| Font requests (`src/app/layout.tsx`) | **10** Google Fonts loaded globally on every route (`Montserrat`, `DM_Sans`, `Space_Grotesk`, `Inter`, `Playfair_Display`, `Cormorant_Garamond`, `JetBrains_Mono`, `Fredoka`, `Nunito`, `Plus_Jakarta_Sans`) | Load only fonts actually used | Theme-only fonts load on `/dashboard`, `/my-forms`, `/login`, etc. |
| Requests per minute while idle | Notifications store (`notifications-store.ts`): **1 req / 60 s** when tab visible, plus refetch on `window` `focus` / `visibilitychange` if `> 20 s` stale | `≤ 1 req/min`, visibility-aware, backoff when empty | No backoff to 120 s yet |
| Layout shift on My Forms (CLS) | Not yet measured via Lighthouse | `< 0.1` | Check `ThemedCoverThumbnail` aspect ratio and 2-line description clamp |
| Neon `P1001` / DB-unreachable count (`task-333.log`) | **74 occurrences** in `1,377` log lines (`ep-tiny-bird-b1ghwxs1-pooler.c-5.eu-central-1.aws.neon.tech:5432`) | `0` in steady state | Major contributor to perceived lag and cold-start timeouts |

---

## 2. Live Route Latency Probe (`next dev`, unauthenticated, 10 s timeout)

Measured against running `http://localhost:3000` (`pnpm exec next dev -p 3000`, `AllowAutoRedirect = false`):

| Route | HTTP Status | Elapsed Time | Notes |
| :--- | :---: | :---: | :--- |
| `/` | Timeout (`-1`) | `10,164 ms` | Exceeded 10 s timeout |
| `/login` | `200` | `1,776 ms` | Rendered |
| `/register` | Timeout (`-1`) | `10,006 ms` | Exceeded 10 s timeout |
| `/dashboard` | `307` | `959 ms` | Redirect to `/login` |
| `/my-forms` | `307` | `662 ms` | Redirect to `/login` |
| `/responses` | Timeout (`-1`) | `10,015 ms` | Exceeded 10 s timeout |
| `/analytics` | Timeout (`-1`) | `10,011 ms` | Exceeded 10 s timeout |
| `/profile` | Timeout (`-1`) | `10,003 ms` | Exceeded 10 s timeout |
| `/settings` | `307` | `476 ms` | Redirect to `/login` |
| `/trash` | `307` | `8,719 ms` | Cold route compile + redirect |

---

## 3. Additional Baseline Code Findings

1. **`createFormSchema` (`src/features/forms/schemas/create-form-schema.ts`)** does **not** currently accept `themeKey`. It only validates `title` (optional, max 120, defaults to `"Untitled form"`) and `description` (optional, nullable, max 500).
2. **`createBlankForm` (`src/features/forms/server/create-form.ts`)** always sets `themeKey` from `userSettings.defaultThemeId || "soft-lavender"`.
3. **Auth self-heal write on read (`src/lib/auth-dal.ts`):** `getAuthenticatedUser()` executes a fire-and-forget `prisma.user.update(...)` whenever `user.image` drifts from `profile.avatarObjectKey`.
4. **Heavy JSON over-fetch:** Both `getDashboardData()` and `getMyFormsPage()` select the full `Form.definition` JSON column for every listed form solely to read `def.coverImage` (and fallback `def.themeKey`).
5. **Dev-server vs. production:** Remember `next dev` adds on-demand compilation and `reactStrictMode: true` double-invokes effects. Production timings and `/forms/[id]/edit` bundle size should be captured via `"flashmode"` when you want a prod baseline.
