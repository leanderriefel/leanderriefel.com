import react from "@vitejs/plugin-react"
import { createElement } from "react"
import { renderToString } from "react-dom/server"
import { defineConfig, runnerImport } from "vite"
import type { Plugin } from "vite"
import { wgslVitePlugin } from "vgpu/client"

/** Puts the page into index.html, so the text is there before any script runs. */
const prerender = (): Plugin => ({
  name: "prerender",
  async transformIndexHtml(html) {
    const { module } = await runnerImport<typeof import("./src/home")>("./src/home.tsx", {
      plugins: [wgslVitePlugin()],
    })
    return html.replace("<!--home-->", () => renderToString(createElement(module.Home)))
  },
})

export default defineConfig({
  plugins: [wgslVitePlugin(), react(), prerender()],
})
