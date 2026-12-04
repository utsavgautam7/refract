import React, { useState } from 'react'
import {
  Menu,
  X,
  Check,
  Copy,
  ScanLine,
  GitBranch,
  FileCode2,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react'
import { byRule, levels, findingKey, statuses } from '../shared/scanner.mjs'
import { sourceLink } from '../shared/github.mjs'
export function Brand() {
  return (
    <a className="brand" href="/" aria-label="RefractGen home">
      <img width="36" height="36" src="/brand/mark.svg" alt="" />
      <span>RefractGen</span>
    </a>
  )
}
export function Header() {
  const [open, set] = useState(false)
  return (
    <header className="sitehead">
      <div className="wrap nav">
        <Brand />
        <nav aria-label="Main navigation" className={open ? 'open' : ''}>
          <a href="/demo">Product</a>
          <a href="/security">Security</a>
          <a href="/docs">Docs</a>
          <a href="/pricing">Pricing</a>
        </nav>
        <div className="navact">
          <a href="/login" className="sign">
            Sign in
          </a>
          <a href="/register" className="btn small gold">
            Open workspace
          </a>
          <button
            className="menubtn"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
export function Footer() {
  return (
    <footer>
      <div className="wrap footgrid">
        <div>
          <Brand />
          <p>Code security for engineering teams.</p>
        </div>
        <div>
          <b>Product</b>
          <a href="/demo">Interactive scan</a>
          <a href="/docs">Documentation</a>
          <a href="/pricing">Pricing</a>
        </div>
        <div>
          <b>Company</b>
          <a href="/company">About RefractGen</a>
          <a href="/security">Security</a>
          <a href="/contact">Contact</a>
        </div>
        <div>
          <b>Legal</b>
          <a href="/privacy">Privacy policy</a>
          <a href="/terms">Terms of service</a>
        </div>
      </div>
      <div className="wrap footbase">
        © 2026 Refractgen AI Pvt. Ltd.<span>Nepal</span>
      </div>
    </footer>
  )
}
export function CopyText({ value, label = 'Copy' }) {
  const [state, set] = useState('')
  return (
    <div className="copyfield">
      <code>{value}</code>
      <button
        type="button"
        className="btn small"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value)
            set('Copied')
          } catch {
            set('Select and copy the text manually.')
          }
        }}
      >
        {state === 'Copied' ? <Check size={15} /> : <Copy size={15} />}{' '}
        {state || label}
      </button>
    </div>
  )
}
export function ErrorBox({ message }) {
  return message ? (
    <p role="alert" className="error">
      {message}
    </p>
  ) : null
}
export function Pill({ level }) {
  return <span className={'pill ' + level.toLowerCase()}>{level}</span>
}
export function Workbench({
  report,
  repository = 'sample-service',
  onStatus,
  onExplain,
  compact = false,
  initialIndex = 0,
}) {
  const [selected, set] = useState(initialIndex),
    [filter, setFilter] = useState('All'),
    [note, setNote] = useState(''),
    [saved, setSaved] = useState(''),
    [wait, setWait] = useState(false),
    [error, setError] = useState('')
  const list = report.findings
    .map((f, i) => ({ f, i }))
    .filter(({ f }) => filter === 'All' || byRule[f.rule].severity === filter)
  const active = list.find((v) => v.i === selected) || list[0],
    current = active?.f,
    rule = current && byRule[current.rule]
  function select(i) {
    set(i)
    setNote('')
    setSaved('')
    setError('')
  }
  async function action(fn) {
    setWait(true)
    setError('')
    try {
      await fn()
    } catch (e) {
      setError(e.message)
    } finally {
      setWait(false)
    }
  }
  return (
    <div className="workbench">
      <div className="benchbar">
        <div>
          <GitBranch size={17} />
          <strong>{repository}</strong>
          <span className="slash">/</span>
          <span>Scan report</span>
        </div>
        <span className="complete">
          <i /> Complete
        </span>
      </div>
      {report.source && (
        <div className="snapshot">
          <GitBranch size={15} />
          <a href={sourceLink(report.source)} target="_blank" rel="noreferrer">
            {report.source.slug}
            {report.source.folder && ' / ' + report.source.folder}
          </a>
          <span>{report.source.ref}</span>
          <code>{report.source.commit.slice(0, 8)}</code>
        </div>
      )}
      <div className="benchbody">
        <div className="findings">
          <div className="panelhead">
            <span>
              Findings <em>{report.findings.length}</em>
            </span>
            <label className="filter">
              <span className="sr">Filter severity</span>
              <select
                aria-label="Filter severity"
                value={filter}
                onChange={(e) => {
                  setFilter(e.target.value)
                  select(0)
                }}
              >
                <option value="All">All severities</option>
                {levels.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          {list.map(({ f, i }) => (
            <button
              disabled={wait}
              type="button"
              onClick={() => select(i)}
              className={'finding ' + (active.i === i ? 'chosen' : '')}
              key={findingKey(f)}
            >
              <span className="findingtop">
                <Pill level={byRule[f.rule].severity} />
                <code>{f.rule}</code>
              </span>
              <b>{byRule[f.rule].title}</b>
              <small>
                {f.path}:{f.line}
              </small>
            </button>
          ))}
          {!list.length && (
            <p className="muted padded">No findings match this view.</p>
          )}
        </div>
        <div className="inspector" aria-live="polite">
          {current ? (
            <>
              <div className="panelhead">
                <span>
                  <ScanLine size={15} /> Finding details
                </span>
                <code>{rule.id}</code>
              </div>
              <div className="inspectinner">
                <Pill level={rule.severity} />
                <h3>{rule.title}</h3>
                <div className="filepath">
                  <FileCode2 size={15} />
                  <code>
                    {current.path}:{current.line}
                  </code>
                </div>
                {report.source && (
                  <a
                    className="sourceline"
                    href={sourceLink(report.source, current)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View line on GitHub ↗
                  </a>
                )}
                <p>{rule.reason}</p>
                <h4>
                  <ShieldCheck size={16} /> Recommended fix
                </h4>
                <p>{rule.fix}</p>
                {onStatus && (
                  <label>
                    Review status
                    <select
                      value={current.status || 'Open'}
                      disabled={wait}
                      onChange={(e) => {
                        const status = e.target.value
                        setSaved('')
                        action(async () => {
                          await onStatus(active.i, status)
                          setSaved('Saved as ' + status + '.')
                        })
                      }}
                    >
                      {statuses.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                )}
                {saved && <p role="status">{saved}</p>}
                {onExplain && (
                  <button
                    className="btn small"
                    disabled={wait}
                    onClick={() =>
                      action(async () => setNote(await onExplain(active.i)))
                    }
                  >
                    {wait ? 'Working…' : 'Generate AI review note'}
                  </button>
                )}
                {note && (
                  <div className="ai-note">
                    <b>Groq review note</b>
                    <p>{note}</p>
                  </div>
                )}
                <ErrorBox message={error} />
              </div>
            </>
          ) : (
            <div className="empty">
              <ShieldCheck />
              <h3>
                {report.findings.length
                  ? 'No findings at this severity'
                  : 'No rule matches'}
              </h3>
              <p>
                {report.findings.length
                  ? 'Choose another severity to review this scan.'
                  : 'The eight built-in checks found no matching lines in the supported files scanned.'}
              </p>
            </div>
          )}
        </div>
      </div>
      <div className="benchfoot">
        <span>
          <FileCode2 size={14} />
          {report.files} files scanned
        </span>
        {compact ? (
          <a href="/demo">
            Open interactive scan <ChevronRight size={14} />
          </a>
        ) : (
          <span>RefractGen scanner</span>
        )}
      </div>
    </div>
  )
}
export async function api(path, body, { keepalive = false } = {}) {
  const res = await fetch(
    '/api' + path,
    body === undefined
      ? { credentials: 'same-origin' }
      : {
          method: 'POST',
          keepalive,
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(body),
        }
  )
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const e = new Error(data.error || 'The request could not be completed.')
    e.status = res.status
    throw e
  }
  return data
}
export function exportReport(data, name = 'refractgen-report') {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    }),
    url = URL.createObjectURL(blob),
    a = document.createElement('a')
  a.href = url
  a.download = name.replace(/[^a-zA-Z0-9_-]/g, '-') + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
