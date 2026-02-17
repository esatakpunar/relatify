# Relatify UI Redesign Plan (Soft + Modern + Premium)

Status: In progress (Phase D started)
Date: 2026-02-17

## Objective
Move UI to a soft, modern, premium design language close to shadcn ergonomics, with Apple-like visual restraint and clarity.

## Constraints
- Keep current architecture, routing, query layer, and feature behavior unchanged.
- No new heavy UI library.
- Maintain mobile responsiveness.
- Keep i18n intact (no hard-coded UI labels).
- Build and type-check must pass after each phase.

## Design Direction
- Tone: soft, clean, premium, calm contrast.
- Surface model: layered neutrals, subtle borders, low-noise shadows, high legibility.
- Typography: modern sans body + refined display hierarchy.
- Motion: minimal and meaningful (fade/slide micro transitions only).

## Implementation Phases

### Phase A: Design Foundation
- `globals.css` tokens refresh (soft neutrals, spacing, radius, shadows).
- Typography setup (`app/layout.tsx`) with network-safe strategy.
- Add a minimal utility layer for consistent surface treatment.
- Do not break current page structure.
Current progress:
- System font stack switched to Apple-like fallback chain.
- Color tokens moved to soft, modern neutral palette.

### Phase B: Primitive Components
- Restyle `Button`, `Input`, `Textarea`, `Select`, `Card`, `Dialog`.
- Preserve existing APIs/props for zero behavioral regression.
- Validate on forms and table/filter controls.
Current progress:
- Completed first-pass soft-modern styling for all listed primitives.

### Phase C: App Shell
- Refine `Sidebar`, `Header`, `DashboardShell`.
- Improve hierarchy and spacing.
- Keep mobile drawer behavior and keyboard search.
Current progress:
- Sidebar/header/shell first-pass refresh completed.

### Phase D: Auth + Onboarding
- Redesign `/auth/login`, `/auth/signup`, `/auth/onboarding` for premium first impression.
- Keep existing flow and validations unchanged.
Current progress:
- Login and signup pages redesigned with premium split layout.
- Onboarding page upgraded with softer step cards and spacing.

### Phase E: Core CRM Pages (Visual Pass)
- Dashboard, leads, accounts, contacts, deals, pipeline, activities, reports, settings.
- Focus on spacing, card rhythm, table/list readability, empty/loading/error consistency.

### Phase F: Mobile Polish + QA
- Verify critical pages at common breakpoints.
- Tighten tap targets, modal behavior, and scrolling experience.
- Final lint/type-check/build.

## Acceptance Criteria
- Visual language is coherent and premium across all major routes.
- No functional regressions in CRUD flows.
- No i18n regressions.
- `npm run type-check` and `npm run build` pass.

## Rollout Strategy
- Ship incrementally by phase.
- After each phase: quick screenshot/manual check + build gate.
