/** Serves /out the way a static host does: folders use index.html, unknown paths get 404.html. */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { createGzip } from "node:zlib";

const port = Number(process.argv[2] ?? 3100);
const root = join(import.meta.dirname, "..", "out");
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".woff2": "font/woff2", ".json": "application/json", ".webmanifest": "application/manifest+json",
};
createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname));
  let file = join(root, path);
  let status = 200;
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith("/")) return res.writeHead(301, { location: `${path}/` }).end();
    file = join(file, "index.html");
  }
  if (!file.startsWith(root) || !existsSync(file)) [file, status] = [join(root, "404.html"), 404];
  const type = types[extname(file)] ?? "application/octet-stream";
  const zip = /text|javascript|json|svg|xml/.test(type) && /gzip/.test(req.headers["accept-encoding"] ?? "");
  res.writeHead(status, { "content-type": type, "cache-control": "max-age=600", ...(zip && { "content-encoding": "gzip" }) });
  const body = createReadStream(file);
  (zip ? body.pipe(createGzip()) : body).pipe(res);
}).listen(port, () => console.log(`http://localhost:${port}`));
