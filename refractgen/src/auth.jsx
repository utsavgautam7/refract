import React, { useEffect, useState } from 'react'
import { KeyRound, ShieldCheck } from 'lucide-react'
import { api, CopyText, ErrorBox } from './ui.jsx'
export function Auth({ path }) {
  const create = path === '/register',
    recover = path === '/recover'
  const [key, setKey] = useState(''),
    [err, setErr] = useState(''),
    [busy, setBusy] = useState(false)
  const title = create
    ? 'Create your workspace'
    : recover
      ? 'Recover your account'
      : 'Sign in'
  async function submit(e) {
    e.preventDefault()
    setErr('')
    setBusy(true)
    const data = Object.fromEntries(new FormData(e.currentTarget))
    try {
      const result = await api(
        create ? '/register' : recover ? '/recover' : '/login',
        { ...data, accept: data.accept === 'on' }
      )
      if (result.recovery) setKey(result.recovery)
      else
        location.assign(sessionStorage.getItem('rg_invite') ? '/join' : '/app')
    } catch (e) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="authpage">
      <div className="authcard">
        <div className="authicon">{key ? <ShieldCheck /> : <KeyRound />}</div>
        <h1>{key ? 'Save your recovery key' : title}</h1>
        {key ? (
          <>
            <p>
              Keep this key in a password manager. You will need it to reset
              your password. It is shown once.
            </p>
            <CopyText value={key} />
            <a
              className="btn gold"
              href={
                recover
                  ? '/login'
                  : typeof window !== 'undefined' &&
                      sessionStorage.getItem('rg_invite')
                    ? '/join'
                    : '/app'
              }
            >
              {recover ? 'Continue to sign in' : 'Open workspace'}
            </a>
          </>
        ) : (
          <>
            <p>
              {create
                ? 'Give your team a place to track repository security.'
                : recover
                  ? 'Use the recovery key you saved when you created your account.'
                  : 'Open your repositories and continue your reviews.'}
            </p>
            <form onSubmit={submit}>
              {create && (
                <>
                  <label>
                    Your name
                    <input
                      name="name"
                      autoComplete="name"
                      required
                      maxLength="80"
                    />
                  </label>
                  <label>
                    Workspace name
                    <input
                      name="workspace"
                      autoComplete="organization"
                      required
                      maxLength="80"
                    />
                  </label>
                </>
              )}
              <label>
                Work email
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength="254"
                />
              </label>
              {recover && (
                <label>
                  Recovery key
                  <input
                    name="recovery"
                    type="password"
                    autoComplete="off"
                    required
                  />
                </label>
              )}
              <label>
                {recover ? 'New password' : 'Password'}
                <input
                  name="password"
                  autoComplete={
                    create || recover ? 'new-password' : 'current-password'
                  }
                  type="password"
                  minLength="12"
                  maxLength="128"
                  required
                />
              </label>
              {(create || recover) && (
                <small>Use at least 12 characters.</small>
              )}
              {create && (
                <label className="check">
                  <input type="checkbox" name="accept" required />
                  <span>
                    I agree to the{' '}
                    <a href="/terms" target="_blank" rel="noreferrer">
                      terms of service
                    </a>{' '}
                    and{' '}
                    <a href="/privacy" target="_blank" rel="noreferrer">
                      privacy policy
                    </a>
                    .
                  </span>
                </label>
              )}
              <ErrorBox message={err} />
              <button className="btn gold" disabled={busy}>
                {busy ? 'Working…' : title}
              </button>
            </form>
            <div className="authlinks">
              {create ? (
                <a href="/login">Already have an account? Sign in</a>
              ) : (
                <a href="/register">Create a workspace</a>
              )}
              {!create && !recover && <a href="/recover">Recover access</a>}
              {recover && <a href="/login">Back to sign in</a>}
            </div>
          </>
        )}
      </div>
    </main>
  )
}
export function Join() {
  const [state, setState] = useState('loading'),
    [err, setErr] = useState('')
  useEffect(() => {
    const token = location.hash.slice(1)
    if (token) {
      if (/^[a-f0-9]{64}$/.test(token))
        sessionStorage.setItem('rg_invite', token)
      history.replaceState(null, '', '/join')
    }
    if (!sessionStorage.getItem('rg_invite')) {
      setState('missing')
      return
    }
    api('/me')
      .then(() => setState('ready'))
      .catch((e) => {
        if (e.status === 401) setState('login')
        else setErr(e.message)
      })
  }, [])
  async function join() {
    setState('joining')
    setErr('')
    try {
      const r = await api('/join', {
        token: sessionStorage.getItem('rg_invite'),
      })
      sessionStorage.removeItem('rg_invite')
      location.assign('/app?w=' + r.workspace)
    } catch (e) {
      setErr(e.message)
      setState('ready')
    }
  }
  return (
    <main className="authpage">
      <div className="authcard">
        <h1>Workspace invitation</h1>
        {state === 'missing' ? (
          <p>Open the full invitation link from the workspace owner.</p>
        ) : state === 'login' ? (
          <>
            <p>Sign in or create an account to accept the invitation.</p>
            <div className="actions">
              <a className="btn gold" href="/login">
                Sign in
              </a>
              <a className="btn" href="/register">
                Create account
              </a>
            </div>
          </>
        ) : ['ready', 'joining'].includes(state) ? (
          <>
            <p>
              Accept this invitation to share scan reports and review decisions
              with the team. Members will see your name and email.
            </p>
            <button
              disabled={state === 'joining'}
              onClick={join}
              className="btn gold"
            >
              Join workspace
            </button>
          </>
        ) : (
          <p>Checking invitation…</p>
        )}
        <ErrorBox message={err} />
      </div>
    </main>
  )
}
