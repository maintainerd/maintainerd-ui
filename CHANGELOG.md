# Changelog

All notable changes to `@maintainerd/maintainerd-ui`. Newest first.

> Published as `@maintainerd/maintainerd-ui`. Renamed from `@maintainerd/ui` on 2026-12-05; that name is deprecated.

## 0.1.0 — unreleased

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
