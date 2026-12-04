import test from 'node:test'
import assert from 'node:assert/strict'
import {
  repositoryLink,
  scanGitHub,
  sourceLink,
  validSource,
} from '../shared/github.mjs'

const url = 'https://github.com/team/repo'
const sha = 'a'.repeat(40),
  branch = 'feature/scan'
function fixture({ privateRepo = false, truncated = false, size = 12 } = {}) {
  const calls = []
  const tree = 'b'.repeat(40),
    subtree = 'c'.repeat(40),
    blob = 'd'.repeat(40)
  async function request(endpoint, options) {
    calls.push({ url: new URL(endpoint), options })
    const path = new URL(endpoint).pathname
    const json = (value) => Response.json(value)
    if (path === '/repos/team/repo')
      return json({
        default_branch: branch,
        full_name: 'team/repo',
        private: privateRepo,
      })
    if (path.endsWith('/commits/feature%2Fscan'))
      return json({ sha, commit: { tree: { sha: tree } } })
    if (path.endsWith(tree))
      return json({ tree: [{ type: 'tree', path: 'src', sha: subtree }] })
    if (path.endsWith(subtree))
      return json({
        truncated,
        tree: [
          { type: 'blob', mode: '100644', sha: blob, path: 'test #1.py', size },
          { type: 'blob', mode: '120000', sha: blob, path: 'link.py', size },
          {
            type: 'blob',
            mode: '100644',
            sha: blob,
            path: 'vendor/ignored.py',
            size,
          },
        ],
      })
    if (
      path.endsWith('/git/blobs/' + blob) ||
      path.endsWith('/' + sha + '/src/test%20%231.py')
    )
      return new Response('DEBUG = True')
    throw Error('Unexpected request')
  }
  return { request, calls }
}
test('only HTTPS GitHub repository links are accepted', () => {
  assert.deepEqual(repositoryLink(url + '.git/'), {
    slug: 'team/repo',
    tree: '',
  })
  for (const bad of [
    'http://github.com/team/repo',
    'https://github.com.example.org/team/repo',
    'https://u:p@github.com/team/repo',
    url + '/issues',
    url + '?access=secret',
  ])
    assert.throws(() => repositoryLink(bad))
  assert.equal(
    validSource({ slug: 'team/..', ref: branch, commit: sha, folder: '' }),
    false
  )
})
test('imports a specific Git tree and links findings to its immutable revision', async () => {
  const { request, calls } = fixture()
  const report = await scanGitHub({ url, folder: 'src', request })
  assert.equal(report.files, 1)
  assert.equal(report.findings.length, 1)
  assert.equal(
    sourceLink(report.source, report.findings[0]),
    url + '/blob/' + sha + '/src/test%20%231.py#L1'
  )
  assert.equal(calls.at(-1).url.hostname, 'raw.githubusercontent.com')
  for (const { options } of calls)
    assert.equal(options.headers.Authorization, undefined)
})
test('a private token is confined to GitHub API requests and excluded from the report', async () => {
  const { calls, request } = fixture({ privateRepo: true })
  const report = await scanGitHub({
    url,
    folder: 'src',
    token: 'test-credential',
    request,
  })
  for (const { url, options } of calls) {
    assert.equal(url.hostname, 'api.github.com')
    assert.equal(options.headers.Authorization, 'Bearer test-credential')
    assert.equal(options.credentials, 'omit')
    assert.equal(options.redirect, 'error')
  }
  assert.ok(!JSON.stringify(report).includes('test-credential'))
})
test('incomplete and oversized selections fail before any file download', async () => {
  for (const config of [{ truncated: true }, { size: 300000 }]) {
    const { calls, request } = fixture(config)
    await assert.rejects(
      scanGitHub({ url, folder: 'src', request }),
      /smaller folder/
    )
    assert.equal(calls.length, 4)
  }
})

test('a pasted branch and folder link resolves the selected source', async () => {
  const { request } = fixture()
  const report = await scanGitHub({
    url: url + '/tree/feature/scan/src',
    request,
  })
  assert.equal(report.source.ref, branch)
  assert.equal(report.source.folder, 'src')
})
test('reports when GitHub will reset a request limit', async () => {
  await assert.rejects(
    scanGitHub({
      url,
      request: async () =>
        new Response('', {
          status: 403,
          headers: {
            'x-ratelimit-remaining': '0',
            'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 900),
          },
        }),
    }),
    /Retry after/
  )
})
