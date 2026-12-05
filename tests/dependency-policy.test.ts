/**
 * The check that keeps rule 1 ("UI only") true in six months.
 *
 * Three independent gates, because each catches something the others cannot:
 *
 *  1. SOURCE  — every import specifier under src/. Catches the obvious case: a
 *               component reaching for axios or react-router-dom.
 *  2. MANIFEST— package.json's own dependency fields. Catches "we added it as a
 *               dependency but haven't imported it yet", and pins where react,
 *               react-dom and react-hook-form are declared.
 *  3. GRAPH   — the transitive closure of the declared runtime dependencies,
 *               resolved from node_modules. Catches the case source scanning
 *               cannot see: a Radix or cmdk upgrade that starts depending on a
 *               banned package, which would ship in a consumer's bundle even
 *               though no file here names it.
 *
 * An ESLint rule (eslint.config.js) duplicates gate 1 for editor feedback. This
 * file is the authority, because lint can be disabled per-line and this cannot.
 */
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative, resolve } from "node:path"
import { describe, expect, it } from "vitest"

import {
  ALLOWED_RHF_PREFIX,
  BANNED_PACKAGES,
  BANNED_SCOPE_PREFIXES,
  OPTIONAL_PEER,
  isBanned,
} from "./dependency-policy"

// process.cwd() rather than import.meta.url: under the jsdom environment
// import.meta.url is not a file:// URL. Vitest roots the run at the project
// directory, and the assertion below fails loudly if that ever changes.
const ROOT = resolve(process.cwd())
const SRC = join(ROOT, "src")

interface Manifest {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
  peerDependenciesMeta?: Record<string, { optional?: boolean }>
}

const manifest = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as Manifest

function walk(dir: string, extensions: string[]): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) return walk(full, extensions)
    return extensions.some((extension) => entry.endsWith(extension)) ? [full] : []
  })
}

/**
 * Static import/export specifiers plus dynamic import() and require(). Regex
 * rather than a parser: a parser can be defeated by syntax it does not know,
 * whereas this over-matches (a specifier inside a comment still fails the test),
 * and over-matching is the safe direction for a ban list.
 */
const SPECIFIER_PATTERN =
  /(?:\bfrom\s*|\bimport\s*|\brequire\s*\(\s*)["']([^"']+)["']/g

function specifiersOf(file: string): string[] {
  const source = readFileSync(file, "utf8")
  return [...source.matchAll(SPECIFIER_PATTERN)].map((match) => match[1])
}

const sourceFiles = walk(SRC, [".ts", ".tsx"])

describe("dependency policy — source", () => {
  it("scans a non-trivial number of files", () => {
    // Guards against a refactor that moves src/ and quietly makes the whole
    // suite vacuous.
    expect(sourceFiles.length).toBeGreaterThan(25)
  })

  it.each(sourceFiles.map((file) => [relative(ROOT, file), file] as const))(
    "%s imports no banned package",
    (_label, file) => {
      const offenders = specifiersOf(file).filter(isBanned)
      expect(offenders).toEqual([])
    },
  )

  it(`imports ${OPTIONAL_PEER} only from ${ALLOWED_RHF_PREFIX}`, () => {
    const offenders = sourceFiles
      .filter((file) => {
        const specifiers = specifiersOf(file)
        return specifiers.some(
          (specifier) =>
            specifier === OPTIONAL_PEER || specifier.startsWith(`${OPTIONAL_PEER}/`),
        )
      })
      .map((file) => relative(ROOT, file).replace(/\\/g, "/"))
      .filter((path) => !path.startsWith(ALLOWED_RHF_PREFIX))

    expect(offenders).toEqual([])
  })

  it("keeps the root entry free of the optional peer", () => {
    // The entry-point split is the mechanism that makes RHF optional; if the
    // root barrel ever re-exports src/form, the split is decorative.
    const rootBarrel = readFileSync(join(SRC, "index.ts"), "utf8")
    expect(rootBarrel).not.toMatch(/["']\.\/form/)
  })
})

describe("dependency policy — manifest", () => {
  it("declares no banned package in any dependency field", () => {
    const declared = [
      ...Object.keys(manifest.dependencies ?? {}),
      ...Object.keys(manifest.devDependencies ?? {}),
      ...Object.keys(manifest.peerDependencies ?? {}),
    ]
    expect(declared.filter(isBanned)).toEqual([])
  })

  it("keeps react and react-dom as peers, never as runtime dependencies", () => {
    for (const name of ["react", "react-dom"]) {
      expect(manifest.peerDependencies?.[name], `${name} peer range`).toBeTruthy()
      expect(manifest.dependencies?.[name], `${name} must not be a dependency`).toBeUndefined()
    }
  })

  it(`declares ${OPTIONAL_PEER} as an optional peer`, () => {
    expect(manifest.peerDependencies?.[OPTIONAL_PEER]).toBeTruthy()
    expect(manifest.peerDependenciesMeta?.[OPTIONAL_PEER]?.optional).toBe(true)
    expect(manifest.dependencies?.[OPTIONAL_PEER]).toBeUndefined()
  })

  it("marks the stylesheets as the only side effects", () => {
    const sideEffects = (manifest as unknown as { sideEffects?: unknown }).sideEffects
    expect(sideEffects).toEqual(["**/*.css"])
  })
})

describe("dependency policy — transitive graph", () => {
  /**
   * Resolves each runtime dependency's own package.json and follows its
   * `dependencies` breadth-first. Only runtime deps are followed: a dependency's
   * devDependencies and its optional peers never reach a consumer's bundle.
   */
  function transitiveRuntimeClosure(roots: string[]): Set<string> {
    const seen = new Set<string>()
    const queue = [...roots]

    while (queue.length > 0) {
      const name = queue.shift()!
      if (seen.has(name)) continue
      seen.add(name)

      let nested: Manifest
      try {
        nested = JSON.parse(
          readFileSync(join(ROOT, "node_modules", name, "package.json"), "utf8"),
        ) as Manifest
      } catch {
        // Not installed (an unmet optional peer, or a workspace-hoisted layout).
        // Nothing to follow; the manifest gate already covered the declaration.
        continue
      }
      queue.push(...Object.keys(nested.dependencies ?? {}))
    }

    return seen
  }

  it("has no banned package anywhere under the declared runtime dependencies", () => {
    const closure = transitiveRuntimeClosure(Object.keys(manifest.dependencies ?? {}))

    // Sanity: the closure must actually have been walked, or the assertion below
    // passes for the wrong reason (e.g. node_modules absent).
    expect(closure.size).toBeGreaterThan(Object.keys(manifest.dependencies ?? {}).length)

    const offenders = [...closure].filter(isBanned).sort()
    expect(offenders).toEqual([])
  })

  it("has the ban list wired to the matcher", () => {
    // A typo'd entry in BANNED_PACKAGES would silently ban nothing.
    for (const banned of BANNED_PACKAGES) {
      expect(isBanned(banned), banned).toBe(true)
      expect(isBanned(`${banned}/sub/path`), `${banned} subpath`).toBe(true)
    }
    for (const prefix of BANNED_SCOPE_PREFIXES) {
      expect(isBanned(`${prefix}some-service-client`), prefix).toBe(true)
    }
    expect(isBanned("@maintainerd/maintainerd-ui")).toBe(false)
    expect(isBanned("react")).toBe(false)
    // Substring near-misses must not be swept up.
    expect(isBanned("react-router-flavoured-thing")).toBe(false)
  })
})
