import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { bodyLimit } from 'hono/body-limit'
import {
  authRoutes,
  who,
  fail,
  rate,
  query,
  label,
  now,
  secret,
  digest,
} from './auth.js'
import {
  byRule,
  statuses,
  findingKey,
  safePath,
  supported,
  limits,
} from '../shared/scanner.mjs'
import { validSource } from '../shared/github.mjs'
import { pages } from '../shared/pages.mjs'
import { explain } from './ai.js'

const app = new Hono()
app.use('*', async (c, next) => {
  const url = new URL(c.req.url)
  const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if (url.hostname === 'www.refractgen.tech') {
    url.hostname = 'refractgen.tech'
    url.protocol = 'https:'
    return c.redirect(url.toString(), 308)
  }
  if (!isLocal && url.protocol === 'http:') {
    url.protocol = 'https:'
    return c.redirect(url.toString(), 308)
  }
  await next()
  if (!isLocal) c.header('Strict-Transport-Security', 'max-age=31536000')
  c.header('X-Content-Type-Options', 'nosniff')
  c.header('Referrer-Policy', 'no-referrer')
  c.header('X-Frame-Options', 'DENY')
  c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  c.header(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://api.github.com https://raw.githubusercontent.com; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'"
  )
  if (c.req.path.startsWith('/api/')) c.header('Cache-Control', 'no-store')
})
app.use(
  '/api/*',
  bodyLimit({
    maxSize: 90000,
    onError: (c) => c.json({ error: 'The report is too large.' }, 413),
  })
)
app.use('/api/*', async (c, next) => {
  if (!['GET', 'HEAD'].includes(c.req.method)) {
    if (!c.req.header('content-type')?.startsWith('application/json'))
      fail(415, 'Use a JSON request.')
    const origin = c.req.header('origin')
    if (origin && origin !== new URL(c.req.url).origin)
      fail(403, 'Use the same site to complete this action.')
  }
  await next()
})
authRoutes(app)
const rows = async (stmt) => (await stmt.all()).results
async function workspace(c, ownerOnly = false) {
  const user = await who(c)
  const ws = await query(
    c,
    'SELECT w.id,w.name,w.owner FROM workspaces w JOIN members m ON m.workspace=w.id WHERE w.id=? AND m.user=?',
    c.req.param('ws'),
    user.id
  ).first()
  if (!ws) fail(404, 'Workspace unavailable.')
  if (ownerOnly && ws.owner !== user.id)
    fail(403, 'Only the workspace owner can do that.')
  return { user, ws }
}
async function project(c, ownerOnly = false) {
  const { ws } = await workspace(c, ownerOnly)
  const repo = await query(
    c,
    'SELECT id,name FROM projects WHERE id=? AND workspace=?',
    c.req.param('repo'),
    ws.id
  ).first()
  if (!repo) fail(404, 'Repository unavailable.')
  return repo
}
app.get('/api/me', async (c) => {
  const user = await who(c)
  const workspaces = await rows(
    query(
      c,
      'SELECT w.id,w.name,w.owner FROM workspaces w JOIN members m ON m.workspace=w.id WHERE m.user=? ORDER BY w.name,w.id',
      user.id
    )
  )
  return c.json({ user, workspaces, ai: !!c.env.GROQ_API_KEY })
})
app.get('/api/w/:ws', async (c) => {
  const { ws, user } = await workspace(c)
  const projects = await rows(
    query(
      c,
      'SELECT p.id,p.name,p.created,(SELECT COUNT(*) FROM scans s WHERE s.project=p.id) AS scans,(SELECT MAX(created) FROM scans s WHERE s.project=p.id) AS latest FROM projects p WHERE workspace=? ORDER BY p.name',
      ws.id
    )
  )
  const members = await rows(
    query(
      c,
      'SELECT u.id,u.name,u.email FROM users u JOIN members m ON m.user=u.id WHERE m.workspace=? ORDER BY u.name',
      ws.id
    )
  )
  const invitations = await rows(
    query(
      c,
      'SELECT hash AS id,expires FROM invitations WHERE workspace=? AND expires>? ORDER BY expires DESC',
      ws.id,
      now()
    )
  )
  return c.json({
    workspace: ws,
    projects,
    members,
    invitations: ws.owner === user.id ? invitations : [],
  })
})
app.get('/api/w/:ws/findings', async (c) => {
  const { ws } = await workspace(c)
  const search = (c.req.query('q') || '').trim().toLowerCase()
  const status = c.req.query('status') || ''
  const severity = c.req.query('severity') || ''
  const page = Number(c.req.query('page') || 0)
  if (
    search.length > 120 ||
    (status && !statuses.includes(status)) ||
    (severity && !['Critical', 'High', 'Medium'].includes(severity)) ||
    !Number.isInteger(page) ||
    page < 0 ||
    page > 400
  )
    fail(400, 'Use valid finding filters.')
  const ruleInfo = Object.values(byRule).map(({ id, title, severity }) => ({
    id,
    title,
    severity,
  }))
  const sql = `WITH findings AS (
      SELECT p.id AS project, p.name AS repository, s.id AS scan, f.key AS idx,
             f.value->>'$.rule' AS rule, f.value->>'$.path' AS path, f.value->>'$.line' AS line,
             COALESCE(t.status, 'Open') AS status, r.value->>'$.title' AS title,
             r.value->>'$.severity' AS severity
      FROM projects p JOIN scans s ON s.id=(
        SELECT recent.id FROM scans recent WHERE recent.project=p.id ORDER BY recent.created DESC,recent.rowid DESC LIMIT 1
      )
      JOIN json_each(s.findings) f
      JOIN json_each(?) r ON r.value->>'$.id'=f.value->>'$.rule'
      LEFT JOIN triage t ON t.project=p.id AND t.finding=json_array(f.value->>'$.rule',f.value->>'$.path',f.value->>'$.line')
      WHERE p.workspace=?
    ) SELECT project,repository,scan,idx,rule,path,line,status,COUNT(*) OVER() AS total FROM findings
    WHERE (?='' OR status=?) AND (?='' OR severity=?)
      AND instr(lower(repository||' '||path||' '||rule||' '||title),?)>0
    ORDER BY CASE severity WHEN 'Critical' THEN 0 WHEN 'High' THEN 1 ELSE 2 END,repository,path,line,idx
    LIMIT 25 OFFSET ?`
  const items = await rows(
    query(
      c,
      sql,
      JSON.stringify(ruleInfo),
      ws.id,
      status,
      status,
      severity,
      severity,
      search,
      page * 25
    )
  )
  return c.json({ items, total: items[0]?.total || 0 })
})
app.post('/api/w/:ws/projects', async (c) => {
  const { ws } = await workspace(c),
    name = label((await c.req.json()).name),
    id = crypto.randomUUID()
  try {
    const added = await query(
      c,
      'INSERT INTO projects SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM projects WHERE workspace=?)<50',
      id,
      ws.id,
      name,
      now(),
      ws.id
    ).run()
    if (!added.meta.changes)
      fail(409, 'This workspace has reached its 50-repository limit.')
  } catch (e) {
    if (String(e).includes('UNIQUE'))
      fail(409, 'A repository already uses this name.')
    throw e
  }
  return c.json({ id }, 201)
})
app.post('/api/w/:ws/invites', async (c) => {
  const { ws } = await workspace(c, true),
    token = secret()
  await rate(c, 'invite', 20, 3600, ws.id)
  await query(
    c,
    'INSERT INTO invitations VALUES(?,?,?)',
    await digest(token),
    ws.id,
    now() + 86400
  ).run()
  return c.json({ token }, 201)
})
app.post('/api/w/:ws/invites/:id/revoke', async (c) => {
  const { ws } = await workspace(c, true)
  await query(
    c,
    'DELETE FROM invitations WHERE workspace=? AND hash=?',
    ws.id,
    c.req.param('id')
  ).run()
  return c.json({ ok: true })
})
app.post('/api/join', async (c) => {
  const user = await who(c),
    hash = await digest(label((await c.req.json()).token, 100))
  await rate(c, 'join', 20, 3600, user.id)
  const [joined, removed] = await c.env.DB.batch([
    query(
      c,
      'INSERT OR IGNORE INTO members SELECT workspace,? FROM invitations WHERE hash=? AND expires>?',
      user.id,
      hash,
      now()
    ),
    query(
      c,
      'DELETE FROM invitations WHERE hash=? AND expires>? RETURNING workspace',
      hash,
      now()
    ),
  ])
  if (!removed.results.length)
    fail(400, 'This invitation expired or has already been used.')
  return c.json({ workspace: removed.results[0].workspace })
})
app.post('/api/w/:ws/members/:member/remove', async (c) => {
  const { ws } = await workspace(c, true),
    member = c.req.param('member')
  if (member === ws.owner)
    fail(400, 'The workspace owner must remain a member.')
  await query(
    c,
    'DELETE FROM members WHERE workspace=? AND user=?',
    ws.id,
    member
  ).run()
  return c.json({ ok: true })
})
const prefix = '/api/w/:ws/p/:repo'
app.get(prefix, async (c) => {
  const repo = await project(c)
  const scans = await rows(
    query(
      c,
      'SELECT id,created,files,origin,json_array_length(findings) AS total FROM scans WHERE project=? ORDER BY created DESC,rowid DESC',
      repo.id
    )
  )
  const token = await query(
    c,
    'SELECT created FROM tokens WHERE project=?',
    repo.id
  ).first()
  const source = await query(
    c,
    'SELECT g.slug,g.ref,g.commit_sha AS "commit",g.folder FROM github_sources g JOIN scans s ON s.id=g.scan WHERE s.project=? ORDER BY s.created DESC,s.rowid DESC LIMIT 1',
    repo.id
  ).first()
  return c.json({ repo, scans, token, source })
})
app.post(prefix + '/delete', async (c) => {
  const repo = await project(c, true)
  await query(c, 'DELETE FROM projects WHERE id=?', repo.id).run()
  return c.json({ ok: true })
})
app.post(prefix + '/token', async (c) => {
  const repo = await project(c, true),
    token = 'rg_ci_' + secret()
  await query(
    c,
    'INSERT INTO tokens VALUES(?,?,?) ON CONFLICT(project) DO UPDATE SET hash=excluded.hash,created=excluded.created',
    await digest(token),
    repo.id,
    now()
  ).run()
  return c.json({ token }, 201)
})
app.post(prefix + '/token/revoke', async (c) => {
  const repo = await project(c, true)
  await query(c, 'DELETE FROM tokens WHERE project=?', repo.id).run()
  return c.json({ ok: true })
})
async function saveScan(c, repo, origin, ws) {
  const b = await c.req.json()
  if (
    !b ||
    !Number.isInteger(b.files) ||
    b.files < 1 ||
    b.files > limits.files ||
    !Array.isArray(b.findings) ||
    b.findings.length > limits.findings ||
    typeof b.requestKey !== 'string' ||
    !/^[a-zA-Z0-9-]{12,80}$/.test(b.requestKey)
  )
    fail(400, 'Invalid scan report.')
  const seen = new Set(),
    findings = []
  for (const f of b.findings) {
    if (
      !f ||
      typeof f.rule !== 'string' ||
      !Object.hasOwn(byRule, f.rule) ||
      !safePath(f.path) ||
      !supported(f.path) ||
      !Number.isInteger(f.line) ||
      f.line < 1 ||
      f.line > limits.fileBytes + 1
    )
      fail(400, 'Invalid finding in report.')
    const record = { rule: f.rule, path: f.path, line: f.line },
      key = findingKey(record)
    if (!seen.has(key)) findings.push(record)
    seen.add(key)
  }
  if (new Set(findings.map((f) => f.path)).size > b.files)
    fail(400, 'The finding paths exceed the declared file count.')
  const source = b.source
  if (
    (source !== undefined && (origin === 'CI' || !validSource(source))) ||
    (ws && !source)
  )
    fail(400, 'Invalid GitHub source information.')
  if (
    source?.folder &&
    findings.some((f) => !f.path.startsWith(source.folder + '/'))
  )
    fail(400, 'A finding is outside the selected folder.')
  await rate(c, 'scan', 120, 3600, ws?.id || repo.id)
  const id = crypto.randomUUID()
  const where = ws ? 'workspace=? AND name=?' : 'id=?'
  const params = ws ? [ws.id, source.slug.toLowerCase()] : [repo.id]
  const projectId = '(SELECT id FROM projects WHERE ' + where + ')'
  const statements = []
  if (ws)
    statements.push(
      query(
        c,
        'INSERT OR IGNORE INTO projects (id,workspace,name,created) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM projects WHERE workspace=?)<50',
        crypto.randomUUID(),
        ...params,
        now(),
        ws.id
      )
    )
  statements.push(
    query(
      c,
      'INSERT OR IGNORE INTO scans (id,project,request_key,created,files,origin,findings) SELECT ?,id,?,?,?,?,? FROM projects WHERE ' +
        where,
      id,
      b.requestKey,
      now(),
      b.files,
      source ? 'GitHub' : origin,
      JSON.stringify(findings),
      ...params
    )
  )
  if (source)
    statements.push(
      query(
        c,
        'INSERT INTO github_sources (scan,slug,ref,commit_sha,folder) SELECT id,?,?,?,? FROM scans WHERE id=?',
        source.slug,
        source.ref,
        source.commit,
        source.folder,
        id
      )
    )
  statements.push(
    query(
      c,
      'DELETE FROM scans WHERE id IN (SELECT id FROM scans WHERE project=' +
        projectId +
        ' ORDER BY created DESC,rowid DESC LIMIT -1 OFFSET 100)',
      ...params
    ),
    query(
      c,
      'SELECT id,project FROM scans WHERE project=' +
        projectId +
        ' AND request_key=?',
      ...params,
      b.requestKey
    )
  )
  const results = await c.env.DB.batch(statements)
  const saved = results.at(-1).results[0]
  if (!saved) fail(409, 'This workspace has reached its 50-repository limit.')
  return c.json(saved, saved.id === id ? 201 : 200)
}
app.post('/api/w/:ws/import', async (c) =>
  saveScan(c, null, 'Browser', (await workspace(c)).ws)
)
app.post(prefix + '/scans', async (c) =>
  saveScan(c, await project(c), 'Browser')
)
app.post('/api/ci/scans', async (c) => {
  const bearer = c.req
    .header('authorization')
    ?.match(/^Bearer (rg_ci_[a-f0-9]{64})$/)?.[1]
  if (!bearer) fail(401, 'A repository token is required.')
  const repo = await query(
    c,
    'SELECT project AS id FROM tokens WHERE hash=?',
    await digest(bearer)
  ).first()
  if (!repo) fail(401, 'The repository token is invalid or revoked.')
  return saveScan(c, repo, 'CI')
})
async function scan(c) {
  const repo = await project(c)
  const result = await query(
    c,
    'SELECT id,findings,files,created,origin FROM scans WHERE id=? AND project=?',
    c.req.param('scan'),
    repo.id
  ).first()
  if (!result) fail(404, 'Scan unavailable.')
  return { repo, result: { ...result, findings: JSON.parse(result.findings) } }
}
app.get(prefix + '/scans/:scan', async (c) => {
  const { repo, result } = await scan(c)
  const records = await rows(
    query(
      c,
      "SELECT finding,status FROM triage WHERE project=? AND finding IN (SELECT json_array(value->>'$.rule',value->>'$.path',value->>'$.line') FROM json_each(?))",
      repo.id,
      JSON.stringify(result.findings)
    )
  )
  const source = await query(
    c,
    'SELECT slug,ref,commit_sha AS "commit",folder FROM github_sources WHERE scan=?',
    result.id
  ).first()
  const states = new Map(records.map((r) => [r.finding, r.status]))
  return c.json({
    ...result,
    ...(source && { source }),
    findings: result.findings.map((f) => ({
      ...f,
      status: states.get(findingKey(f)) || 'Open',
    })),
  })
})
app.post(prefix + '/scans/:scan/status', async (c) => {
  const { repo, result } = await scan(c),
    b = await c.req.json(),
    f = result.findings[b.index]
  if (!Number.isInteger(b.index) || !f || !statuses.includes(b.status))
    fail(400, 'Choose a valid finding and status.')
  await query(
    c,
    'INSERT INTO triage VALUES(?,?,?,?) ON CONFLICT(project,finding) DO UPDATE SET status=excluded.status,updated=excluded.updated',
    repo.id,
    findingKey(f),
    b.status,
    now()
  ).run()
  return c.json({ ok: true })
})
app.post(prefix + '/scans/:scan/explain', async (c) => {
  const { repo, result } = await scan(c),
    b = await c.req.json(),
    f = result.findings[b.index]
  if (!Number.isInteger(b.index) || !f) fail(400, 'Select a finding.')
  if (!c.env.GROQ_API_KEY)
    fail(
      503,
      'AI review is unavailable. The rule guidance below is available offline.'
    )
  await rate(c, 'explain', 30, 3600, repo.id)
  await rate(c, 'explain-service', 1000, 86400, 'service')
  try {
    return c.json({ note: await explain(byRule[f.rule], c.env.GROQ_API_KEY) })
  } catch {
    fail(
      503,
      'The AI provider could not return a note. Use the rule guidance or try again later.'
    )
  }
})
app.onError((e, c) =>
  c.json(
    {
      error:
        e instanceof HTTPException
          ? e.message
          : e instanceof SyntaxError
            ? 'Send valid JSON.'
            : 'The request could not be completed. Try again.',
    },
    e instanceof HTTPException ? e.status : e instanceof SyntaxError ? 400 : 500
  )
)
app.all('/api/*', (c) => c.json({ error: 'API route unavailable.' }, 404))
app.on(['GET', 'HEAD'], '*', async (c) => {
  const url = new URL(c.req.url),
    path = url.pathname.replace(/\/+$/, '') || '/'
  if (Object.hasOwn(pages, path))
    url.pathname = path === '/' ? '/index.html' : path + '/index.html'
  const res = await c.env.ASSETS.fetch(new Request(url, c.req.raw))
  if (res.status !== 404 && path !== '/404') return res
  url.pathname = '/404/index.html'
  const missing = await c.env.ASSETS.fetch(new Request(url, c.req.raw))
  return new Response(missing.body, { status: 404, headers: missing.headers })
})
export default {
  fetch: app.fetch,
  async scheduled(_, env) {
    await env.DB.batch(
      ['sessions', 'invitations', 'rate_limits'].map((table) =>
        env.DB.prepare('DELETE FROM ' + table + ' WHERE expires<=?').bind(now())
      )
    )
  },
}
