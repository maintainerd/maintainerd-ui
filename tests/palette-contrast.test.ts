/**
 * The token files must keep every pair the components render at WCAG 2.2 AA
 * (DESIGN-SYSTEM.md 3.5; port of contrast_check.py's proposed pairs).
 */
import { readFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { contrastRatio } from "../src/lib/contrast"

const TOKENS = join(resolve(process.cwd()), "src", "styles", "tokens")

function tokens(file: string): Record<string, string> {
  const css = readFileSync(join(TOKENS, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
  return Object.fromEntries([...css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1].slice(2), m[2].trim()]))
}

/** What CSS paints for color-mix(in srgb, a share, b). */
function mixColors(a: string, b: string, share: number): string {
  const channel = (hex: string, at: number) => Number.parseInt(hex.slice(at, at + 2), 16)
  return `#${[1, 3, 5].map((at) => Math.round(channel(a, at) * share + channel(b, at) * (1 - share)).toString(16).padStart(2, "0")).join("")}`
}

/** The colour a token ends up with, through var() and color-mix(). */
function painted(all: Record<string, string>, value: string): string {
  const reference = value.match(/^var\(--([a-z0-9-]+)\)$/)
  if (reference) return painted(all, all[reference[1]])
  const mix = value.match(/^color-mix\(in srgb, (\S+) (\d+)%, (\S+)\)$/)
  return mix ? mixColors(painted(all, mix[1]), painted(all, mix[3]), Number(mix[2]) / 100) : value
}

const TEXT = 4.5
const UI = 3

// [foreground, background, minimum]
const PAIRS: [string, string, number][] = [
  ["foreground", "background", TEXT],
  ["foreground", "card", TEXT],
  ["foreground", "popover", TEXT],
  ["accent-foreground", "accent", TEXT],
  ["foreground", "selected", TEXT],
  ["muted-foreground", "background", TEXT],
  ["muted-foreground", "card", TEXT],
  ["muted-foreground", "muted", TEXT],
  ["muted-foreground", "accent", TEXT],
  ["muted-foreground", "selected", TEXT],
  ["secondary-foreground", "secondary", TEXT],
  ["primary-foreground", "primary", TEXT],
  ["primary-foreground", "primary-hover", TEXT],
  ["primary-foreground", "primary-active", TEXT],
  ["primary", "card", TEXT],
  ["primary", "background", TEXT],
  ["destructive-foreground", "destructive", TEXT],
  ["destructive-foreground", "destructive-hover", TEXT],
  // The edge of an input is light by choice of the design; patterns/contrast.css
  // brings back 3:1 for whoever asks the system for more contrast. A checkbox
  // and a switch have nothing but their box, so they keep 3:1 for everyone.
  ["checkbox-border", "card", UI],
  ["switch-off", "card", UI],
  ["sidebar-item", "sidebar", TEXT],
  ["top-bar-foreground", "top-bar", TEXT],
  ["top-bar-control-foreground", "top-bar", TEXT],
  ["ink-accent", "ink", TEXT],
  ["tint-foreground", "tint", TEXT],
  ["ring", "card", UI],
  ["ring", "background", UI],
  ["ring", "popover", UI],
  // What the brand layer's var(--md-*, fallback) values paint when a themed app
  // leaves a variable unset (0.3.0, UIX-210): side-nav labels, items and the
  // hovered/active item, and the card.
  ["sidebar-foreground", "sidebar", TEXT],
  ["muted-foreground", "sidebar", TEXT],
  ["foreground", "accent", TEXT],
  ["card-foreground", "card", TEXT],
]

describe.each([
  ["light", "palette.css"],
  ["dark", "palette-dark.css"],
])("%s palette meets WCAG 2.2 AA", (_mode, file) => {
  const t = tokens(file)
  it.each(PAIRS)("%s on %s", (fg, bg, min) => {
    const [front, back] = [painted(t, t[fg]), painted(t, t[bg])]
    expect(front, fg).toMatch(/^#[0-9a-f]{6}$/i)
    expect(back, bg).toMatch(/^#[0-9a-f]{6}$/i)
    expect(contrastRatio(front, back)).toBeGreaterThanOrEqual(min)
  })
})
