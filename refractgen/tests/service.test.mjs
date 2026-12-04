import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { scanFiles, sampleFiles } from '../shared/scanner.mjs'
const base = process.env.REFRACTGEN_TEST_ORIGIN
test(
  'workspace isolation, CI scopes, team invites, triage, recovery and deletion',
  { skip: !base },
  async () => {
    const root = new URL(base)
    assert.ok(
      ['localhost', '127.0.0.1', '[::1]'].includes(root.hostname),
      'Integration tests use a local database.'
    )
    const pw = 'Local-' + randomUUID(),
      id = randomUUID()
    async function call(path, body, cookie = '', token = '') {
      const res = await fetch(new URL('/api' + path, root), {
        method: body === undefined ? 'GET' : 'POST',
        headers: {
          'content-type': 'application/json',
          ...(cookie ? { cookie } : {}),
          ...(token ? { authorization: 'Bearer ' + token } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      })
      return {
        status: res.status,
        data: await res.json(),
        cookie: res.headers.get('set-cookie')?.split(';')[0],
      }
    }
    const signup = async (n) => {
      const email = n + '-' + id + '@example.invalid'
      const r = await call('/register', {
        name: n,
        email,
        password: pw,
        workspace: n,
        accept: true,
      })
      assert.equal(r.status, 201, JSON.stringify(r.data.error))
      return { ...r, email }
    }
    const owner = await signup('Owner'),
      other = await signup('Reviewer'),
      w = '/w/' + owner.data.workspace
    try {
      const pr = await call(w + '/projects', { name: 'service' }, owner.cookie)
      assert.equal(pr.status, 201)
      const p = w + '/p/' + pr.data.id
      assert.equal((await call(p, undefined, other.cookie)).status, 404)
      assert.equal((await call(p, undefined)).status, 401)
      const report = { ...scanFiles(sampleFiles), requestKey: randomUUID() }
      const s = await call(p + '/scans', report, owner.cookie)
      assert.equal(s.status, 201)
      assert.equal((await call(p + '/scans', report, owner.cookie)).status, 200)
      const scan = p + '/scans/' + s.data.id
      assert.equal(
        (await call(scan, undefined, owner.cookie)).data.findings.length,
        3
      )
      assert.equal(
        (
          await call(
            scan + '/status',
            { index: 0, status: 'In review' },
            owner.cookie
          )
        ).status,
        200
      )
      assert.equal(
        (await call(scan, undefined, owner.cookie)).data.findings[0].status,
        'In review'
      )
      const inbox = await call(
        w + '/findings?severity=High&status=In%20review&q=tls',
        undefined,
        owner.cookie
      )
      assert.equal(inbox.status, 200)
      assert.equal(inbox.data.total, 1)
      assert.equal(inbox.data.items[0].scan, s.data.id)
      assert.equal(inbox.data.items[0].idx, 0)
      assert.equal(
        (await call(w + '/findings', undefined, other.cookie)).status,
        404
      )
      const fromGit = {
        ...report,
        requestKey: randomUUID(),
        source: {
          slug: 'example/repo',
          ref: 'main',
          commit: 'a'.repeat(40),
          folder: 'src',
        },
      }
      assert.equal(
        (await call(w + '/import', fromGit, other.cookie)).status,
        404
      )
      assert.equal(
        (
          await call(
            w + '/import',
            { ...fromGit, source: { ...fromGit.source, folder: 'elsewhere' } },
            owner.cookie
          )
        ).status,
        400
      )
      const imported = await call(w + '/import', fromGit, owner.cookie)
      assert.equal(imported.status, 201, JSON.stringify(imported.data))
      const again = await call(w + '/import', fromGit, owner.cookie)
      assert.equal(again.status, 200)
      assert.deepEqual(imported.data, again.data)
      const importedPath = w + '/p/' + imported.data.project
      const saved = await call(
        importedPath + '/scans/' + imported.data.id,
        undefined,
        owner.cookie
      )
      assert.equal(saved.data.origin, 'GitHub')
      assert.deepEqual(saved.data.source, fromGit.source)
      assert.deepEqual(
        (await call(importedPath, undefined, owner.cookie)).data.source,
        fromGit.source
      )
      assert.equal(
        (
          await call(
            w + '/import',
            { ...fromGit, requestKey: randomUUID() },
            owner.cookie
          )
        ).data.project,
        imported.data.project
      )
      const i = await call(w + '/invites', {}, owner.cookie)
      assert.equal(i.status, 201)
      assert.equal(
        (await call('/join', { token: i.data.token }, other.cookie)).status,
        200
      )
      assert.equal(
        (await call('/join', { token: i.data.token }, other.cookie)).status,
        400
      )
      assert.equal((await call(scan, undefined, other.cookie)).status, 200)
      assert.equal((await call(p + '/token', {}, other.cookie)).status, 403)
      const t = await call(p + '/token', {}, owner.cookie)
      assert.equal(t.status, 201)
      assert.equal(
        (
          await call(
            '/ci/scans',
            { ...report, requestKey: randomUUID() },
            '',
            t.data.token
          )
        ).status,
        201
      )
      await call(p + '/token/revoke', {}, owner.cookie)
      assert.equal(
        (await call('/ci/scans', report, '', t.data.token)).status,
        401
      )
      const me = await call('/me', undefined, other.cookie)
      await call(
        w + '/members/' + me.data.user.id + '/remove',
        {},
        owner.cookie
      )
      assert.equal((await call(p, undefined, other.cookie)).status, 404)
      assert.equal(
        (
          await call('/recover', {
            email: other.email,
            password: pw,
            recovery: other.data.recovery,
          })
        ).status,
        200
      )
      assert.equal(
        (
          await call('/recover', {
            email: other.email,
            password: pw,
            recovery: other.data.recovery,
          })
        ).status,
        400
      )
      assert.equal((await call('/me', undefined, other.cookie)).status, 401)
      other.cookie = (
        await call('/login', { email: other.email, password: pw })
      ).cookie
    } finally {
      for (const user of [other, owner])
        assert.equal(
          (await call('/account/delete', { password: pw }, user.cookie)).status,
          200
        )
    }
  }
)
