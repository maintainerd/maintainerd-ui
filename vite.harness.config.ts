import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

/**
 * The visual harness — a plain Vite app, deliberately the same toolchain the
 * auth console runs (Vite + @tailwindcss/vite v4). Comparing a primitive here
 * against auth is then a comparison of the components, not of two build
 * pipelines. It resolves the library from src/ so an edit shows up on save.
 */
export default defineConfig({
  root: fileURLToPath(new URL("./harness", import.meta.url)),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@maintainerd/maintainerd-ui": fileURLToPath(new URL("./src/index.ts", import.meta.url)),
    },
  },
  build: {
    outDir: fileURLToPath(new URL("./harness-dist", import.meta.url)),
    emptyOutDir: true,
  },
  server: { port: 5273 },
})
