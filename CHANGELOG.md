# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-25

### Added
- **Unified One-Screen Builder** (`/forms/[formId]/edit`): Inline editing, device viewport toggles (`Desktop`, `Tablet`, `Mobile`), live Theme & Settings inspector rail, undo/redo history, and autosave with optimistic concurrency (`expectedRevision` / HTTP `409` handling).
- **3-Step Create Form Wizard** (`/forms/new`): Theme-first form creation with optional document/template import and `clientRequestId` idempotency.
- **Categorized Question Types**: Grouped selector covering Text & Q&A Inputs, Choice & Selection, and Scales, Ratings & Grids (`LINEAR_SCALE`, `MULTIPLE_CHOICE_GRID`, `CHECKBOX_GRID`, and more).
- **Quiz Mode & Answer Keys**: Per-question point values, `exact` / `any_accepted` grading modes, answer feedback, live total points badge, and server-side scoring via `scoreSubmission`.
- **10 Curated Themes**: `Minimal`, `Classic Royal`, `Tech`, `Gen-Z`, `Vintage`, `Cartoon Broadcast`, `NVIDIA`, `Dior`, `Space`, and `Nothing`, plus accent color swatches and themed dashboard cover thumbnails.
- **Import with AI & Master Template**: Upload `.formly`, `.json`, `.docx`, `.pdf`, `.txt`, `.md`, or `.tex` files with automatic metadata and answer-key extraction; downloadable `formly-master-template.formly`.
- **Respondent Layouts**: Single scrollable page (default) and step-by-step pagination controlled by `settings.oneQuestionPerPage`, plus password protection and response limits.
- **Workspace & Analytics**: Dashboard KPI cards, My Forms status filters (`All`, `Drafts`, `Published`, `Closed`, `Archived`), Grid/List view, `⌘K` search, notifications, profile uploads, trash/restore, and CSV export endpoints.
- **Authentication**: Better Auth with email/password and username support.
- **Repository Polish**: Flagship `README.md`, screenshots in `docs/assets/`, MIT `LICENSE`, expanded `.env.example`, `.editorconfig`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, GitHub Issue/PR templates, Dependabot config, and CI workflow.
