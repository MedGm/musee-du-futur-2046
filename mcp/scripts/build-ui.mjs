import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const ui = new URL('../ui/', import.meta.url)
const output = new URL('../dist/ui/', import.meta.url)
const css = await readFile(new URL('style.css', ui), 'utf8')
await mkdir(output, { recursive: true })
for (const name of ['quiz', 'newspaper']) {
  const bundle = await build({
    entryPoints: [fileURLToPath(new URL(name + '.js', ui))],
    format: 'iife',
    bundle: true,
    minify: true,
    write: false,
  })
  const script = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
  await writeFile(new URL(name + '.html', output), `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Musée du Futur</title><style>${css}</style></head>
<body><main id="card" aria-live="polite"></main><script>${script}</script></body></html>`)
}
