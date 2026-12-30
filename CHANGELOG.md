# Changelog

All notable changes to `@maintainerd/maintainerd-ui`. Newest first.

> Published as `@maintainerd/maintainerd-ui`. Renamed from `@maintainerd/ui` on 2026-12-05; that name is deprecated.

## 0.4.1 — 2026-12-30

### Fixed

- **Tabs keep one text size.** A bar of eight or more tabs had smaller text, down
  to 13px beside a 15px menu. Now the tabs sit closer together, and lose their
  icons in a window below 1440px. What does not fit scrolls, as before.
- **No zoom on an iPhone.** On a touch screen, fields have text of at least 16px.
- **One size for a page title.** `PageHead` and `Wizard` use `text-xl`, as other pages do.
- The line under the name in `BrandLockup` is `text-xs` (was 11px), and letters such as
  "g" are no longer cut off at the bottom. The title of a form section has the size of a
  card title.

## 0.4.0 — 2026-12-29

The library alone now gives the whole maintainerd look, light and dark. Nothing
has to be switched on and no set of values has to be loaded. Branding is an
override of the parts somebody changed.

### Changed

- **The brand layer is always on.** `data-md-theme="active"` is no longer needed
  and is ignored. **`data-console-theme` is removed**, as announced in 0.3.0.
  Rules start with `html:root`; the specificity is the same as before.
- **Every `--md-*` name has a default**, the approved design written with the
  palette, so dark mode and a changed `--primary` follow. An app that sets all
  names sees no change. An app that set none, and rendered from the palette, now
  gets the full look.
- **New palette and shapes.** Primary is `#1e4bc8` (dark `#77a4f6`), corners are
  6px on controls, 8px on cards and 12px on pop-ups, badges are pills, input edges
  are lighter. `prefers-contrast: more` brings back edges of 3:1. Checkboxes and
  switches keep 3:1 for everyone.
- Hover, pressed, ring and tint colours are made from `--primary`, so one variable
  recolours all of them.
- `--radius` now moves all corners (`--radius-md` and up derive from it).
- Pop-ups have a white body and a button bar that stays in view.

### Added

- **App frame:** `AppShell`, `TopBar`, `TopBarButton`, `SideNav`, `SidePanelNav`.
- **Pages:** `PageHead`, `FactList`, `StatusPill`, `InitialsAvatar`, `EmptyState`,
  `CopyField`, `SettingsBlock`, `HealthStrip`, `IconTile`.
- **Pop-ups and panels:** `DialogHead`, `PickList`, `PickRow`, `PickCount`,
  `SidePanel`.
- **Forms:** `FormPage`, `FormActions`, `ChoiceCards`, `SegmentedControl`,
  `ImageField`, `SettingsSection`, `SettingsSections`.
- **Steps:** `Wizard`, `StepProgress`, `StepLine`, `FlowSteps`.
- `LayeredShield`, the artwork of the sign-in pages, and `initials()`.
- Palette names `--tint`, `--tint-foreground`, `--checkbox-border`,
  `--switch-off`, `--faint`, `--sidebar-item`, `--top-bar-*`, `--ink-*`, with the
  Tailwind colours `tint`, `checkbox`, `switch-off` and `ink`.
- `data-md-top-control`, `data-md-top-dropdown-trigger` and
  `data-md-top-profile-trigger`, neutral names for the controls on the top bar.
- `styles/patterns/`: pop-ups, form pages, tabs, contrast.

### Fixed

- The label of a red button stayed red on red when a class named
  `text-destructive`; the colours of red and amber alert boxes were overridden.
- The keyboard focus shows on tabs and tab panels.

### Upgrade

1. Remove `data-md-theme` / `data-console-theme` from `<html>`. Keep
   `data-md-theme-variant="derived"` if you use it.
2. Stop loading values that equal the defaults; keep only what differs.

## 0.3.0

One brand layer for both auth apps (UIX-210). Identity can drop its
`data-identity-theme` fork of `brand/` and import `styles.css`. The console needs
no change in 0.3.x. No variable, export or component is renamed or removed.

### Added

- **`data-md-theme="active"`**, the neutral scope attribute. Every brand rule,
  and the branded autofill rule in `base/browser.css`, is now scoped to
  `:is(html[data-md-theme="active"], html[data-console-theme="active"])`. The
  specificity is the same as 0.2.0's prefix.
- **`data-md-theme-variant="derived"`**, an opt-in variant (only with
  `data-md-theme`) for identity's behaviour on shared elements: overlays, card
  muted text, icon chips and bordered `role="alert"` boxes follow the card,
  listing and alert tokens; a card outranks a listing surface on the same element;
  icon primary buttons hover; every button variant sets its font size; link
  buttons use `--md-ghost-button-text`; no pressed-state filter. See the README,
  "Two auth apps, one rule set".
- **Identity shell rules** in `brand/shell.css`: `[data-auth-identity-shell]`,
  `[data-auth-identity-account-shell]` (painted with `background`, so a gradient
  page background works) and `[data-auth-identity-card]`, with its nested
  `bg-card` panels.
- **Neutral shell selectors** added to the existing top-panel and side-nav rules:
  `data-md-top-panel`, `data-md-top-logo-label`, `data-md-top-logout` (a ghost
  Button in the bar), `data-md-sidebar`, `data-md-sidebar-section-label`,
  `data-md-sidebar-item`, `data-md-sidebar-sub-item`, `data-md-sidebar-chevron`.
- **`--md-side-panel-section-text`** in the variable contract (now 423 names):
  the panel-wide section-label colour, read under `--md-sidebar-section-text`.
  Both auth apps already set it.
- **Fallbacks** (identity's values) on every brand rule that identity's surfaces
  use. The console sets every contract variable, so it never reaches them.
- Tests: the scope pairing, the variant's scope, fallbacks on identity's rules,
  the identity surfaces, and four more palette contrast pairs (side-nav text on
  `--sidebar`, `--foreground` on `--accent`, `--card-foreground` on `--card`).
- Harness: legacy-attribute and derived-variant toggles, and an "Auth app
  surfaces" section.

### Deprecated

- **`data-console-theme="active"`**. It works unchanged in 0.3.x and is
  **removed in 0.4.0**. Set `data-md-theme="active"` instead. Nothing else about
  the console's branding changes.

### Upgrading the auth apps

**Console** (`web/console`): in `src/lib/branding/consoleTheme.ts`, set
`THEME_ATTRIBUTE = "data-md-theme"` and update `consoleTheme.test.ts` and
`src/styles/README.md`. This is optional in 0.3.x and required before 0.4.0. Do
not set the variant.

**Identity** (`web/identity`):

1. `src/index.css`: replace the six layer imports (`tw-animate-css`, `tokens/*`,
   `base/*`, `toast.css`) with `@import "@maintainerd/maintainerd-ui/styles.css";`
   after `@import "tailwindcss";`. Keep the `@source` line and the app's own
   rules.
2. Delete the `data-identity-theme` fork: every `html[data-identity-theme="active"]`
   rule **except** the five `.auth-*` panel rules (`.auth-page-background`,
   `.auth-form-panel`/`.auth-full-page-panel`, `.auth-split-brand-panel`,
   `.auth-progress-panel`, `.auth-security-panel`). Re-scope those five to
   `html[data-md-theme="active"]`. Keep the unscoped autofill rule.
3. `src/utils/branding.ts`: set and restore `data-md-theme="active"` and
   `data-md-theme-variant="derived"` where it now sets `data-identity-theme`
   (apply, the no-metadata branch and the restore closure). Update
   `branding.test.ts`.
4. Bump both apps to `@maintainerd/maintainerd-ui@0.3.0`.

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
