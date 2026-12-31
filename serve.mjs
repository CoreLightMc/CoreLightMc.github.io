// Shows public/ on http://localhost:4173 while you work on the site.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(new URL('.', import.meta.url)), 'public')
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json' }
createServer(async (q, r) => {
  let p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname))
  if (/[\\/]$/.test(p)) p += 'index.html'
  try {
    const b = await readFile(join(root, p))
    r.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(b)
  } catch { r.writeHead(404).end('Not found') }
}).listen(4173, '127.0.0.1', () => console.log('http://localhost:4173'))
