import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import react from "@vitejs/plugin-react"
import dts from "vite-plugin-dts"
import { defineConfig } from "vitest/config"

const pkg = JSON.parse(
  readFileSync(fileURLToPath(new URL("./package.json", import.meta.url)), "utf8"),
) as { dependencies: Record<string, string>; peerDependencies: Record<string, string> }

/**
 * A library never bundles a declared dependency — the consumer's installer
 * deduplicates it. Deriving the external list from package.json means adding a
 * dependency cannot silently inline a second copy of Radix into dist/.
 */
const external = [
  ...Object.keys(pkg.dependencies),
  ...Object.keys(pkg.peerDependencies),
].map((name) => new RegExp(`^${name.replace(/[/\\^$*+?.()|[\]{}]/g, "\\$&")}(\\/|$)`))

export default defineConfig({
  plugins: [
    react(),
    dts({
      tsconfigPath: "./tsconfig.build.json",
      // One .d.ts per module, mirroring the JS output, so `./form` resolves its
      // own types instead of pulling the whole surface through a rolled-up bundle.
      rollupTypes: false,
    }),
  ],
  build: {
    // Two entries, not one: `./form` must be a separate module graph or the
    // optional react-hook-form peer reaches consumers who only import ".".
    lib: {
      entry: {
        index: "src/index.ts",
        "form/index": "src/form/index.ts",
      },
      formats: ["es"],
    },
    // Never emit source maps — same rule as the console: they would publish the
    // original TypeScript source and internal structure of the library.
    sourcemap: false,
    rollupOptions: {
      external,
      output: {
        // Code shared by both entries lands in one chunk. Named explicitly so a
        // published artifact is not called after whichever module happened to
        // seed it.
        chunkFileNames: "shared/[name]-[hash].js",
      },
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    css: false,
    testTimeout: 15000,
    coverage: {
      provider: "v8",
      reporter: ["text", "text-summary", "lcov"],
      include: ["src/**"],
      exclude: ["**/*.test.{ts,tsx}", "**/*.d.ts", "src/test/**", "src/**/index.ts"],
    },
  },
})
