import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import { HTTPException } from 'hono/http-exception'

export const fail = (status, message) => {
  throw new HTTPException(status, { message })
}
export const now = () => Math.floor(Date.now() / 1000)
const hex = (data) =>
  Array.from(new Uint8Array(data), (b) => b.toString(16).padStart(2, '0')).join(
    ''
  )
export const secret = () => hex(crypto.getRandomValues(new Uint8Array(32)))
export const digest = async (value) =>
  hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)))
export const query = (c, sql, ...args) => c.env.DB.prepare(sql).bind(...args)
export function label(value, max = 80) {
  if (
    typeof value !== 'string' ||
    !value.trim() ||
    value.trim().length > max ||
    /[\x00-\x1f\x7f]/.test(value)
  )
    fail(400, 'Enter a valid name of up to ' + max + ' characters.')
  return value.trim()
}
function email(value) {
  if (
    typeof value !== 'string' ||
    value.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
  )
    fail(400, 'Enter a valid email address.')
  return value.trim().toLowerCase()
}
function password(value) {
  if (typeof value !== 'string' || value.length < 12 || value.length > 128)
    fail(400, 'Use a password between 12 and 128 characters.')
  return value
}
async function hashPassword(value, salt = secret()) {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(value),
    'PBKDF2',
    false,
    ['deriveBits']
  )
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      iterations: 100000,
      salt: enc.encode(salt),
    },
    key,
    256
  )
  return salt + '.' + hex(bits)
}
async function verify(value, stored) {
  const computed = await hashPassword(value, stored.split('.')[0])
  const a = new TextEncoder().encode(computed),
    b = new TextEncoder().encode(stored)
  return a.length === b.length && crypto.subtle.timingSafeEqual(a, b)
}
function options(c) {
  return {
    httpOnly: true,
    secure: new URL(c.req.url).protocol === 'https:',
    sameSite: 'Strict',
    path: '/',
    maxAge: 604800,
  }
}
async function session(c, user) {
  const plain = secret()
  await query(
    c,
    'INSERT INTO sessions VALUES(?,?,?)',
    await digest(plain),
    user,
    now() + 604800
  ).run()
  setCookie(c, 'rg_session', plain, options(c))
}
export async function who(c) {
  const token = getCookie(c, 'rg_session')
  const user =
    token?.length === 64 &&
    (await query(
      c,
      'SELECT u.id,u.name,u.email FROM users u JOIN sessions s ON s.user=u.id WHERE s.hash=? AND s.expires>?',
      await digest(token),
      now()
    ).first())
  if (!user) fail(401, 'Sign in to open your workspace.')
  return user
}
export async function rate(
  c,
  action,
  max,
  seconds,
  scope = c.req.header('CF-Connecting-IP') || 'local'
) {
  const window = Math.floor(now() / seconds)
  const key = await digest(JSON.stringify([action, scope, window]))
  const row = await query(
    c,
    'INSERT INTO rate_limits VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET hits=hits+1 RETURNING hits',
    key,
    (window + 1) * seconds
  ).first()
  if (row.hits > max)
    fail(429, 'This action has reached its rate limit. Try again later.')
}
export function authRoutes(app) {
  app.post('/api/register', async (c) => {
    await rate(c, 'signup', 12, 3600)
    const b = await c.req.json(),
      address = email(b.email),
      name = label(b.name),
      workspace = label(b.workspace)
    const stored = await hashPassword(password(b.password))
    if (b.accept !== true)
      fail(400, 'Accept the terms and privacy policy to create an account.')
    const id = crypto.randomUUID(),
      ws = crypto.randomUUID(),
      recovery = secret()
    try {
      await c.env.DB.batch([
        query(
          c,
          'INSERT INTO users VALUES(?,?,?,?,?,?,?)',
          id,
          name,
          address,
          stored,
          await digest(recovery),
          now(),
          '2026-12-04'
        ),
        query(c, 'INSERT INTO workspaces VALUES(?,?,?)', ws, workspace, id),
        query(c, 'INSERT INTO members VALUES(?,?)', ws, id),
      ])
    } catch (e) {
      if (String(e).includes('UNIQUE'))
        fail(
          409,
          'This account could not be created. Try signing in or recovering access.'
        )
      throw e
    }
    await session(c, id)
    return c.json({ recovery, workspace: ws }, 201)
  })
  app.post('/api/login', async (c) => {
    await rate(c, 'login', 45, 900)
    const b = await c.req.json(),
      address = email(b.email)
    await rate(c, 'account-login', 12, 900, address)
    const u = await query(
      c,
      'SELECT id,password FROM users WHERE email=?',
      address
    ).first()
    const ok = await verify(
      password(b.password),
      u?.password || '0'.repeat(64) + '.' + '0'.repeat(64)
    )
    if (!ok || !u) fail(401, 'The email address or password did not match.')
    await session(c, u.id)
    return c.json({ ok: true })
  })
  app.post('/api/recover', async (c) => {
    await rate(c, 'recovery', 12, 3600)
    const b = await c.req.json(),
      address = email(b.email),
      stored = await hashPassword(password(b.password))
    const recovery = secret(),
      old = await digest(label(b.recovery, 100))
    const [, updated] = await c.env.DB.batch([
      query(
        c,
        'DELETE FROM sessions WHERE user=(SELECT id FROM users WHERE email=? AND recovery=?) RETURNING user',
        address,
        old
      ),
      query(
        c,
        'UPDATE users SET password=?, recovery=? WHERE email=? AND recovery=?',
        stored,
        await digest(recovery),
        address,
        old
      ),
    ])
    if (!updated.meta.changes)
      fail(400, 'The account and recovery key did not match.')
    return c.json({ recovery })
  })
  app.post('/api/logout', async (c) => {
    const old = getCookie(c, 'rg_session')
    if (old)
      await query(
        c,
        'DELETE FROM sessions WHERE hash=?',
        await digest(old)
      ).run()
    deleteCookie(c, 'rg_session', { path: '/' })
    return c.json({ ok: true })
  })
  app.post('/api/account/delete', async (c) => {
    const u = await who(c),
      b = await c.req.json()
    await rate(c, 'delete-account', 6, 900, u.id)
    const stored = await query(
      c,
      'SELECT password FROM users WHERE id=?',
      u.id
    ).first()
    if (!(await verify(password(b.password), stored.password)))
      fail(403, 'The password did not match.')
    const result = await query(
      c,
      'DELETE FROM users WHERE id=? AND NOT EXISTS(SELECT 1 FROM workspaces w JOIN members m ON m.workspace=w.id WHERE w.owner=? AND m.user<>?)',
      u.id,
      u.id,
      u.id
    ).run()
    if (!result.meta.changes)
      fail(
        409,
        'Remove the other members of your owned workspace before deleting your account.'
      )
    deleteCookie(c, 'rg_session', { path: '/' })
    return c.json({ ok: true })
  })
}
