# @maintainerd/maintainerd-ui

The **design system of maintainerd**: React components with the whole look built
in, light and dark. The [auth console and sign-in app](https://github.com/maintainerd/maintainerd-auth),
`maintainerd` (core), `maintainerd-secret` and every later service use it, so all
of them look the same.

It is open source and made for others too. Install it, import one stylesheet, and
you have the look with nothing to configure. To make it yours, set a few
variables: [what you do not set keeps the default](#make-it-your-own).

It is a public library: semver, no service coupling, no tenant data.

---

## Install

```bash
npm install @maintainerd/maintainerd-ui
```

`react` and `react-dom` (19+) and `tailwindcss` (v4) are **peer dependencies** —
you already have them. `react-hook-form` is an **optional** peer, needed only if
you import `@maintainerd/maintainerd-ui/form`.

## Use

**1. Your CSS entry** — Tailwind first, then this library:

```css
@import "tailwindcss";
@import "@maintainerd/maintainerd-ui/styles.css";
```

That single import pulls in the whole layered stylesheet (see
[CSS architecture](#css-architecture)). It also registers this package as a
Tailwind source, because Tailwind skips `node_modules` when auto-detecting and
would otherwise generate none of the utility classes baked into these
components. If your build does not honour that, add it yourself:

```css
@source "../node_modules/@maintainerd/maintainerd-ui/dist";
```

**2. Your components:**

```tsx
import { BrandLockup, Button, Card, CardHeader, CardTitle, Table } from "@maintainerd/maintainerd-ui"
```

**3. Optional — the react-hook-form bridge:**

```tsx
import { FormField } from "@maintainerd/maintainerd-ui/form"
```

### Verify it locally

```bash
npm install
npx tsc --noEmit    # type gate
npm run lint        # lint gate + banned-import rule
npm test            # unit tests + dependency policy + CSS contract
npm run build       # dist/ (ESM + .d.ts) and dist/styles/
npm run harness     # the visual harness at http://localhost:5273
```

---

## Make it your own

Branding is an **override**. Each step below is optional and stands on its own.

```css
/* your app's CSS, imported after @maintainerd/maintainerd-ui/styles.css */
:root { --primary: #0f766e; --radius: 10px; }
.dark { --primary: #5eead4; }
```

| You want | Set |
| --- | --- |
| your colour on buttons, links, icons and the chosen menu item | `--primary`, and `--primary-foreground` if white text cannot be read on it. Hover and tint colours follow by themselves |
| rounder or squarer corners | `--radius` |
| another page, card, border or text colour | the names in `styles/tokens/palette.css` |
| one surface to differ, such as pill buttons | its `--md-*` names, such as `--md-button-primary-radius` |

### Let each organization choose

A theme is **what an organization changed, and nothing else**. The library has the
look; the theme goes over it. A theme that changed nothing is empty, and a new
version of the library improves every part nobody changed.

```json
{ "mode": "light", "colors": { "primary": "#0f766e" },
  "components": { "primaryButton": { "borderRadius": "999px" } } }
```

The library has the format, the editor and the preview. A service only keeps the
JSON, so all services, and later one service for all themes, can share it.

```tsx
applyTheme(savedTheme)   // at start; applyTheme(null) is the library's own look

// on the branding page
const [values, setValues] = useState(() => themeValues(savedTheme))
<SettingsSections>
  {THEME_SECTIONS.map((section) => (
    <ThemeSettingsSection key={section.id} section={section} values={values} mode={mode} onChange={setValues} … />
  ))}
</SettingsSections>
<ThemePreview theme={toSavedTheme(values, mode)} brand="Acme" />
save(toSavedTheme(values, mode))   // only what was changed
```

Changing the main colour moves everything that follows it. A part that was changed
itself stays. `ThemeScope` puts a theme on a part of a page, with the real
components in it. An app adds its own settings, such as texts for its sign-in
page, beside these; unknown keys are left alone.

Dark mode is the class `dark` on `<html>`. The look is drawn with the
[Inter](https://rsms.me/inter/) typeface; load it in your app, or the system
typeface is used.

## An app in one screen

```tsx
import { AppShell, BrandLockup, NavigationProvider, SideNav, TopBar } from "@maintainerd/maintainerd-ui"

<NavigationProvider LinkComponent={RouterLink} activePath={pathname}>
  <AppShell
    topBar={<TopBar brand={<BrandLockup identity={{ name: "Secrets", logoUrl: "/logo.svg" }} onDark />} />}
    nav={<SideNav sections={[{ label: "Access", items: [{ title: "Vaults", href: "/vaults", icon: Vault }] }]} />}
  >
    <PageHead icon={Vault} title="Vaults" actions={<Button>New vault</Button>} />
  </AppShell>
</NavigationProvider>
```

| For | Use |
| --- | --- |
| the frame | `AppShell`, `TopBar`, `TopBarButton`, `SideNav` |
| the top of a page and its facts | `PageHead`, `FactList`, `StatusPill`, `InitialsAvatar`, `CopyField` |
| pop-ups and side panels | `DialogHead`, `PickList` with `PickRow` and `PickCount`, `SidePanel` |
| forms | `FormPage`, `FormActions`, `ChoiceCards`, `ImageField`, `SettingsSections` |
| a form in steps | `Wizard`, `StepProgress` |
| explaining how something works | `StepLine`, `FlowSteps`, `SettingsBlock`, `HealthStrip` |
| nothing to show yet | `EmptyState` |

`npm run harness` shows all of them.

---

## What belongs here

- **Presentational React components.** Primitives (`Button`, `Table`, `Dialog`,
  …), and later the composites built from them (data table, form fields, app
  shell).
- **The `--md-*` variable contract** and its default values.
- **Presentational state only** — open/closed, expanded/collapsed, hovered,
  which tab is selected.
- **Accessibility.** Radix primitives keep their semantics; `aria-*` comes along.

## What does not

| Not here | Why | Where instead |
| --- | --- | --- |
| `@reduxjs/toolkit`, `react-redux` | a library-owned store fights the app's store | the service |
| `@tanstack/react-query`, `axios` | a component that fetches decides your cache strategy | the service |
| `react-router-dom` and every other router | two router instances race over `window.history` | [injected](#router-injection) |
| `dompurify`, `qrcode`, service clients | feature dependencies, not primitive ones | the feature |
| A saved theme | the default look, the format and the editor are here; what an organization changed is **data** | the service |
| Business rules, validation schemas, API types | not presentational | the service |

This is not a convention — it is **enforced**. See
[the dependency policy](#the-dependency-policy).

---

## Router injection

Auth's layout, sidebar and nav import `Link` / `Outlet` / `useLocation` from
`react-router-dom`. A library cannot: a consumer on TanStack Router, Next's App
Router or plain anchors would be forced onto react-router, or end up with two
routers fighting over history. So the router is a **prop**.

Two things are injected, both through `NavigationProvider`:

| Input | What it is | Default |
| --- | --- | --- |
| `LinkComponent` | anything that renders an anchor-like element from an `href` | a plain `<a href>` |
| `activePath` | the current path, pushed in by whoever owns routing | `undefined` (nothing is active) |
| `isActive` | the "is this nav item current" rule | exact match, or `activePath` is a descendant of `href` |

With no provider at all, links render as real anchors and nothing is active —
so a consumer with no router needs no setup.

**react-router:**

```tsx
import { Link, useLocation } from "react-router-dom"
import { NavigationProvider, type LinkComponent } from "@maintainerd/maintainerd-ui"

const RouterLink: LinkComponent = ({ href, ...props }) => <Link to={href} {...props} />

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <NavigationProvider LinkComponent={RouterLink} activePath={useLocation().pathname}>
      {children}
    </NavigationProvider>
  )
}
```

**next/link** (already `href`-shaped): `<NavigationProvider LinkComponent={Link} activePath={usePathname()}>`.

**TanStack Router:**
`({ href, ...props }) => <Link to={href} {...props} />` with
`activePath={useRouterState({ select: (s) => s.location.pathname })}`.

Inside the library, `useIsActive(href)` answers "does this paint as current" and
`NavigationLink` renders the injected component. `isActive` is overridable
because prefix-vs-exact matching and search-param handling are product
decisions. The library **never** reads `window.location`: an SSR render and a
`MemoryRouter` test would both be wrong, and a component that reads global
history is not presentational.

Primitives that need to navigate use Radix's `asChild`, so
`<Button asChild><NavigationLink href="/clients">…</NavigationLink></Button>`
keeps the styling attributes and hands the element to your router.

---

## react-hook-form as an optional peer

RHF is the one non-presentational dependency worth an exception (shadcn/ui makes
the same one), because the alternative is every consumer re-implementing the
same name/control/error plumbing. It stays optional through an **entry-point
split**:

| Entry | Contains | Needs RHF |
| --- | --- | --- |
| `@maintainerd/maintainerd-ui` | every primitive, `FieldShell`, `fieldControlProps` | no |
| `@maintainerd/maintainerd-ui/form` | the RHF-bound variants | yes |

Nothing in the root entry imports `src/form/`, so a consumer that never writes
`@maintainerd/maintainerd-ui/form` never resolves `react-hook-form` — the module graphs are
disjoint, and a test asserts it.

The standalone half is a real field scaffold, not a stub:

```tsx
import { FieldShell, fieldControlProps, Input } from "@maintainerd/maintainerd-ui"

<FieldShell fieldId="client-name" label="Client name" error={error} required>
  <Input {...fieldControlProps("client-name", error)} />
</FieldShell>
```

The RHF half binds a controller to exactly that scaffold:

```tsx
import { FormField } from "@maintainerd/maintainerd-ui/form"
import { Input } from "@maintainerd/maintainerd-ui"

<FormField name="clientName" control={control} label="Client name">
  {(field) => <Input {...field} className={field.className} />}
</FormField>
```

## Brand Lockup

`BrandLockup` is the shared console wordmark. By default it renders:

```text
Maintainerd
Opensource Cloud Platform
```

Services can brand it without coupling the library to their store or runtime
config:

```tsx
<BrandLockup
  identity={{ name: "Maintainerd Secret", tagline: "Secrets Management" }}
  mark={<img src="/maintainerd-mark.svg" alt="" aria-hidden="true" />}
/>
```

The defaults live in the component; tenant/company-specific values are still
owned by the consuming service.

> **Note for whoever ports the rest of the form layer:** auth's
> `src/components/form/*` fields are **not** RHF-wired — RHF appears only in
> `src/pages/**`, where each page calls `useForm` and passes `value`/`onChange`
> down. So `FormInputField`, `FormSelectField`, `FormDateField` etc. port into
> the **root** entry, not into `/form`. `/form` is for bindings that genuinely
> need a control.

## Loading, status and toasts

The loading tiers, the status message and the toast helpers both auth apps
use. Every user-visible string is a prop with an English default, so an app
passes its own translations; the package depends on no i18n library.

```tsx
import {
  AppSplash, RouteProgress, TableSkeleton, StatusMessage,
  toasterProps, useColorMode, readableOn,
} from "@maintainerd/maintainerd-ui"

<AppSplash lockup={<BrandLockup />} message={t("status.signingIn")} />   // default "Loading…"
<Suspense fallback={<RouteProgress label={t("status.loadingPage")} />}>  // default "Loading page"
<TableSkeleton rows={5} columns={4} label={t("users.loading")} />        // label is optional
<StatusMessage icon={CircleAlert} tone="danger" variant="shell" title={t("…")} description={t("…")} alert />
<ToastContainer {...toasterProps} theme={useColorMode()} />              // react-toastify stays the app's
```

| Export | Props |
| --- | --- |
| `AppSplash` | `lockup`, `message` (rendered as given, punctuation included; default `"Loading…"`), `delayMs` (150), `className` |
| `RouteProgress` | `label` (accessible name; default `"Loading page"`), `delayMs` (150), `className` |
| `TableSkeleton` / `ListSkeleton` / `FormSkeleton` / `DetailHeaderSkeleton` | `rows`+`columns` / `rows` / `fields` / —, plus `label` and `className` |
| `StatusMessage` | `icon`, `tone` (`neutral` `info` `success` `warning` `danger`), `title`, `description`, `children` (actions), `variant` (`page` \| `shell`), `alert`, `className` |
| `toasterProps`, `useColorMode()` | the shared `<ToastContainer>` props, and `"light"`/`"dark"` following `.dark` on `<html>` |
| `readableOn`, `contrastRatio`, `relativeLuminance` | WCAG contrast helpers for runtime branding |

Accessibility: the splash is a polite, busy `role="status"`; the route bar is a
busy `role="progressbar"` that holds still under `prefers-reduced-motion`; the
skeleton rows are always `aria-hidden`, and a `label` puts them in a
`role="status"` region that announces it; `StatusMessage` uses `role="alert"`
only when `alert` is set.

---

## CSS architecture

The stylesheet is a set of layers. A test asserts that the library reads exactly
the `--md-*` names listed in `tests/fixtures/md-variable-contract.txt`: renaming
one would break looks that organizations saved.

```
styles/
  index.css                    the one import; @imports the layers in order
  tokens/                      what a value IS
    tailwind-theme.css         @custom-variant dark, @theme inline, radius scale
    palette.css                :root — the light default palette
    palette-dark.css           .dark — the dark default palette
  base/                        what the DOCUMENT is
    globals.css                html font-size, border-border, body colours
    browser.css                autofill and native colour-input quirks
  brand/                       what a COMPONENT is — the --md-* contract
    index.css                  the naming rule, and the cascade order below
    shell.css                  body typeface, login/guard page and card
    top-panel.css              app bar and its docked controls
    side-nav.css               sidebar surface, sections, items, sub items
    buttons.css                one block per Button variant, then page actions
    table.css                  container, header, row, cell
    surfaces.css               card, alert
    forms.css                  input, textarea, select/date-picker, overlays
    toggles.css                switch, switch/checkbox sub containers
    listings.css               listing cards, icon containers, option cards
    status-badges.css          the per-status token indirection
  patterns/                    how parts work TOGETHER
    popups.css                 dialog button bar, rows to pick from
    form-page.css              create, edit and settings pages
    tabs.css                   many tabs, keyboard focus
    contrast.css               stronger edges under prefers-contrast: more
  toast.css                    opt-in; react-toastify owns its own variables
```

**The layers are a dependency order and an override order.** Later wins at equal
specificity. Each is importable on its own —
`@maintainerd/maintainerd-ui/styles/brand/buttons.css` — so you can read or replace one
surface instead of one long file.

### The layers

**`tokens/`** declares variables and nothing else. `tailwind-theme.css` maps
them onto Tailwind's `--color-*` namespace with `@theme inline`, which is what
lets a runtime override of `--card` repaint every `bg-card`. `palette.css` /
`palette-dark.css` hold the **defaults**: the maintainerd design. Override the same names at higher specificity and every
component follows.

**`base/`** is the only place bare elements are styled: the root font size (one
number scales the whole app), the global border/outline colour, and the vendor
pseudo-elements no utility class can reach.

**`brand/`** is the look of each surface and the `--md-*` contract. It is always
on. Every value reads `var(--md-…, <default>)`, and the default is written with
the names in `tokens/`, so dark mode and a changed `--primary` follow by
themselves. An app sets only the `--md-*` names somebody changed. **The library
ships names and defaults, never a tenant's values**; tests fail if a `--md-*`
variable is given a value here, or is read without a default.

**`patterns/`** holds what belongs to several parts at once, such as the bar with
the buttons that stays in view in a pop-up.

### The naming rule

```
--md-{surface}[-{state}]-{property}
```

| Part | Values |
| --- | --- |
| `surface` | the component group: `button-primary`, `outline-button`, `table-row`, `sidebar-item`, `top-control`, `input`, `switch`, `listing-item`, `status-<status>`, … |
| `state` | omitted for resting; `active` for a selected nav item |
| `property` | `bg` `hover` `border` `border-width` `radius` `text` `font-size` `height` `padding-x`, plus where applicable `unchecked-bg` `thumb-bg` `thumb-size` `width` `dot` `dot-size` |

So `--md-outline-button-radius` and `--md-table-row-hover` are guessable, and
anything that is not `<surface>-<property>` is a bug. Adding a themeable surface
means one new file and one new prefix in the service-side token map — never a new
naming shape.

**Overriding one thing:**

```css
/* your app's CSS, imported after @maintainerd/maintainerd-ui */
html {
  --md-outline-button-radius: 999px;
}
```

Or at runtime: `document.documentElement.style.setProperty("--md-outline-button-radius", "999px")`.

### Two things that look wrong and are not

- **`!important` on every brand rule.** These rules override Tailwind utility
  classes baked into the components (`bg-primary`, `h-10`, `rounded-md`).
  Utilities and these rules land in different cascade layers with utilities
  winning, so branding cannot take effect without it. Remove it and runtime
  branding silently stops working.
- **Selectors target attributes, never classes.** `data-slot` (every primitive),
  `data-variant` / `data-state` / `data-active` (the variant-bearing ones), and
  `data-md-*` / `data-console-*` / `data-auth-identity-*` (put on a composite by
  the app shell). Styling a Tailwind class here means the next class-name change
  breaks branding. The few class selectors that remain (icon chips, panels inside
  the identity card) are commented where they appear.

### No switch to turn the look on (decision, 0.4.0)

Until 0.4.0 the brand layer waited for `data-md-theme="active"` on `<html>`, and
an app had to load a full set of about 530 values to look right. Every service,
and everyone outside maintainerd, would have needed a copy of those values. Now
the values are the defaults in the library. The attribute is ignored and can be
removed; `data-console-theme`, deprecated in 0.3.0, is gone too.

One attribute remains, for an app that brands only a few surfaces and lets the
rest follow them (the sign-in app of maintainerd-auth):

```html
<html data-md-theme-variant="derived">
```

| Under `derived` | Without it |
| --- | --- |
| Select, dropdown and dialog content use the card tokens, and the dialog draws the card border. | Overlays use the base palette. |
| Muted text and `card-description` inside a card use `--md-listing-meta-text`. | Palette muted text. |
| Icon chips drawn with `bg-muted` in cards and listing items are sized and coloured like `data-md-listing-icon`. | Coloured only, inside listing items. |
| A bordered `role="alert"` box and `[data-md-alert]` use the alert tokens, with the card as fallback. | Only `data-slot="alert"` is branded. |
| A card outranks the listing surface it is combined with (`<Card data-md-listing-item>`). | The listing surface wins. |
| Icon-size primary buttons hover, every button variant sets its font size, link buttons use `--md-ghost-button-text`, and `text-destructive` stays red on ghost buttons. | Not applied. |
| No pressed-state `brightness(0.94)` filter. | Filter on. |
| Listing items and an open select trigger animate and keep their hover colour. | Not applied. |

The variant rules sit at the end of each surface file. Their scope uses
`:where()`, so it adds no specificity.

### Adding a themeable component

1. Put a stable `data-slot` / `data-md-*` attribute on it — never style its
   utility classes.
2. Add its rules to the matching `brand/*.css`, using the naming rule above.
3. Add the new names to `tests/fixtures/md-variable-contract.txt` in the same
   commit; the test will tell you if you missed one.
4. Give every new name its default, `var(--md-…, var(--card))`, from `tokens/`.
   A service that lets organizations change it adds the name to its own editor.

---

## The dependency policy

The rules above are enforced, not documented. `dependency-policy.json` is the
single source of truth, read by two enforcers:

| Enforcer | Catches | Can be bypassed |
| --- | --- | --- |
| `eslint.config.js` — `no-restricted-imports` | a banned import, in your editor | yes, with `eslint-disable` |
| `tests/dependency-policy.test.ts` | three separate gates, below | no |

The test's three gates:

1. **Source** — every import specifier under `src/`. Catches a component
   reaching for `axios` or `react-router-dom`, and asserts `react-hook-form`
   appears only under `src/form/`.
2. **Manifest** — `package.json`'s own fields. Catches "declared but not yet
   imported", and pins `react`/`react-dom` as peers and `react-hook-form` as an
   *optional* peer.
3. **Graph** — the transitive closure of the declared runtime dependencies,
   resolved from `node_modules`. Catches what source scanning cannot: a Radix or
   `cmdk` upgrade that starts depending on a banned package would ship in a
   consumer's bundle even though no file here names it.

To ban something new, add it to `dependency-policy.json`. Both enforcers pick it
up; nothing else to edit.

`tests/css-contract.test.ts` does the same job for the stylesheets: the exact
`--md-*` name set, no literal `--md-*` values, one prefix on every
brand rule, a default for every name, the variant's zero-specificity scope, the layer import order, light/dark palette parity, and that
`tailwindcss` is never imported by the library.

---

## The visual harness

```bash
npm run harness   # http://localhost:5273
```

A plain Vite app in `harness/` rendering every primitive and every variant, with
toggles for **dark** (the `.dark` class), **branded** (a few `--md-*` values set on
`<html>`), **derived** (the variant), and a router-injection probe.
The "Auth app surfaces" section renders the sign-in app's shell attributes. It runs the
same toolchain as the auth console (Vite + `@tailwindcss/vite` v4), so comparing
a `Button` here against auth compares the components, not two build pipelines.

Storybook was the alternative and was not chosen: it adds a second bundler and
~40 dependencies to solve a problem this repo does not have (there is no
per-story documentation site to publish), and it would render the components
through a pipeline that is *not* auth's, which is the one thing this harness is
for. The harness is not published — `package.json` `files` ships only `dist`,
`LICENSE`, `NOTICE` and `README.md`.

The sample brand values live in the harness, deliberately. They are what a
service supplies; the library must never contain them.

---

## Build

**Vite library mode**, not tsup. The reasons, in order:

1. **The harness needs Vite anyway.** The visual comparison against auth is only
   trustworthy if it runs auth's pipeline — Vite with `@tailwindcss/vite` v4.
   Choosing tsup means maintaining two bundlers; choosing Vite means one config
   family (`vite.config.ts`, `vite.harness.config.ts`) and Vitest reading the
   same config.
2. **CSS is a first-class artifact here**, and the correct treatment is *don't
   process it*. The stylesheets contain Tailwind v4 at-rules (`@theme inline`,
   `@custom-variant`, `@source`, `@apply`) that only mean anything inside the
   consumer's Tailwind build. `scripts/copy-styles.mjs` copies
   `src/styles/` → `dist/styles/` verbatim, which also keeps the relative
   `@import` graph intact so individual layers stay importable.
3. **Types come from `vite-plugin-dts`** as one `.d.ts` per module, mirroring the
   JS output, so `./form` resolves its own types rather than pulling the whole
   surface through a rolled-up bundle.

Other build decisions:

- **ESM only.** React 19 + Vite/Next consumers; a CJS build would double the
  output for no consumer.
- **Two entries** (`index`, `form/index`) — the mechanism that makes RHF
  optional.
- **`sideEffects: ["**/*.css"]`.** Every `.js` module is a pure component/type
  export and is safe to drop; the stylesheets are the whole point of importing
  them and must never be tree-shaken.
- **Externals are derived from `package.json`**, so adding a dependency cannot
  silently inline a second copy of Radix into `dist/`.
- **No source maps**, same rule as the console: they would publish the original
  TypeScript source and internal structure.

TypeScript matches auth's `tsconfig.app.json` strictness flag for flag
(`strict`, `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`,
`noFallthroughCasesInSwitch`, `noUncheckedSideEffectImports`,
`verbatimModuleSyntax`). It is one project rather than auth's app/node split, so
that the `tsc --noEmit` gate actually covers `src`, `tests`, the harness and the
build config — a solution-style root with `files: []` would check nothing and
exit 0. `tsconfig.build.json` is the declaration-emit variant.

---

## Repo layout

```
src/
  index.ts                 the root entry's explicit export list
  components/ui/           the primitives, the loading tiers and StatusMessage
  components/patterns/     the parts put together: app frame, page head, pop-ups,
                           steps, choices, forms
  brand/                   BrandLockup and the LayeredShield artwork
  field/                   FieldShell + the control contract (RHF-free)
  form/                    the react-hook-form entry point
  theme/                   what an organization changed: format, editor, preview
  navigation/              router injection
  hooks/use-mobile.ts      the viewport hook Sidebar needs
  lib/utils.ts             cn()
  lib/contrast.ts          WCAG contrast helpers
  lib/toaster.ts           shared toast container props + colour-mode hook
  styles/                  the layered stylesheet
  test/setup.ts            jsdom shims Radix needs
tests/                     dependency policy, CSS contract, public surface
harness/                   the visual harness (not published)
scripts/copy-styles.mjs    src/styles -> dist/styles, verbatim
dependency-policy.json     the ban list, shared by lint and test
```

## Contributing

- **Fidelity outranks taste.** When porting from auth, port the quirk and its
  comment. Do not adjust spacing, radii or variants.
- **No hardcoded brand colours in a component file.** They come from `tokens/`.
- **Comments state constraints and non-obvious reasoning**, never narration.
- **Bump the version and note it in the changelog** on any change to the public
  surface or a variable name.

## License

Apache-2.0. See [LICENSE](./LICENSE) and [NOTICE](./NOTICE). The primitives
derive from [shadcn/ui](https://ui.shadcn.com) (MIT).
