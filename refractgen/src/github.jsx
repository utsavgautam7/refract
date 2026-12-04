import React, { useEffect, useRef, useState } from 'react'
import { Link2, ScanLine } from 'lucide-react'
import { scanGitHub } from '../shared/github.mjs'
import { ErrorBox } from './ui.jsx'

export function GitHubForm({ onScan, previous, save = false }) {
  const [busy, setBusy] = useState(false),
    [progress, setProgress] = useState(''),
    [error, setError] = useState(''),
    [saving, setSaving] = useState(false)
  const active = useRef(null)
  useEffect(() => () => active.current?.abort(), [])
  async function submit(event) {
    event.preventDefault()
    if (active.current) return
    const form = event.currentTarget
    const data = new FormData(form)
    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    setError('')
    try {
      const report = await scanGitHub({
        url: data.get('url'),
        ref: data.get('ref'),
        folder: data.get('folder'),
        token: data.get('token'),
        signal: controller.signal,
        progress: setProgress,
      })
      form.elements.token.value = ''
      if (controller.signal.aborted) return
      if (save) {
        setSaving(true)
        setProgress('Saving report to your workspace…')
      }
      await onScan(report)
    } catch (err) {
      setError(err.message)
    } finally {
      active.current = null
      setProgress('')
      setBusy(false)
      setSaving(false)
    }
  }
  return (
    <form className="githubform" onSubmit={submit}>
      <fieldset disabled={busy}>
        <label>
          GitHub repository URL
          <span className="urlfield">
            <Link2 size={18} />
            <input
              required
              type="url"
              name="url"
              placeholder="https://github.com/owner/repository"
              autoComplete="off"
              spellCheck="false"
              defaultValue={
                previous ? 'https://github.com/' + previous.slug : ''
              }
            />
          </span>
        </label>
        <p className="muted">
          Paste a repository or folder link you’re authorized to review. Public
          repositories work without signing in to GitHub.
        </p>
        <details open={previous?.folder || previous?.ref ? true : undefined}>
          <summary>Scan options</summary>
          <div className="gitoptions">
            <label>
              Branch, tag or commit
              <input
                name="ref"
                defaultValue={previous?.ref || ''}
                placeholder="Default branch"
                spellCheck="false"
              />
            </label>
            <label>
              Folder
              <input
                name="folder"
                defaultValue={previous?.folder || ''}
                placeholder="Entire repository"
                spellCheck="false"
              />
            </label>
          </div>
          <label>
            GitHub access token <small>(optional)</small>
            <input
              name="token"
              type="password"
              autoComplete="off"
              spellCheck="false"
            />
          </label>
          <p className="muted">
            For private repositories, use a fine-grained token with Contents
            read access. Your browser sends it directly to GitHub for this
            import.
          </p>
        </details>
      </fieldset>
      <ErrorBox message={error} />
      <div className="gitactions">
        <button disabled={busy} className="btn gold">
          <ScanLine size={16} />
          {busy
            ? 'Working…'
            : save
              ? 'Import and save scan'
              : 'Import and scan'}
        </button>
        {busy && !saving && (
          <button
            type="button"
            className="plain"
            onClick={() => active.current?.abort()}
          >
            Cancel
          </button>
        )}
        <span role="status">{progress}</span>
      </div>
    </form>
  )
}
