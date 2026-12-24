import { build } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { resolve } from "node:path"
import { readFileSync, writeFileSync } from "node:fs"
import { createHash } from "node:crypto"
const dist = "portfolio-assets/dist"
function config(server) {
  return {
    configFile: false,
    base: "./",
    publicDir: false,
    resolve: { alias: { "@": resolve("src") } },
    plugins: [react(), ...(server ? [] : [tailwindcss()])],
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    build: {
      ssr: server,
      outDir: server ? ".cache/ssr" : dist,
      emptyOutDir: true,
      cssCodeSplit: false,
      assetsInlineLimit: 0,
      rolldownOptions: {
        input: server ? "tools/render.tsx" : "src/client.tsx",
        output: {
          format: server ? "es" : "iife",
          entryFileNames: server ? "render.mjs" : "site.js",
          assetFileNames: "[name][extname]",
        },
      },
    },
  }
}
await build(config(false))
await build(config(true))
const { render } = await import("../.cache/ssr/render.mjs")
function version(file) {
  const name = dist + "/" + file
  return name + "?v=" + createHash("sha256").update(readFileSync(name)).digest("hex").slice(0, 10)
}
for (const page of ["index", "single", "play", "pigorcbusters-privacy", "confetti-flip-privacy"]) {
  const html = render(page, version("style.css"), version("site.js"))
  writeFileSync(page + ".html", html + "\n")
}
