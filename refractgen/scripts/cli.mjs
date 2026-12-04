import { readdir, readFile, stat } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { supported, limits, scanFiles } from '../shared/scanner.mjs'
const skipped = new Set([
  '.git',
  'node_modules',
  'vendor',
  'dist',
  'build',
  'coverage',
  '.next',
  '.venv',
  '__pycache__',
])
async function main() {
  const dir = resolve(process.argv[2] || '.'),
    files = []
  let bytes = 0
  async function walk(prefix = '') {
    const entries = await readdir(join(dir, prefix), { withFileTypes: true })
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      const path = prefix ? prefix + '/' + entry.name : entry.name
      if (entry.isDirectory()) {
        if (!skipped.has(entry.name)) await walk(path)
        continue
      }
      if (
        !entry.isFile() ||
        !supported(path) ||
        path.endsWith('refractgen-scan.mjs')
      )
        continue
      const full = join(dir, path),
        size = (await stat(full)).size
      bytes += size
      if (
        files.length >= limits.files ||
        size > limits.fileBytes ||
        bytes > limits.totalBytes
      )
        throw Error('Scan limits exceeded. Choose a smaller directory.')
      files.push({ path, text: await readFile(full, 'utf8') })
    }
  }
  await walk()
  const report = scanFiles(files)
  if (!process.env.REFRACTGEN_TOKEN) {
    console.log(JSON.stringify(report, null, 2))
    return
  }
  const endpoint = new URL(
    '/api/ci/scans',
    process.env.REFRACTGEN_URL || 'https://refractgen.tech'
  )
  if (
    endpoint.protocol !== 'https:' &&
    !['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname)
  )
    throw Error('Use HTTPS to publish a scan.')
  const response = await fetch(endpoint, {
    method: 'POST',
    redirect: 'error',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + process.env.REFRACTGEN_TOKEN,
    },
    body: JSON.stringify({ ...report, requestKey: randomUUID() }),
    signal: AbortSignal.timeout(30000),
  })
  if (!response.ok)
    throw Error('Report upload failed (HTTP ' + response.status + ').')
  const result = await response.json()
  console.log(
    'Published scan ' +
      result.id +
      ' with ' +
      report.findings.length +
      ' findings.'
  )
}
main().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
