import { build } from 'esbuild'
import { mkdir, cp, writeFile, rm, mkdtemp } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { pages } from '../shared/pages.mjs'

const out = resolve('dist')
await rm(out, { recursive: true, force: true })
await mkdir(join(out, 'assets'), { recursive: true })
await mkdir(join(out, 'downloads'), { recursive: true })
await cp('public', out, { recursive: true })
const client = await build({
  entryPoints: ['src/client.jsx'],
  bundle: true,
  minify: true,
  write: false,
  format: 'esm',
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'eof',
})
const code = client.outputFiles[0].contents
const hash = (data) =>
  createHash('sha256').update(data).digest('hex').slice(0, 12)
const js = '/assets/client-' + hash(code) + '.js'
await writeFile(out + js, code)
const css = (
  await build({
    entryPoints: ['src/site.css'],
    bundle: false,
    minify: true,
    write: false,
  })
).outputFiles[0].contents
const sheet = '/assets/site-' + hash(css) + '.css'
await writeFile(out + sheet, css)
await build({
  entryPoints: ['scripts/cli.mjs'],
  outfile: join(out, 'downloads/refractgen-scan.mjs'),
  bundle: true,
  minify: false,
  format: 'esm',
  platform: 'node',
  target: 'node22',
})
const temp = await mkdtemp(resolve('.build-'))
try {
  const server = join(temp, 'app.mjs')
  await build({
    entryPoints: ['src/app.jsx'],
    outfile: server,
    bundle: true,
    format: 'esm',
    platform: 'node',
    external: ['react', 'react-dom'],
    define: { 'process.env.NODE_ENV': '"production"' },
  })
  const { App } = await import(pathToFileURL(server))
  for (const [path, [title, description]] of Object.entries(pages)) {
    const dir = join(out, path)
    await mkdir(dir, { recursive: true })
    const markup = renderToString(createElement(App, { path }))
    const publicPage = ![
      '/app',
      '/join',
      '/404',
      '/login',
      '/register',
      '/recover',
    ].includes(path)
    const metadata = publicPage
      ? '<link rel="canonical" href="https://refractgen.tech' + path + '">'
      : '<meta name="robots" content="noindex">'
    const html =
      '<!doctype html><html lang="en" data-page="' +
      path +
      '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#101113"><title>' +
      title +
      ' | RefractGen</title><meta name="description" content="' +
      description +
      '"><meta property="og:title" content="' +
      title +
      ' | RefractGen"><meta property="og:description" content="' +
      description +
      '"><meta property="og:image" content="https://refractgen.tech/brand/prism.webp">' +
      metadata +
      '<link rel="icon" href="/brand/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="' +
      sheet +
      '"></head><body><div id="root">' +
      markup +
      '</div><script type="module" src="' +
      js +
      '"></script></body></html>'
    await writeFile(join(dir, 'index.html'), html)
  }
} finally {
  await rm(temp, { recursive: true, force: true })
}
console.log(
  'Built ' +
    Object.keys(pages).length +
    ' pages, browser application and standalone CLI.'
)
