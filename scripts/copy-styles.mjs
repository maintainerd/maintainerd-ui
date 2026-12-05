/**
 * Copies src/styles/ → dist/styles/ verbatim.
 *
 * The stylesheets are deliberately NOT run through Vite. They contain Tailwind
 * v4 at-rules (@theme inline, @custom-variant, @source, @apply) that only mean
 * anything inside the CONSUMER's Tailwind build; processing them here would
 * either resolve them against this package's non-existent Tailwind context or
 * inline a second copy of Tailwind's output into every consumer.
 *
 * Copying also keeps the relative @import graph intact, so
 * `@maintainerd/maintainerd-ui/styles/brand/buttons.css` is importable on its own — that is
 * what makes the layering navigable rather than a single generated blob.
 */
import { cp, mkdir, rm } from "node:fs/promises"
import { fileURLToPath } from "node:url"

const from = fileURLToPath(new URL("../src/styles", import.meta.url))
const to = fileURLToPath(new URL("../dist/styles", import.meta.url))

await rm(to, { recursive: true, force: true })
await mkdir(to, { recursive: true })
await cp(from, to, { recursive: true })

console.log(`[copy-styles] ${from} -> ${to}`)
