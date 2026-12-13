import {
  readFileSync,
  writeFileSync,
  readdirSync,
  cpSync,
  mkdirSync,
} from 'node:fs'
import { createHash } from 'node:crypto'
const files = [
  'index.html',
  'manifest.webmanifest',
  'style.css',
  'icon.svg',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png',
  'sky.png',
  'sprites.png',
  'stories.png',
  'ASSET_LICENSES.md',
  ...['src', 'audio', 'fonts'].flatMap((dir) =>
    readdirSync(dir)
      .filter((f) => !f.match(/fraunces|bowlby/))
      .map((f) => dir + '/' + f),
  ),
]
const hash = createHash('sha256')
for (const f of files) hash.update(f).update(readFileSync(f))
const worker = readFileSync('tools/sw.txt', 'utf8')
hash.update(worker)
const js =
  'const version="' +
  hash.digest('hex').slice(0, 14) +
  '",files=' +
  JSON.stringify(files) +
  '\n' +
  worker
writeFileSync('sw.js', js)
mkdirSync('dist', { recursive: true })
for (const f of [...files, 'sw.js']) cpSync(f, 'dist/' + f)
