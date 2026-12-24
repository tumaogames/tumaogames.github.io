import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"

const mime = {
  css: "text/css",
  js: "text/javascript",
  woff2: "font/woff2",
  svg: "image/svg+xml",
  webp: "image/webp",
  pdf: "application/pdf",
  html: "text/html",
  jpg: "image/jpeg",
  png: "image/png",
  ogg: "audio/ogg",
}
export async function serve(root, port = 0) {
  const server = createServer(async (req, res) => {
    try {
      const file =
        decodeURIComponent(new URL(req.url, "http://localhost").pathname).slice(1) || "index.html"
      const ext = file.split(".").pop()
      if (
        !/^(?:(?:index|play|single|confetti-flip-privacy|pigorcbusters-privacy)\.html|tumaogames\.jpg|Art S\. Zolina III-Resume\.pdf|(?:images|portfolio-assets(?:\/dist|\/art|\/sfx)?)\/[a-zA-Z0-9_-]+\.[a-z0-9]+)$/.test(
          file,
        ) ||
        !Object.hasOwn(mime, ext)
      )
        throw Error()
      const buf = await readFile(resolve(root, file))
      res.writeHead(200, { "Content-Type": mime[ext], "Cache-Control": "no-store" })
      res.end(buf)
    } catch {
      res.writeHead(404)
      res.end()
    }
  })
  await new Promise((done, fail) =>
    server.on("error", fail).listen(port, "127.0.0.1", () => done()),
  )
  return { server, url: "http://127.0.0.1:" + server.address().port }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { url } = await serve(".", Number(process.env.PORT || 4173))
  console.log("Portfolio preview at " + url)
}
