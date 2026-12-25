# Contributing to Formly

Thank you for your interest in contributing to Formly! Bug reports, documentation improvements, and feature pull requests are all welcome.

## Getting Started

1. **Fork** the repository on GitHub and clone your fork locally.
2. **Install dependencies** using `pnpm`:
   ```bash
   pnpm install
   ```
3. **Configure your environment**:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your local/development PostgreSQL credentials (`DATABASE_URL`, `DIRECT_URL`) and `BETTER_AUTH_SECRET`.
4. **Generate Prisma Client & sync schema**:
   ```bash
   pnpm exec prisma generate
   pnpm exec prisma db push
   ```
5. **Run the dev server**:
   ```bash
   pnpm dev
   ```

## Workflow

1. Create a descriptive branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   # or fix/short-bug-name, docs/short-description
   ```
2. Keep changes focused and minimal. Do not commit `.env*` files, secrets, or unrelated artifacts.
3. Follow [Conventional Commits](https://www.conventionalcommits.org/) (e.g., `feat(builder): ...`, `fix(auth): ...`, `docs: ...`).
4. Before opening a Pull Request, run the verification checks:
   ```bash
   pnpm exec prisma generate
   pnpm typecheck
   pnpm build
   ```
5. Open a Pull Request against `main` using the PR template and include screenshots for any UI changes.

## Project Guidelines

- **TypeScript strict mode** is enabled (`tsc --noEmit` must exit `0`).
- **Schema changes** belong in `prisma/schema.prisma`; update corresponding Zod schemas and DTOs in the same PR.
- **Auth & scoping:** Keep session checks (`getCurrentSession()`) and `ownerId` scoping intact on every authenticated query and API route.
- **Single source of truth:** Reuse existing components, theme catalog entries (`FORMLY_THEME_CATALOG`), and shared Zod schemas.

## Reporting Bugs & Requesting Features

Please use the GitHub Issue templates (`Bug Report` or `Feature Request`) so issues include reproducible steps or clear context.
