# MASTER.md — Formly Codebase Reference

> Single source of truth for the **Formly** repository (`c:\Users\sajal\Downloads\Flash`). Everything below is derived strictly from the current codebase. Do not invent fields, endpoints, or features that are not documented here or verified in source.

---

## 1. Project Overview & Tech Stack

**Formly** is a full-stack form builder, publisher, response collector, and analytics platform. Users authenticate via username/email + password, create and edit forms with drag-and-drop questions and customizable visual themes, publish public respondent links (`/f/[formId]`), manage forms across lifecycle statuses (`DRAFT`, `PUBLISHED`, `CLOSED`, `ARCHIVED`, `TRASHED`), view responses & analytics with CSV exports, receive notifications, and manage profile/settings.

### Frameworks & Libraries (`package.json`)
| Layer | Package | Version | Notes |
| :--- | :--- | :--- | :--- |
| Framework | `next` | `^15.1.7` (installed `15.5.27`) | App Router, Server Components, API Route Handlers |
| UI Runtime | `react` / `react-dom` | `^19.0.0` | React 19 |
| Language | `typescript` | `^5.7.3` | `strict: true`, path alias `@/* -> ./src/*` |
| Styling | `tailwindcss` | `^3.4.17` | Class + `[data-theme="dark"]` dark mode, CSS variables |
| Styling helpers | `clsx`, `tailwind-merge` | `^2.1.1`, `^3.7.0` | `cn()` helper in `src/lib/utils.ts` |
| Icons | `lucide-react` | `^1.52.0` | Standard UI icons |
| Forms & Validation | `react-hook-form`, `@hookform/resolvers`, `zod` | `^7.54.2`, `^3.9.1`, `^3.24.2` | Schema-first validation on client & server |
| Drag & Drop | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` | `^6.3.1`, `^10.0.0`, `^3.2.2` | Form builder question reordering |
| Image Editing | `react-easy-crop` | `^6.2.4` | Universal image cropper / avatar / cover editors |
| Auth | `better-auth` | `^1.7.7` | Prisma adapter (PostgreSQL), `username` plugin, rate-limited |
| Database / ORM | `@prisma/client` / `prisma` | `6.4.1` | PostgreSQL via Neon (`@neondatabase/serverless` `^1.2.0`) |
| Object Storage | `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner` | `^3.1149.0` | Cloudflare R2 / AWS S3 / Neon Object Storage + local `.storage/` fallback |
| Browser Testing | `puppeteer-core` | `^25.12.0` | DevDependency used by scripts in `scripts/` |

### State Management
- **No Redux / Zustand / Jotai.** State is managed with:
  - **URL search params** (server-driven filters/sort/pagination on `/my-forms`, `/responses`, `/analytics`, `/trash`).
  - **React hooks + custom hooks** (`useDraftAutosave`, `useBuilderHistory`, `useNotifications`).
  - **Lightweight pub-sub store** for notifications (`src/features/notifications/store/notifications-store.ts`) with in-flight deduplication, optimistic updates + rollback, and 60s visibility-aware polling.
  - **`localStorage`** for theme preference (`"formly-theme"`) and My Forms view mode (`"formly_my_forms_view"`).
  - **React `cache()`** in `src/lib/auth-dal.ts` for per-request session & user deduplication in Server Components.

### Scripts (`package.json`)
| Command | Action |
| :--- | :--- |
| `pnpm dev` | `next dev` (usually run as `pnpm exec next dev -p 3000`) |
| `pnpm build` | `next build` |
| `pnpm start` | `next start` |
| `pnpm flashmode` | `next build && next start -p 3000` (production server on port 3000) |
| `pnpm typecheck` | `tsc --noEmit` |

*(No ESLint script or unit-test runner script is configured in `package.json`; ad-hoc verification scripts live under `scripts/`.)*

---

## 2. Folder & File Architecture

```text
├── .agents/                    # Project rules (flashmode.md, git.md) & Neon skills
├── prisma/
│   ├── schema.prisma           # PostgreSQL models & enums (User, Session, Account, Form, etc.)
│   └── seed.ts                 # Database seed script
├── public/
│   ├── favicon.ico             # App favicon
│   └── brand/                  # Formly SVG/PNG logos, marks, dark/light icons
├── scripts/                    # Puppeteer capture, benchmark, DB, and E2E check scripts
├── src/
│   ├── app/                    # Next.js App Router pages, layout, global CSS, API routes
│   │   ├── (auth)/             # /login, /register pages
│   │   ├── api/                # Better Auth, internal cron, public respondent, and /api/v1/* endpoints
│   │   ├── analytics/          # /analytics page
│   │   ├── dashboard/          # /dashboard page + sign-out button
│   │   ├── f/[formId]/         # Public respondent form page
│   │   ├── forms/[formId]/     # /edit (builder) and /preview (standalone preview)
│   │   ├── my-forms/           # /my-forms management page
│   │   ├── profile/            # /profile page
│   │   ├── responses/          # /responses workspace page
│   │   ├── settings/           # /settings page
│   │   ├── templates/          # /templates (redirects to /dashboard)
│   │   ├── trash/              # /trash recovery & permanent deletion page
│   │   ├── globals.css         # Tailwind directives, CSS variables, & [data-formly-theme] CSS
│   │   ├── layout.tsx          # Root layout: Google Fonts, metadata, viewport, TopLoader
│   │   └── page.tsx            # Root `/` (redirects to /dashboard if authed, else LoginPage)
│   ├── components/
│   │   ├── app-shell/          # AppShell, AppSidebar, AppTopbar, MobileNav, TopLoader
│   │   ├── branding/           # FormlyLogo (hover-expandable), ThemeToggle (light/dark)
│   │   ├── image-editor/       # UniversalImageEditorModal
│   │   └── ui/                 # Button, DropdownMenu, Input, Switch, Textarea, UserAvatar
│   ├── features/
│   │   ├── analytics/          # Analytics workspace, KPI cards, charts, funnel, heatmap, CSV export
│   │   ├── auth/               # Login & Registration pages, forms, hero illustrations, Zod schemas
│   │   ├── builder/            # Form builder shell, tabs, topbar, DnD questions, cover/image blocks, preview, settings, AI import, autosave
│   │   ├── dashboard/          # DashboardClient, KPI stats, recent forms, welcome header, right rail
│   │   ├── forms/              # My Forms page, grid/list views, bulk actions, create/rename/details modals, themes catalog & motifs
│   │   ├── notifications/      # NotificationsPopover, useNotifications, pub-sub store, server service
│   │   ├── profile/            # Profile workspace, avatar/cover modals, password change, account deletion
│   │   ├── responses/          # PublicRespondentForm + Responses workspace (summary, table, individual, CSV export)
│   │   ├── settings/           # General, appearance, form defaults, editor, notifications, language/region
│   │   └── trash/              # Trash table/toolbar/details, restore, permanent delete, 30-day purge job
│   └── lib/
│       ├── auth.ts             # Better Auth server instance (Prisma adapter, username plugin, rateLimit)
│       ├── auth-client.ts      # Better Auth browser client (signIn, signOut, useSession, getSession)
│       ├── auth-dal.ts         # cache()-wrapped getCurrentSession, getCurrentUser, getAuthenticatedUser
│       ├── db.ts               # Singleton PrismaClient attached to globalThis
│       ├── env.ts              # Centralized env defaults (DATABASE_URL, BETTER_AUTH_*, APP_URL)
│       ├── storage/
│       │   ├── image-validator.ts # Image upload validation helpers
│       │   └── s3-storage.ts   # S3/R2/Neon Object Storage wrapper with local .storage/ fallback
│       └── utils.ts            # cn() class-merging utility
├── next.config.ts              # reactStrictMode: true
├── tailwind.config.ts          # Dark mode, theme tokens, border radii, shadows
└── tsconfig.json               # Strict TS, @/* alias
```

---

## 3. Routing & Pages

| Route | File Path | Access | Server Data Loaded | Main Component(s) |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | Public (redirects to `/dashboard` if signed in) | `getCurrentSession()` | `LoginPage` |
| `/login` | `src/app/(auth)/login/page.tsx` | Public (redirects to `/dashboard` if signed in) | `getCurrentSession()` | `LoginPage` |
| `/register` | `src/app/(auth)/register/page.tsx` | Public (redirects to `/dashboard` if signed in) | `getCurrentSession()` | `RegistrationPage` |
| `/dashboard` | `src/app/dashboard/page.tsx` | Protected (`redirect("/login")`) | `getDashboardData()` | `AppShell` → `DashboardClient` |
| `/my-forms` | `src/app/my-forms/page.tsx` | Protected (`redirect("/login")`) | `getAuthenticatedUser()`, `parseMyFormsQueryParams()`, `getMyFormsPage()` | `AppShell` → `MyFormsClient` |
| `/forms/[formId]/edit` | `src/app/forms/[formId]/edit/page.tsx` | Protected (`redirect("/login")`) | `getCurrentSession()`, `getFormDraft()` | `BuilderShell` |
| `/forms/[formId]/preview` | `src/app/forms/[formId]/preview/page.tsx` | Protected (`redirect("/login")`) | `getCurrentSession()`, `getFormDraft()` | `StandalonePreviewShell` |
| `/f/[formId]` | `src/app/f/[formId]/page.tsx` | Public | `getPublicFormData()` | `PublicRespondentForm` |
| `/responses` | `src/app/responses/page.tsx` | Protected (`redirect("/login")`) | `getAuthenticatedUser()`, `responseWorkspaceQuerySchema`, `getResponsesWorkspace()` | `AppShell` → `ResponsesWorkspaceClient` |
| `/analytics` | `src/app/analytics/page.tsx` | Protected (`redirect("/login")`) | `getAuthenticatedUser()`, `analyticsQuerySchema`, `getFormAnalytics()` | `AppShell` → `AnalyticsWorkspaceClient` |
| `/profile` | `src/app/profile/page.tsx` | Protected (`redirect("/login")`) | `getCurrentSession()`, `getCurrentProfile()`, `getAccountStats()` | `AppShell` → `ProfileWorkspaceClient` |
| `/settings` | `src/app/settings/page.tsx` | Protected (`redirect("/login")`) | `getAuthenticatedUser()`, `getCurrentSettings()` | `AppShell` → `SettingsWorkspaceClient` |
| `/trash` | `src/app/trash/page.tsx` | Protected (`redirect("/login")`) | `getAuthenticatedUser()`, `trashQueryParamsSchema`, `getTrashPage()` | `AppShell` → `TrashWorkspaceClient` |
| `/templates` | `src/app/templates/page.tsx` | Redirects immediately | None | `redirect("/dashboard")` |

---

## 4. Core Features & User Flows

### 4.1 Authentication (Username / Email + Password)
- **Sign in:** `LoginForm` (`src/features/auth/components/login-form.tsx`) → validates with `loginSchema` → calls `authClient.signIn.username` or `email` (`/api/auth/[...all]`) → Better Auth creates `Session` row in PostgreSQL → redirects to `/dashboard`.
- **Sign up:** `RegistrationForm` → validates with `registrationSchema` → `POST /api/v1/auth/register` (`src/features/auth/server/registration-service.ts`) → creates `User`, `Account`, and `Profile` → signs in and redirects.
- **Sign out:** `AppTopbar` (`handleSignOut`) → `authClient.signOut()` → redirects to `/login`.
- **Auth guard:** Every protected Server Component calls `getCurrentSession()` / `getAuthenticatedUser()` (`src/lib/auth-dal.ts`) and calls `redirect("/login")` if missing. Note: `getAuthenticatedUser()` also self-heals `user.image` if it drifts from `profile.avatarObjectKey`.

### 4.2 Dashboard (`/dashboard`)
- `page.tsx` loads `getDashboardData()` (total forms, total responses, total views, active/published forms, recent forms with `themeKey`).
- Renders `WelcomeHeader` (with split `+ Create Form | ▾` CTA), `DashboardStats` (4 KPI cards using `--kpi-*` tokens, `tabular-nums`, compact ratio pills, flush bottom SVG wave), and `RecentForms` (using `ThemedCoverThumbnail` for form cover previews).

### 4.3 Form Creation & Management (`/my-forms`)
- **Create:** `CreateFormModal` → `POST /api/v1/forms` (`createFormSchema` → `createForm()`) → creates `Form` row (`status: DRAFT`, `draftRevision: 0`) → navigates to `/forms/[formId]/edit`.
- **List / Filter / Sort / Paginate:** All state (`status`, `q`, `sort`, `direction`, `view`, `page`, `pageSize`) is stored in URL query params and executed server-side via Prisma in `getMyFormsPage()`. Status tab counts come from `prisma.form.groupBy` over all non-trashed forms. `view` (`grid | list`) is also mirrored to `localStorage["formly_my_forms_view"]`.
- **Single-form mutations:** `PATCH /api/v1/forms/[formId]` (`manageFormActionSchema` → `src/features/forms/server/manage-form.ts`):
  - `rename` (`renameForm`) — updates title on any non-trashed form.
  - `archive` (`archiveForm`) — saves `statusBeforeArchive`, sets `ARCHIVED`.
  - `restore` (`restoreForm`) — restores `statusBeforeArchive ?? DRAFT`.
  - `publish` (`publishForm`) — sets `PUBLISHED` (works on `DRAFT` and `CLOSED` forms).
  - `close` (`closeForm`) — sets `CLOSED`.
  - `trash` (`trashForm`) — soft-deletes to `TRASHED`, saves `statusBeforeTrash`, sets `deletedAt` and `purgeAt` (`+30` days via `TRASH_RETENTION_DAYS`).
- **Bulk actions:** `POST /api/v1/forms/bulk` (`bulkFormActionSchema`) → `bulkArchiveForms` / `bulkTrashForms` (max 50 forms in a `$transaction`) → `revalidatePath("/my-forms")`, `/dashboard`, `/trash`.

### 4.4 Form Builder & Autosave (`/forms/[formId]/edit`)
- `BuilderShell` initializes with `getFormDraft()` (`BuilderFormDefinition` + `draftRevision`).
- Supports drag-and-drop question reordering (`@dnd-kit`), direct text editing, cover image & image block uploads (`POST /api/v1/forms/[formId]/assets/upload`), undo/redo (`useBuilderHistory`), theme picker (10 curated themes in `FORMLY_THEME_CATALOG`), live preview tab, form settings workspace, and AI import (`POST /api/v1/forms/[formId]/ai-import`).
- **Autosave (`useDraftAutosave`):** debounces edits by **800ms** → `PATCH /api/v1/forms/[formId]/draft` with `expectedRevision`. Uses optimistic concurrency control: HTTP `409` or `data.conflict` triggers `"conflict"` state and notifies `onConflict(currentRevision)`. Also attaches a `beforeunload` warning while a save is pending/in-flight.
- **Publish:** `PublishReviewDialog` → `POST /api/v1/forms/[formId]/publish` (`publish-form.ts`).

### 4.5 Public Respondent Flow (`/f/[formId]`)
- `getPublicFormData()` loads published form metadata & definition.
- `PublicRespondentForm` renders with `data-formly-theme="..."` matching the chosen preset:
  1. Optional password gate: `POST /api/public/forms/[formId]/verify-password`.
  2. Start session (tracks view/device/source): `POST /api/public/forms/[formId]/start` → creates `ResponseSession`.
  3. Progress pings: `POST /api/public/forms/[formId]/progress` (`firstInteractionAt`, `reachedLastQuestionAt`).
  4. Submit answers: `POST /api/public/forms/[formId]/submit` → creates `FormResponse` (with `definitionSnapshot` + `answers`) and triggers owner notification.

### 4.6 Responses (`/responses`) & Analytics (`/analytics`)
- **Responses:** Server loads `getResponsesWorkspace()` with Summary, Table, and Individual views + `GET/POST /api/v1/forms/[formId]/responses/export` (CSV export).
- **Analytics:** Server loads `getFormAnalytics()` with KPI cards, response trend, views vs. responses, completion funnel, device & submission source charts, question-wise distribution, timeline heatmap + `GET/POST /api/v1/forms/[formId]/analytics/export` (CSV export).

### 4.7 Global Search (`⌘K` / `Ctrl+K`)
- `AppTopbar` binds `Cmd/Ctrl + K` to focus the header search input, debounces **250ms**, calls `GET /api/v1/search?q=...` (searches **only the owner's non-trashed forms** by `title`/`description`, case-insensitive, max 8 results, slices query to 50 chars). Clicking a result navigates to `/forms/[formId]/edit`.

### 4.8 Notifications
- `NotificationsPopover` consumes `useNotifications()` backed by `notifications-store.ts`.
- Fetches `GET /api/v1/notifications?filter=...&limit=20` (15s freshness cache, deduplicated in-flight requests, window focus/visibility refresh, 60s poll).
- `PATCH /api/v1/notifications/[notificationId]` (mark one read) and `POST /api/v1/notifications/read-all` apply optimistic updates with rollback on error.

### 4.9 Profile, Settings & Trash
- **Profile (`/profile`):** `GET/PATCH /api/v1/profile`, avatar & cover upload/read/delete (`/api/v1/profile/avatar`, `/api/v1/profile/cover`), password change, and account deletion (`POST /api/v1/account/delete`).
- **Settings (`/settings`):** `GET/PATCH /api/v1/settings` updates `UserSettings` (general, appearance, form defaults, editor prefs, language/region).
- **Trash (`/trash`):** 30-day retention (`TRASH_RETENTION_DAYS = 30`). Supports `PATCH /api/v1/trash/forms/[formId]` (restore), `DELETE /api/v1/trash/forms/[formId]` (permanent delete), `POST /api/v1/trash/bulk`, and scheduled cleanup via `POST /api/internal/jobs/trash-cleanup` (authenticated by `CRON_SECRET` Bearer token or `x-cron-secret` header).

---

## 5. Component & Layout Map

| Component | File | Key Props | Used In |
| :--- | :--- | :--- | :--- |
| `AppShell` | `src/components/app-shell/app-shell.tsx` | `user`, `children`, `mainClassName?`, `variant?: "default" \| "minimal"` | All protected workspace pages |
| `AppSidebar` | `src/components/app-shell/app-sidebar.tsx` | `className?`, `onNavigate?`, `variant?` | `AppShell` (desktop `lg:block`, `w-16` minimal rail with left active bar + tooltips) |
| `AppTopbar` | `src/components/app-shell/app-topbar.tsx` | `user`, `onOpenMobileMenu?`, `variant?` | `AppShell` (sticky topbar: mobile menu, `⌘K` search, `ThemeToggle`, `NotificationsPopover`, user dropdown) |
| `MobileNav` | `src/components/app-shell/mobile-nav.tsx` | `isOpen`, `onClose` | `AppShell` (mobile drawer below `lg`) |
| `TopLoader` | `src/components/app-shell/top-loader.tsx` | — | Root `src/app/layout.tsx` |
| `FormlyLogo` | `src/components/branding/formly-logo.tsx` | `size?`, `showWordmark?`, `expandOnHover?` | `AppSidebar`, auth headers |
| `ThemeToggle` | `src/components/branding/theme-toggle.tsx` | `className?`, `variant?` | `AppTopbar`, auth headers (syncs `localStorage["formly-theme"]`, `data-theme`, and `.dark` class) |
| `UniversalImageEditorModal` | `src/components/image-editor/universal-image-editor-modal.tsx` | Image crop/adjust modal props | Builder cover/image blocks, profile avatar/cover modals |
| `ThemedCoverThumbnail` | `src/features/forms/components/themed-cover-thumbnail.tsx` | `themeKey`, `coverImage?`, etc. | `RecentForms`, `FormsGrid` |
| UI Primitives | `src/components/ui/` | `Button`, `DropdownMenu`, `Input`, `Switch`, `Textarea`, `UserAvatar` | Shared across all features |

---

## 6. API Routes, Server Actions & Data Layer

### API Route Inventory (`src/app/api/`)
| Endpoint | Methods | Auth | Schema / Purpose |
| :--- | :--- | :--- | :--- |
| `/api/auth/[...all]` | `GET, POST` | Better Auth (`toNextJsHandler`) | Sign in, sign out, session management |
| `/api/internal/jobs/trash-cleanup` | `POST` | `CRON_SECRET` (`Bearer` or `x-cron-secret`) | Purges up to 50 expired trashed forms (`purgeExpiredTrash`) |
| `/api/public/forms/[formId]` | `GET` | Public | Fetch public form definition/metadata |
| `/api/public/forms/[formId]/start` | `POST` | Public | `publicSessionStartSchema` — starts `ResponseSession` |
| `/api/public/forms/[formId]/progress` | `POST` | Public | `publicProgressPayloadSchema` — updates session progress timestamps |
| `/api/public/forms/[formId]/submit` | `POST` | Public | `publicSubmitPayloadSchema` — stores `FormResponse` & notifies owner |
| `/api/public/forms/[formId]/verify-password` | `POST` | Public | `builderFormDefinitionSchema` — verifies password-protected form |
| `/api/public/forms/[formId]/assets/[assetId]` | `GET` | Public | Streams attached form image asset |
| `/api/v1/auth/register` | `POST` | Public | `registrationSchema` — creates user/account/profile |
| `/api/v1/account/delete` | `POST` | Session check inside handler | Deletes current user account |
| `/api/v1/dashboard/recent-forms` | `GET` | `getCurrentSession` | Returns recent forms for dashboard |
| `/api/v1/forms` | `POST` | `getCurrentSession` | `createFormSchema` — creates new draft form |
| `/api/v1/forms/bulk` | `POST` | `getCurrentSession` | `bulkFormActionSchema` — bulk archive / move to trash (max 50) |
| `/api/v1/forms/[formId]` | `PATCH` | `getCurrentSession` | `manageFormActionSchema` — `rename`, `archive`, `restore`, `publish`, `close`, `trash` |
| `/api/v1/forms/[formId]/draft` | `PATCH, PUT` | `getCurrentSession` | Saves builder draft with optimistic `expectedRevision` locking (`409` on conflict) |
| `/api/v1/forms/[formId]/publish` | `POST` | `getCurrentSession` | Publishes form definition |
| `/api/v1/forms/[formId]/ai-import` | `POST` | `getCurrentSession` | `aiImportRequestSchema` — AI form extraction |
| `/api/v1/forms/[formId]/analytics` | `GET` | `getCurrentSession` | `analyticsQuerySchema` — analytics JSON payload |
| `/api/v1/forms/[formId]/analytics/export` | `GET, POST` | `getCurrentSession` | `analyticsQuerySchema` — CSV export |
| `/api/v1/forms/[formId]/responses/export` | `GET, POST` | `getCurrentSession` | CSV export of responses |
| `/api/v1/forms/[formId]/assets/upload` | `POST` | `getCurrentSession` | Uploads image asset to S3/R2 (or `.storage/` fallback) |
| `/api/v1/forms/[formId]/assets/[assetId]` | `GET` | `getCurrentSession` | Serves owner form image asset |
| `/api/v1/notifications` | `GET` | `getCurrentSession` | `notificationQuerySchema` — list notifications + unread count |
| `/api/v1/notifications/[notificationId]` | `PATCH` | `getCurrentSession` | Marks single notification read |
| `/api/v1/notifications/read-all` | `POST` | `getCurrentSession` | Marks all notifications read |
| `/api/v1/profile` | `GET, PATCH` | Session check inside handler | Fetch / update user profile |
| `/api/v1/profile/avatar` | `GET, POST, DELETE` | `getCurrentSession` | Manage profile avatar |
| `/api/v1/profile/cover` | `GET, POST, DELETE` | `getCurrentSession` | Manage profile cover |
| `/api/v1/search` | `GET` | `getCurrentSession` | Form-only search (`title`/`description`, insensitive, limit 8) |
| `/api/v1/settings` | `GET, PATCH` | Session check inside handler | Fetch / update `UserSettings` |
| `/api/v1/templates/[templateId]` | `GET` | Public | Fetch template details |
| `/api/v1/templates/[templateId]/use` | `POST` | Session check inside handler | Clone template into a new user form |
| `/api/v1/trash/forms/[formId]` | `PATCH, DELETE` | `getCurrentSession` | `restoreTrashActionSchema` / `permanentDeleteActionSchema` |
| `/api/v1/trash/bulk` | `POST` | `getCurrentSession` | `bulkTrashActionSchema` — bulk restore / permanent delete |

### Database Schema (`prisma/schema.prisma`)
- **Models:** `User`, `Session`, `Account`, `Verification`, `Profile`, `Form`, `Template`, `TemplateVersion`, `ResponseSession`, `FormResponse`, `UserSettings`, `FormAsset`, `Notification`.
- **Enums:**
  - `FormStatus`: `DRAFT | PUBLISHED | CLOSED | ARCHIVED | TRASHED`
  - `DeviceCategory`: `MOBILE | DESKTOP | TABLET | OTHER | UNKNOWN`
  - `SubmissionSource`: `DIRECT | QR | EMBED | SHARED | OTHER | UNKNOWN`
  - `AssetLifecycle`: `PENDING | ATTACHED | DELETED`
  - `NotificationType`: `FORM_RESPONSE | COLLABORATOR_INVITATION | FORM_ACTIVITY`
- **Important `Form` fields (and what does NOT exist):**
  - Present: `id`, `ownerId`, `title`, `description`, `status`, `statusBeforeArchive`, `statusBeforeTrash`, `deletedAt`, `purgeAt`, `themeKey`, `definition` (`Json`), `definitionVersion`, `draftRevision`, `sourceTemplateId`, `sourceTemplateVersionId`, `createdAt`, `updatedAt`.
  - **Not present:** `publishedAt`, `closesAt`, `neverPublished` — do not reference or mock these.

---

## 7. Design System & Styling Rules

### CSS Custom Properties (`src/app/globals.css`)
- **Core brand tokens (`:root`):** `--formly-primary: #563BFA`, `--formly-blue: #329CF5`, `--formly-magenta: #BD45E8`, `--ink: #101426`, `--body-text: #465474`, `--page-bg: #F8F9FF`, `--surface: #FFFFFF`, `--border: #DFE4F2`, `--focus-ring: #6B55FF`, `--success: #138A5B`, `--error: #C83448`.
- **Dark mode (`[data-theme="dark"], .dark`):** `--formly-primary: #7C67FA`, `--ink: #F3F4F8`, `--body-text: #9CA8C4`, `--page-bg: #0B0D17`, `--surface: #141726`, `--border: rgba(255, 255, 255, 0.12)`.
- **Dashboard polish tokens:** `--bg-canvas: #FAF9FC`, `--bg-surface: #FFFFFF`, `--border-subtle: #EAE6F2`, `--text-primary: #111827`, `--text-muted: #6B7280`, `--brand-primary: #5B3DF5`, `--brand-primary-hover: #4B2EE0`, plus `--kpi-{forms,responses,views,active}-{bg,border,accent}`.
- **Radii & Shadows (`tailwind.config.ts`):** `rounded-card` (`28px`), `rounded-input` (`14px`), `shadow-card`, `shadow-card-dark`.
- **Dark mode toggle:** `ThemeToggle` sets **both** `data-theme="dark"` and the `.dark` class on `<html>`, persisted to `localStorage["formly-theme"]`.

### Google Fonts (`src/app/layout.tsx`)
Loaded via `next/font/google` and attached to `<html>` as CSS variables:
`Montserrat` (`--font-montserrat`), `DM_Sans` (`--font-dm-sans`), `Space_Grotesk` (`--font-space-grotesk`), `Inter` (`--font-inter`), `Playfair_Display` (`--font-playfair`), `Cormorant_Garamond` (`--font-cormorant`), `JetBrains_Mono` (`--font-jetbrains-mono`), `Fredoka` (`--font-fredoka`), `Nunito` (`--font-nunito`), `Plus_Jakarta_Sans` (`--font-plus-jakarta`).

### Form Theme System (`src/features/forms/themes/catalog.ts`)
10 active themes in `FORMLY_THEME_CATALOG`, applied via `data-formly-theme="..."` in `globals.css`:
1. `soft-lavender` — **Minimal** (default)
2. `classic-royal` — **Classic Royal**
3. `tech` — **Tech**
4. `gen-z` — **Gen-Z** (Gen Z Streetwear)
5. `vintage` — **Vintage** (Retro 90s Vintage)
6. `cartoon` — **Cartoon Broadcast**
7. `tech-green-dark` — **NVIDIA**
8. `atelier-couture-dark` — **Dior**
9. `deep-space-mission` — **Space**
10. `nothing` — **Nothing**

Backward-compatibility aliases are handled in `findThemePreset()` (including `LEGACY_PARTY_EVENT_PRESET` for older saved forms). Removed themes (`Floral`, `Education`, `Professional`, `Nature`, old `deep-space-orbital`) fall back safely.

---

## 8. Environment Variables & Configuration

> **Never commit or print actual secret values.** Variable names referenced in code:

### Core (`.env.example` / `src/lib/env.ts` / `prisma/schema.prisma`)
- `DATABASE_URL` — Pooled PostgreSQL connection string (Prisma runtime).
- `DIRECT_URL` — Direct PostgreSQL connection string (Prisma migrations/schema).
- `BETTER_AUTH_SECRET` — Better Auth session signing secret (has a dev fallback in `src/lib/env.ts`; **must** be set in production).
- `BETTER_AUTH_URL` — Base URL for Better Auth server (`http://localhost:3000` in dev).
- `APP_URL` — Application origin added to Better Auth `trustedOrigins`.
- `NODE_ENV` — Controls Prisma logging verbosity.

### Cron / Internal Jobs
- `CRON_SECRET` — Required Bearer or `x-cron-secret` token for `POST /api/internal/jobs/trash-cleanup` (returns `503` if unset).

### Object Storage (`src/lib/storage/s3-storage.ts`)
Falls back automatically to local `.storage/` directory if unset/unreachable.
- Cloudflare R2: `R2_ENDPOINT`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_REGION`, `R2_BUCKET`, `R2_PUBLIC_URL`.
- AWS S3 / Neon Object Storage: `AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `S3_BUCKET_NAME`, `NEON_STORAGE_ENDPOINT`, `STORAGE_PUBLIC_URL`.

### AI Form Import (`src/features/builder/server/ai-form-extractor.ts`)
- `AI_GATEWAY_URL`, `AI_GATEWAY_TOKEN`, `AI_MODEL`, `NEON_AI_GATEWAY_KEY`, `OPENAI_API_KEY`, `OPENAI_BASE_URL`.

### Key Config Files
- `next.config.ts` — `reactStrictMode: true`.
- `tailwind.config.ts` — `darkMode: ["class", '[data-theme="dark"]']`, scans `src/{pages,components,features,app}/**`.
- `tsconfig.json` — `strict: true`, `moduleResolution: "bundler"`, `@/* -> ./src/*`.
- `prisma/schema.prisma` — PostgreSQL schema with `url` + `directUrl`.

---

## 9. Gotchas, Constraints & "Do Not Break" Rules

1. **Tailwind CSS v3.4 (`^3.4.17`) — NOT v4:** Arbitrary half-step classes like `pl-8.5` or `h-8.5` are silently ignored! Always use standard Tailwind v3 spacing (`pl-9`, `pl-10`, `h-9`) or bracket values (`pl-[34px]`).
   - *Known bug:* `src/features/forms/components/my-forms-toolbar.tsx` uses `pl-8.5`, causing the search icon to overlap `"Search forms..."`.
2. **Route is `/my-forms` (not `/forms`):** `/forms` only hosts `/forms/[formId]/edit` and `/forms/[formId]/preview`.
3. **Draft optimistic concurrency:** Always pass `expectedRevision` when calling `PATCH /api/v1/forms/[formId]/draft` and handle HTTP `409` conflicts gracefully.
4. **Soft delete vs. permanent delete:** `PATCH /api/v1/forms/[formId]` with `action: "trash"` moves forms to `TRASHED` (30-day retention). Permanent deletion only lives at `DELETE /api/v1/trash/forms/[formId]` and `POST /api/v1/trash/bulk`.
5. **No `duplicateForm` API & no `Most responses` sort yet:** `manage-form.ts` does not support duplicating forms, and `my-forms-query-schema.ts` only allows sorting by `updatedAt | createdAt | title`.
6. **Public form theme contrast:** When editing `public-respondent-form.tsx` or any `[data-formly-theme="..."]` block, check both dark themes (`tech-green-dark`, `atelier-couture-dark`, `deep-space-mission`, `tech`, `classic-royal`) and light-card-on-dark-canvas (`cartoon`).
7. **Neon Postgres cold-start / transient `P1001`:** Pooled connections may occasionally drop on wakeup; verify connectivity before assuming a query bug.
8. **Shared `AppShell` / `AppTopbar`:** Changes to `app-topbar.tsx` or `app-sidebar.tsx` affect every protected page. Keep `AppSidebar` bottom padding (`pb-16 lg:pb-4`) so the Next.js dev indicator never overlaps icons.
9. **Local storage fallback:** Uploaded images are written to `.storage/` in addition to S3/R2 when configured; don't delete `.storage/` during testing if you expect local avatars/covers to keep loading.
10. **Windows PowerShell 5.1:** Use `;` (not `&&`) and `-LiteralPath` when inspecting Next.js dynamic route paths containing `[formId]`.
11. **Project rules (`.agents/rules/`):**
    - **Git push rule (`git.md`):** NEVER commit or push to GitHub unless the user explicitly writes `"flash525"`.
    - **Flashmode rule (`flashmode.md`):** Only run `npx next build` + `npx next start -p 3000` when the user invokes `"flashmode"`.

---

## 10. Safe Change Checklist

Before considering any change complete:
- [ ] Run `pnpm typecheck` (`tsc --noEmit`) — must exit with `0`.
- [ ] Verify affected routes return HTTP `200` (or expected `302` redirect to `/login` when unauthenticated).
- [ ] If touching shared shell (`AppShell`, `AppTopbar`, `AppSidebar`), spot-check `/dashboard`, `/my-forms`, `/responses`, `/analytics`, `/profile`, `/settings`, and `/trash`.
- [ ] Check **both light and dark modes** (and mobile `375px` + desktop `1280px–1440px` widths).
- [ ] Confirm no hydration warnings or console errors in the browser.
- [ ] Verify auth checks (`getCurrentSession()` / `ownerId` scoping) remain intact on every new or modified API route and server query.
- [ ] If schema changed, confirm `prisma/schema.prisma` migrations/client match all DTOs and server queries.
- [ ] **Do NOT commit or push** to GitHub unless the user explicitly includes `"flash525"`.
