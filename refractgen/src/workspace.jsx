import React, { useState, useEffect } from 'react'
import {
  FolderGit2,
  GitBranch,
  Plus,
  Users,
  Settings,
  Terminal,
  LogOut,
  FileCode2,
  Download,
  BookOpen,
  ScanLine,
  ChevronRight,
  Trash2,
} from 'lucide-react'
import {
  api,
  ErrorBox,
  CopyText,
  Workbench,
  exportReport,
  Brand,
} from './ui.jsx'
import { ScanForm } from './scan.jsx'
import { GitHubForm } from './github.jsx'
import { Inbox } from './inbox.jsx'
const date = (n) => new Date(n * 1000).toLocaleString()
function useData(path, rev = 0) {
  const [state, set] = useState({ path, loading: true })
  useEffect(() => {
    let active = true
    if (!path) return
    set((previous) =>
      previous.path === path && previous.data
        ? previous
        : { path, loading: true }
    )
    api(path)
      .then((data) => {
        if (active) set({ path, data })
      })
      .catch((e) => {
        if (active) {
          if (e.status === 401) location.replace('/login')
          else set({ path, error: e.message })
        }
      })
    return () => {
      active = false
    }
  }, [path, rev])
  return state.path === path ? state : { loading: true }
}
function Load({ state }) {
  return state.error ? (
    <ErrorBox message={state.error} />
  ) : (
    <div className="load" role="status">
      Loading workspace…
    </div>
  )
}
function link(w, p, view = '') {
  return (
    '/app?' +
    new URLSearchParams(
      Object.fromEntries(Object.entries({ w, p, view }).filter(([, v]) => v))
    )
  )
}
function useAction() {
  const [error, setErr] = useState(''),
    [busy, setBusy] = useState(false)
  return {
    error,
    busy,
    async run(op) {
      setErr('')
      setBusy(true)
      try {
        await op()
      } catch (e) {
        setErr(e.message)
      } finally {
        setBusy(false)
      }
    },
  }
}
export function Workspace() {
  const [query, setQuery] = useState(null)
  useEffect(() => setQuery(new URLSearchParams(location.search)), [])
  const me = useData('/me')
  if (!me.data || !query)
    return (
      <div className="appframe">
        <Load state={me} />
      </div>
    )
  const { user, workspaces, ai } = me.data
  const ws = workspaces.find((w) => w.id === query.get('w')) || workspaces[0]
  return (
    <div className="appframe">
      <div className="apphead">
        <Brand />
        <a href="/docs">
          <BookOpen size={17} />
          Docs
        </a>
      </div>
      <div className="applayout">
        <aside className="appside">
          <label>
            Workspace
            <select
              value={ws.id}
              onChange={(e) => location.assign(link(e.target.value))}
            >
              {workspaces.map((w) => (
                <option value={w.id} key={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </label>
          <div className="sideitems">
            {[
              [FolderGit2, 'Repositories', ''],
              [ScanLine, 'Findings', 'findings'],
              [Users, 'Team', 'team'],
              [Settings, 'Account', 'account'],
            ].map(([Icon, title, v]) => (
              <a
                className={(query.get('view') || '') === v ? 'current' : ''}
                key={title}
                href={link(ws.id, null, v)}
              >
                <Icon size={18} />
                {title}
              </a>
            ))}
          </div>
          <div className="userbox">
            <b>{user.name}</b>
            <small>{user.email}</small>
            <SignOut />
          </div>
        </aside>
        <main className="appmain">
          <WorkspaceBody key={ws.id} {...{ ws, user, query, ai }} />
        </main>
      </div>
    </div>
  )
}
function SignOut() {
  const action = useAction()
  return (
    <>
      <button
        type="button"
        className="plain"
        disabled={action.busy}
        onClick={() =>
          action.run(async () => {
            await api('/logout', {})
            location.assign('/login')
          })
        }
      >
        <LogOut size={15} /> Sign out
      </button>
      <ErrorBox message={action.error} />
    </>
  )
}
function WorkspaceBody({ ws, user, query, ai }) {
  const [rev, setRev] = useState(0),
    state = useData('/w/' + ws.id, rev),
    action = useAction()
  const [show, setShow] = useState(false)
  if (!state.data) return <Load state={state} />
  const { members, projects, invitations } = state.data,
    owner = ws.owner === user.id,
    refresh = () => setRev((n) => n + 1),
    view = query.get('view'),
    repo = query.get('p')
  if (view === 'findings') return <Inbox ws={ws} />
  if (view === 'team')
    return <Team {...{ ws, members, invitations, owner, refresh }} />
  if (view === 'account') return <Account user={user} />
  if (repo)
    return (
      <Repository
        {...{ ws, repo, owner, ai }}
        initialScan={query.get('s')}
        initialFinding={Number(query.get('f')) || 0}
      />
    )
  async function add(e) {
    e.preventDefault()
    const name = new FormData(e.currentTarget).get('name')
    await action.run(async () => {
      const r = await api('/w/' + ws.id + '/projects', { name })
      location.assign(link(ws.id, r.id))
    })
  }
  return (
    <>
      <p className="overline">
        <GitBranch size={16} />
        {ws.name}
      </p>
      <div className="titleline">
        <h1>Repositories</h1>
        <div className="repoactions">
          <button
            className="btn"
            onClick={() => setShow(show === 'local' ? false : 'local')}
          >
            <Plus size={16} />
            {show === 'local' ? 'Close form' : 'Add repository'}
          </button>
          <button
            className="btn gold"
            onClick={() => setShow(show === 'github' ? false : 'github')}
          >
            <GitBranch size={16} />
            {show === 'github' ? 'Close import' : 'Import from GitHub'}
          </button>
        </div>
      </div>
      <p className="lede">
        Import a GitHub repository or add a local checkout to keep its scan
        history here.
      </p>
      {show === 'github' && (
        <section className="panel importpanel">
          <h2>Import from GitHub</h2>
          <GitHubForm
            save
            onScan={async (report) => {
              const saved = await api('/w/' + ws.id + '/import', {
                ...report,
                requestKey: crypto.randomUUID(),
              })
              location.assign(
                link(ws.id, saved.project) +
                  '&s=' +
                  encodeURIComponent(saved.id)
              )
            }}
          />
        </section>
      )}
      {show === 'local' && (
        <form className="panel inlineform" onSubmit={add}>
          <label>
            Repository name
            <input autoFocus required name="name" maxLength="80" />
          </label>
          <button disabled={action.busy} className="btn">
            Create repository
          </button>
          <ErrorBox message={action.error} />
        </form>
      )}
      {projects.length ? (
        <div className="rows">
          {projects.map((p) => (
            <a href={link(ws.id, p.id)} key={p.id}>
              <FolderGit2 />
              <div>
                <b>{p.name}</b>
                <small>
                  {p.latest
                    ? 'Latest scan ' + date(p.latest)
                    : 'Ready for its first scan'}
                </small>
              </div>
              <span>{p.scans} scans</span>
              <ChevronRight size={16} />
            </a>
          ))}
        </div>
      ) : (
        <div className="empty">
          <FolderGit2 />
          <h2>Add your first repository</h2>
          <p>
            A repository groups scan results from one codebase. Create one to
            run your first review.
          </p>
        </div>
      )}
    </>
  )
}
function Team({ ws, members, invitations, owner, refresh }) {
  const [token, setToken] = useState(''),
    a = useAction(),
    base = '/w/' + ws.id
  return (
    <>
      <p className="overline">
        <Users size={16} />
        {ws.name}
      </p>
      <h1>Team</h1>
      <p className="lede">
        People with access to this workspace and its reports.
      </p>
      <div className="rows">
        {members.map((m) => (
          <div key={m.id}>
            <Users />
            <div>
              <b>{m.name}</b>
              <small>{m.email}</small>
            </div>
            <span>{m.id === ws.owner ? 'Owner' : 'Member'}</span>
            {owner && m.id !== ws.owner && (
              <button
                disabled={a.busy}
                onClick={() => {
                  if (confirm('Remove ' + m.name + ' from this workspace?'))
                    a.run(async () => {
                      await api(base + '/members/' + m.id + '/remove', {})
                      refresh()
                    })
                }}
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>
      {owner && (
        <section className="panel">
          <h2>Invite a teammate</h2>
          <p>Share a single-use link privately. It expires in 24 hours.</p>
          <button
            className="btn"
            disabled={a.busy}
            onClick={() =>
              a.run(async () => {
                const r = await api(base + '/invites', {})
                setToken(location.origin + '/join#' + r.token)
                refresh()
              })
            }
          >
            Create invitation
          </button>
          {token && <CopyText value={token} />}
          <h3>Active invitations</h3>
          {!invitations.length ? (
            <p className="muted">No outstanding invitations.</p>
          ) : (
            invitations.map((i) => (
              <div className="spread" key={i.id}>
                <span>Expires {date(i.expires)}</span>
                <button
                  className="plain"
                  disabled={a.busy}
                  onClick={() =>
                    a.run(async () => {
                      await api(base + '/invites/' + i.id + '/revoke', {})
                      setToken('')
                      refresh()
                    })
                  }
                >
                  Revoke
                </button>
              </div>
            ))
          )}
        </section>
      )}
      <ErrorBox message={a.error} />
    </>
  )
}
function Account({ user }) {
  const a = useAction()
  return (
    <>
      <p className="overline">
        <Settings size={16} /> Personal settings
      </p>
      <h1>Your account</h1>
      <div className="panel">
        <h2>{user.name}</h2>
        <p>{user.email}</p>
        <a href="/recover">Recover access and reset password</a>
      </div>
      <details className="panel">
        <summary>Delete account</summary>
        <p>
          Deleting your account permanently removes your owned workspaces,
          repositories and scans. Remove other members from owned workspaces
          first.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const password = new FormData(e.currentTarget).get('password')
            if (
              confirm('Permanently delete your account and owned workspaces?')
            )
              a.run(async () => {
                await api('/account/delete', { password })
                location.assign('/')
              })
          }}
        >
          <label>
            Confirm password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button className="btn danger" disabled={a.busy}>
            Delete account permanently
          </button>
        </form>
      </details>
      <ErrorBox message={a.error} />
    </>
  )
}
function Repository({ ws, repo, owner, ai, initialScan, initialFinding }) {
  const base = '/w/' + ws.id + '/p/' + repo,
    [rev, revise] = useState(0),
    [selected, select] = useState(initialScan || ''),
    [tab, setTab] = useState('reports'),
    [token, setToken] = useState(''),
    a = useAction()
  const state = useData(base, rev),
    scans = state.data?.scans || [],
    id = scans.find((s) => s.id === selected)?.id || scans[0]?.id
  const scan = useData(id ? base + '/scans/' + id : null, rev),
    refresh = () => revise((n) => n + 1)
  if (!state.data) return <Load state={state} />
  const name = state.data.repo.name
  return (
    <>
      <a href={link(ws.id)} className="crumb">
        Repositories / {ws.name}
      </a>
      <div className="titleline">
        <h1>{name}</h1>
        <button
          className="btn gold"
          onClick={() => setTab(tab === 'scan' ? 'reports' : 'scan')}
        >
          <ScanLine size={16} />
          {tab === 'scan' ? 'View reports' : 'New scan'}
        </button>
      </div>
      <div className="tabs">
        {[
          ['reports', 'Scan reports'],
          ['ci', 'CI settings'],
        ].map(([k, t]) => (
          <button
            key={k}
            className={tab === k ? 'active' : ''}
            onClick={() => setTab(k)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === 'scan' ? (
        <>
          <h2>New repository scan</h2>
          <p>
            Save the file count and finding locations to this team workspace.
          </p>
          <ScanForm
            save
            previous={state.data.source}
            onScan={async (r) => {
              const saved = await api(base + '/scans', {
                ...r,
                requestKey: crypto.randomUUID(),
              })
              select(saved.id)
              setTab('reports')
              refresh()
            }}
          />
        </>
      ) : tab === 'ci' ? (
        <section className="panel">
          <h2>
            <Terminal size={20} /> Publish from CI
          </h2>
          <p>
            Run the{' '}
            <a href="/downloads/refractgen-scan.mjs" download>
              standalone scanner
            </a>{' '}
            in your build pipeline. Add a repository token as the masked secret{' '}
            <code>REFRACTGEN_TOKEN</code>.
          </p>
          <pre>node refractgen-scan.mjs ./src</pre>
          <p>
            {state.data.token
              ? 'A repository token is active.'
              : 'No repository token has been issued.'}
          </p>
          {owner && (
            <div className="actions">
              <button
                className="btn"
                disabled={a.busy}
                onClick={() => {
                  if (
                    !state.data.token ||
                    confirm(
                      'Replace the current token? Existing CI jobs will need the new token.'
                    )
                  )
                    a.run(async () => {
                      setToken((await api(base + '/token', {})).token)
                      refresh()
                    })
                }}
              >
                {state.data.token ? 'Replace token' : 'Generate token'}
              </button>
              {state.data.token && (
                <button
                  className="plain"
                  disabled={a.busy}
                  onClick={() => {
                    if (confirm('Revoke the token used by CI?'))
                      a.run(async () => {
                        await api(base + '/token/revoke', {})
                        setToken('')
                        refresh()
                      })
                  }}
                >
                  Revoke token
                </button>
              )}
            </div>
          )}
          {token && <CopyText value={token} />}
          <p>
            <a href="/docs#connect-your-ci">Read the CI guide</a>
          </p>
          {owner && (
            <details>
              <summary>Delete repository</summary>
              <p>
                This removes all reports, review decisions and the CI token for{' '}
                {name}.
              </p>
              <button
                className="btn danger"
                onClick={() => {
                  if (
                    confirm(
                      'Permanently delete ' + name + ' and all its reports?'
                    )
                  )
                    a.run(async () => {
                      await api(base + '/delete', {})
                      location.assign(link(ws.id))
                    })
                }}
              >
                <Trash2 size={15} />
                Delete repository
              </button>
            </details>
          )}
          <ErrorBox message={a.error} />
        </section>
      ) : !scans.length ? (
        <div className="empty">
          <FileCode2 />
          <h2>No scans yet</h2>
          <p>
            Select New scan to import a GitHub repository, review local files or
            try the built-in example.
          </p>
        </div>
      ) : (
        <>
          <div className="reporttools">
            <label>
              Scan history
              <select value={id} onChange={(e) => select(e.target.value)}>
                {scans.map((s, i) => (
                  <option key={s.id} value={s.id}>
                    {i === 0 ? 'Latest · ' : ''}
                    {date(s.created)} · {s.origin} · {s.total} findings
                  </option>
                ))}
              </select>
            </label>
            {scan.data && (
              <button
                className="btn small"
                onClick={() =>
                  exportReport(
                    { ...scan.data, repository: name },
                    name + '-scan'
                  )
                }
              >
                <Download size={16} />
                Export JSON
              </button>
            )}
          </div>
          {scan.data ? (
            <Workbench
              key={id}
              initialIndex={id === initialScan ? initialFinding : 0}
              report={scan.data}
              repository={name}
              onStatus={async (index, status) => {
                await api(
                  base + '/scans/' + id + '/status',
                  { index, status },
                  { keepalive: true }
                )
                refresh()
              }}
              onExplain={
                ai
                  ? async (index) =>
                      (await api(base + '/scans/' + id + '/explain', { index }))
                        .note
                  : null
              }
            />
          ) : (
            <Load state={scan} />
          )}
        </>
      )}
    </>
  )
}
