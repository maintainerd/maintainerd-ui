# Changelog

All notable changes to `@maintainerd/maintainerd-ui`. Newest first.

> Published as `@maintainerd/maintainerd-ui`. Renamed from `@maintainerd/ui` on 2026-12-05; that name is deprecated.

## 0.2.0 — unreleased

Exports what both auth apps (`web/console`, `web/identity`) still kept as
identical local copies (UIX-210, UIX-111, UIX-116). Additive: nothing from
0.1.0 is renamed or removed.

### Added

- **`AppSplash`** (loading tier 1) — `lockup`, `message`, `delayMs`, `className`.
- **`RouteProgress`** (loading tier 2) — `label`, `delayMs`, `className`.
- **`TableSkeleton`, `ListSkeleton`, `FormSkeleton`, `DetailHeaderSkeleton`**
  (loading tier 3) — each takes `className` and an optional `label`; with a
  label the hidden rows sit in a `role="status"` region that announces it
  (what the apps' `details/ListSkeleton` wrapper did).
- **`StatusMessage`** — the apps' `components/feedback/StatusMessage`, with
  `page` and `shell` layouts, five tones and an opt-in `role="alert"`.
- **`readableOn`, `contrastRatio`, `relativeLuminance`** and **`toasterProps`,
  `useColorMode`** — shipped in 0.1.0 but not exported.
- Prop types: `AppSplashProps`, `RouteProgressProps`, `SkeletonPatternProps`,
  `StatusMessageProps`, `StatusMessageTone`.

### Changed

- Every user-visible string in these components is a prop with an English
  default (`"Loading…"`, `"Loading page"`), so the apps pass i18next
  translations. The package still has no i18n dependency.
- `AppSplash` renders `message` as given. The unexported 0.1.0 file appended
  `…` to it; a translated sentence now carries its own punctuation, and the
  default is `"Loading…"`. Apps that rendered `t("common.status.splash", { message })`
  pass that string as `message`.

### Upgrading the auth apps

Import the components above from `@maintainerd/maintainerd-ui` and delete
`components/ui/app-splash.tsx`, `route-progress.tsx`, `skeleton-patterns.tsx`,
`components/feedback/StatusMessage.tsx`, `lib/contrast.ts`, `lib/toaster.ts`
and `components/details/ListSkeleton.tsx` (use the `label` prop instead).

## 0.1.0 — 2026-12-05

The foundation. Extracted from `maintainerd-auth/web/console`.

### Added

- **The 25 `ui/` primitives**, byte-faithful to auth apart from import
  specifiers: alert, avatar, badge, button, calendar, card, checkbox, command,
  dialog, dropdown-menu, field, input, label, popover, select, separator, sheet,
  sidebar, skeleton, switch, table, tabs, textarea, tooltip (+ `cn` and the
  `useIsMobile` hook `Sidebar` depends on).
- **`FieldShell` + the field-control contract**, ported from auth's
  `src/components/form/`. Presentational and react-hook-form-free, in the root
  entry.
- **The layered stylesheet.** auth's `console-theme.css` (734 lines) and the
  themeable half of its `index.css` reorganised into `tokens/` → `base/` →
  `brand/` (10 group files), with every variable **name** unchanged. `toast.css`
  ships separately, opt-in.
- **Router injection** — `NavigationProvider`, `NavigationLink`, `useIsActive`,
  `defaultIsActive`. Nothing in the library depends on a router.
- **`@maintainerd/maintainerd-ui/form`** — the optional react-hook-form entry point, with
  `FormField` bridging a controller into `FieldShell`.
- **Enforcement.** `dependency-policy.json` drives an ESLint
  `no-restricted-imports` rule and `tests/dependency-policy.test.ts` (source,
  manifest and transitive-graph gates). `tests/css-contract.test.ts` pins the
  422-name `--md-*` contract, the layer order and light/dark palette parity.
- **The visual harness** (`npm run harness`) — every primitive and variant, with
  dark / branded / router-injection toggles.

### Notes

- `calendar.tsx` carries an unused runtime import of `DayButton` from
  `react-day-picker` (it is used only as a type). Ported as-is; Rollup warns
  about it on every build. Fixing it would be the first non-faithful edit.
