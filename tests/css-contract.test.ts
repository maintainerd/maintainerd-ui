/**
 * The stylesheets are a published contract, not implementation detail: three
 * consoles set --md-* variables and expect this library to read them, and every
 * component's Tailwind classes resolve through the tokens/ palette. Renaming a
 * variable or dropping a rule is a silent, invisible-in-CI regression — the
 * build still passes and the UI just stops being branded. Hence these tests.
 */
import { readFileSync, readdirSync } from "node:fs"
import { join, resolve } from "node:path"
import { describe, expect, it } from "vitest"

// process.cwd() rather than import.meta.url: under the jsdom environment
// import.meta.url is not a file:// URL. Vitest roots the run at the project
// directory, and the assertion below fails loudly if that ever changes.
const ROOT = resolve(process.cwd())
const STYLES = join(ROOT, "src", "styles")
const BRAND = join(STYLES, "brand")

/**
 * These files document the contract in prose, and the prose names variables and
 * at-rules ("--md-status-<status>-*", '@import "tailwindcss"'). Every assertion
 * below is about RULES, so comments are stripped first — otherwise the docs
 * would fail the tests that exist to protect what the docs describe.
 */
const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "")

const read = (...segments: string[]) => stripComments(readFileSync(join(...segments), "utf8"))

/** The brand group files, excluding their index. */
const brandFiles = readdirSync(BRAND)
  .filter((name) => name.endsWith(".css") && name !== "index.css")
  .sort()

const brandCss = brandFiles.map((name) => read(BRAND, name)).join("\n")
const allCss = [
  read(STYLES, "index.css"),
  read(STYLES, "tokens", "tailwind-theme.css"),
  read(STYLES, "tokens", "palette.css"),
  read(STYLES, "tokens", "palette-dark.css"),
  read(STYLES, "base", "globals.css"),
  read(STYLES, "base", "browser.css"),
  read(BRAND, "index.css"),
  brandCss,
].join("\n")

/** The theme scope every brand rule starts with (0.3.0). */
const SCOPE = ':is(html[data-md-theme="active"], html[data-console-theme="active"])'
/** The opt-in "derived" variant's scope; :where() adds no specificity. */
const VARIANT_SCOPE = 'html[data-md-theme="active"]:where([data-md-theme-variant="derived"])'

/** Each rule's selector list and declaration block (the brand files are flat). */
function rulesIn(css: string): { selector: string; body: string }[] {
  return css
    .split("}")
    .map((block) => block.split("{"))
    .filter((parts) => parts.length === 2 && parts[0].trim().length > 0)
    .map(([selector, body]) => ({ selector: selector.trim(), body }))
}

/** Every individual selector, split out of its comma-separated list. */
function selectorsIn(css: string): string[] {
  return rulesIn(css).flatMap(({ selector }) =>
    // Split on the commas between selectors, not the ones inside :is()/:not().
    selector.split(/,(?![^(]*\))/).map((part) => part.trim()),
  )
}

function mdVariablesIn(css: string): Set<string> {
  return new Set(css.match(/--md-[a-z0-9-]+/g) ?? [])
}

const expectedContract = new Set(
  read(ROOT, "tests", "fixtures", "md-variable-contract.txt")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#")),
)

describe("--md-* branding contract", () => {
  it("reads exactly the variable names the auth console defines", () => {
    const actual = mdVariablesIn(allCss)

    const missing = [...expectedContract].filter((name) => !actual.has(name)).sort()
    const extra = [...actual].filter((name) => !expectedContract.has(name)).sort()

    expect({ missing, extra }).toEqual({ missing: [], extra: [] })
  })

  it("declares no --md-* value — the contract is names only", () => {
    // A `--md-…: <value>` declaration anywhere would be this library shipping a
    // tenant's branding. The one legal shape is the status-badge indirection,
    // which assigns a --md-* variable FROM another --md-* variable.
    const declarations = [...allCss.matchAll(/(--md-[a-z0-9-]+)\s*:\s*([^;]+);/g)]
    const withLiteralValues = declarations
      .filter(([, , value]) => !value.trim().startsWith("var("))
      .map(([, name, value]) => `${name}: ${value.trim()}`)

    expect(withLiteralValues).toEqual([])
  })

  it("scopes every brand rule to the theme attribute", () => {
    // A brand rule that escapes the scope would apply unbranded, overriding the
    // palette for consumers who never opted in.
    const offenders = brandFiles.flatMap((name) =>
      selectorsIn(read(BRAND, name))
        .filter((selector) => !selector.startsWith(SCOPE) && !selector.startsWith(VARIANT_SCOPE))
        .map((selector) => `${name}: ${selector}`),
    )

    expect(offenders).toEqual([])
  })
})

describe("theme scope attribute (0.3.0)", () => {
  const allBrand = [brandCss, read(STYLES, "base", "browser.css")].join("\n")

  it("accepts data-md-theme and the deprecated data-console-theme in one :is()", () => {
    // :is() keeps the specificity of the 0.2.0 `html[data-console-theme]` prefix,
    // so the cascade between brand rules is the same under either attribute.
    // Every occurrence of the legacy attribute must sit inside that pair: a bare
    // one would be a rule that ignores data-md-theme.
    const legacy = allBrand.split('html[data-console-theme="active"]').length - 1
    const paired = allBrand.split(SCOPE).length - 1
    expect(paired).toBeGreaterThan(0)
    expect(legacy).toBe(paired)
  })

  it("keeps the variant opt-in, specificity-neutral and off the legacy attribute", () => {
    const variantSelectors = brandFiles.flatMap((name) =>
      selectorsIn(read(BRAND, name)).filter((selector) => selector.includes("data-md-theme-variant")),
    )
    expect(variantSelectors.length).toBeGreaterThan(0)
    for (const selector of variantSelectors) {
      expect(selector.startsWith(VARIANT_SCOPE), selector).toBe(true)
      expect(selector).not.toContain("data-console-theme")
    }
  })

  it("gives every --md-* read in a rule identity relies on a fallback", () => {
    // Identity sets only the variables a tenant configured, so a variable read
    // without a fallback there renders `unset`. The console sets every name.
    const identityRules = brandFiles.flatMap((name) =>
      rulesIn(read(BRAND, name)).filter(
        ({ selector }) =>
          selector.includes("data-md-theme-variant") ||
          /\[data-(auth-identity|md-top-panel|md-top-logo-label|md-top-logout|md-sidebar)/.test(selector),
      ),
    )
    const bare = identityRules.flatMap(({ selector, body }) =>
      [...body.matchAll(/var\((--md-[a-z0-9-]+)\)/g)].map((match) => `${selector.split("\n")[0]} → ${match[1]}`),
    )

    expect(identityRules.length).toBeGreaterThan(0)
    expect(bare).toEqual([])
  })

  it("brands identity's auth shell and card surfaces", () => {
    const shell = read(BRAND, "shell.css")
    for (const attribute of ["data-auth-identity-shell", "data-auth-identity-account-shell", "data-auth-identity-card"]) {
      expect(shell).toContain(`${SCOPE} [${attribute}]`)
    }
    // A tenant page background may be a gradient, so the shell sets `background`.
    expect(shell).toMatch(/\[data-auth-identity-account-shell\] \{\s*background: var\(--md-auth-page-bg, /)
  })

  it("reads --md-side-panel-section-text under a section's own text colour", () => {
    expect(read(BRAND, "side-nav.css")).toContain(
      "var(--md-sidebar-section-text, var(--md-side-panel-section-text, var(--muted-foreground)))",
    )
  })
})

describe("stylesheet layering", () => {
  it("imports the layers in dependency order from one entry", () => {
    const entry = read(STYLES, "index.css")
    const imports = [...entry.matchAll(/@import\s+"([^"]+)"/g)].map((match) => match[1])

    expect(imports).toEqual([
      "tw-animate-css",
      "./tokens/tailwind-theme.css",
      "./tokens/palette.css",
      "./tokens/palette-dark.css",
      "./base/globals.css",
      "./base/browser.css",
      "./brand/index.css",
      "./toast.css",
    ])
  })

  it("never imports Tailwind itself", () => {
    // A library that imports tailwindcss duplicates the consumer's preflight and
    // theme, and the duplication is only visible in a browser.
    expect(allCss).not.toMatch(/@import\s+"tailwindcss"/)
  })

  it("registers itself as a Tailwind source", () => {
    // Without this, Tailwind's node_modules exclusion means none of the utility
    // classes baked into these components are generated in a consumer's build.
    expect(read(STYLES, "index.css")).toMatch(/@source\s+"\.\.\/"/)
  })

  it("lists every brand group file in brand/index.css, in cascade order", () => {
    const imports = [...read(BRAND, "index.css").matchAll(/@import\s+"\.\/([^"]+)"/g)].map(
      (match) => match[1],
    )

    // Order is the extracted-from-auth order and is load-bearing: later files
    // override earlier ones at equal specificity.
    expect(imports).toEqual([
      "shell.css",
      "top-panel.css",
      "side-nav.css",
      "buttons.css",
      "table.css",
      "surfaces.css",
      "forms.css",
      "toggles.css",
      "listings.css",
      "status-badges.css",
    ])
    expect([...imports].sort()).toEqual(brandFiles)
  })

  it("keeps the semantic palette and its dark counterpart in step", () => {
    // A variable that exists only in light mode renders as `unset` in dark.
    const namesIn = (css: string) =>
      new Set((css.match(/^\s*(--[a-z0-9-]+):/gm) ?? []).map((line) => line.trim().slice(0, -1)))

    const light = namesIn(read(STYLES, "tokens", "palette.css"))
    const dark = namesIn(read(STYLES, "tokens", "palette-dark.css"))

    // --radius is a light-only structural token in the source console; it is not
    // a colour and is not re-declared for dark mode.
    const lightOnly = [...light].filter((name) => !dark.has(name)).sort()
    const darkOnly = [...dark].filter((name) => !light.has(name)).sort()

    expect(lightOnly).toEqual(["--radius"])
    expect(darkOnly).toEqual([])
  })
})

describe("focus and invalid states (UIX-203)", () => {
  const forms = read(BRAND, "forms.css")

  it("lets focus and aria-invalid repaint the !important resting border", () => {
    expect(forms).toMatch(/\):focus-visible\s*\{\s*border-color:\s*var\(--ring\)\s*!important;/)
    expect(forms).toMatch(/\)\[aria-invalid="true"\]\s*\{\s*border-color:\s*var\(--destructive\)\s*!important;/)
    // Invalid comes after focus so an invalid field keeps its red border while focused.
    expect(forms.indexOf("[aria-invalid")).toBeGreaterThan(forms.indexOf(":focus-visible"))
  })

  it("never uses a half-alpha or 3px focus ring in a primitive", () => {
    const ui = join(ROOT, "src", "components", "ui")
    const sources = readdirSync(ui)
      .filter((name) => name.endsWith(".tsx") && !name.endsWith(".test.tsx"))
      .map((name) => readFileSync(join(ui, name), "utf8"))
      .join("\n")
    expect(sources).not.toMatch(/ring-ring\/50|ring-\[3px\]|ring-destructive\/(20|40)/)
    expect(read(STYLES, "base", "globals.css")).not.toMatch(/outline-ring\/50/)
  })
})
