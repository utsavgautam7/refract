import React, { useEffect, useState } from 'react'
import { ScanLine, Search, ChevronRight } from 'lucide-react'
import { byRule, levels, statuses } from '../shared/scanner.mjs'
import { api, ErrorBox, Pill } from './ui.jsx'

export function Inbox({ ws }) {
  const [search, setSearch] = useState(''),
    [term, setTerm] = useState(''),
    [severity, setSeverity] = useState(''),
    [status, setStatus] = useState(''),
    [page, setPage] = useState(0)
  const [data, setData] = useState(null),
    [error, setError] = useState('')
  useEffect(() => {
    let current = true
    setError('')
    setData(null)
    const query = new URLSearchParams({
      q: term,
      severity,
      status,
      page: String(page),
    })
    api('/w/' + ws.id + '/findings?' + query)
      .then((result) => {
        if (current) setData(result)
      })
      .catch((e) => {
        if (current) {
          if (e.status === 401) location.replace('/login')
          else setError(e.message)
        }
      })
    return () => {
      current = false
    }
  }, [ws.id, term, severity, status, page])
  return (
    <>
      <p className="overline">
        <ScanLine size={16} />
        {ws.name}
      </p>
      <h1>Findings</h1>
      <p className="lede">
        Review the latest scan from each repository in this workspace. Open a
        finding to see its evidence and update its status.
      </p>
      <form
        className="inboxfilters"
        onSubmit={(e) => {
          e.preventDefault()
          setPage(0)
          setTerm(search.trim())
        }}
      >
        <label>
          Search findings
          <input
            type="search"
            maxLength="120"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-description="Search by rule, path or repository"
          />
        </label>
        <label>
          Severity
          <select
            value={severity}
            onChange={(e) => {
              setSeverity(e.target.value)
              setPage(0)
            }}
          >
            <option value="">All severities</option>
            {levels.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Review status
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPage(0)
            }}
          >
            <option value="">All statuses</option>
            {statuses.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <button className="btn">
          <Search size={16} />
          Search
        </button>
      </form>
      <ErrorBox message={error} />
      {!data && !error && <p role="status">Loading findings…</p>}
      {data?.items.length > 0 ? (
        <>
          <p className="muted">
            {data.total} matching {data.total === 1 ? 'finding' : 'findings'}
          </p>
          <div className="inboxrows">
            {data.items.map((f) => (
              <a
                key={f.scan + ':' + f.idx}
                href={
                  '/app?' +
                  new URLSearchParams({
                    w: ws.id,
                    p: f.project,
                    s: f.scan,
                    f: f.idx,
                  })
                }
              >
                <Pill level={byRule[f.rule].severity} />
                <div>
                  <b>{byRule[f.rule].title}</b>
                  <small>
                    {f.repository} / {f.path}:{f.line}
                  </small>
                </div>
                <span className="inboxstatus">{f.status}</span>
                <ChevronRight size={16} />
              </a>
            ))}
          </div>
        </>
      ) : (
        data && (
          <div className="empty">
            <ScanLine />
            <h2>No matching findings</h2>
            <p>Run a repository scan or adjust the search and filters.</p>
          </div>
        )
      )}
      {(page > 0 || data?.total > 25) && (
        <div className="pager">
          <button
            className="btn small"
            disabled={!page}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span>Page {page + 1}</span>
          <button
            className="btn small"
            disabled={!data || data.total <= (page + 1) * 25}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </>
  )
}
