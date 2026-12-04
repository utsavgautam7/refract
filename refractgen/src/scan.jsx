import React, { useState } from 'react'
import { GitBranch, FolderOpen, Braces, Play, FileCode2 } from 'lucide-react'
import {
  sampleFiles,
  limits,
  scanFiles,
  supported,
} from '../shared/scanner.mjs'
import { ErrorBox } from './ui.jsx'

import { GitHubForm } from './github.jsx'

export function ScanForm({
  onScan,
  initial = 'github',
  previous,
  save = false,
}) {
  const [tab, setTab] = useState(initial),
    [files, setFiles] = useState([]),
    [file, setFile] = useState('src/config.ts'),
    [source, setSource] = useState(''),
    [err, setErr] = useState(''),
    [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      let input
      if (tab === 'sample') input = sampleFiles
      else if (tab === 'paste') {
        if (!source.trim()) throw Error('Paste source code before scanning.')
        input = [{ path: file.trim(), text: source }]
      } else {
        const selected = files
          .map((f) => ({
            f,
            path: f.webkitRelativePath
              ? f.webkitRelativePath.split('/').slice(1).join('/')
              : f.name,
          }))
          .filter((x) => supported(x.path))
        if (!selected.length || selected.length > limits.files)
          throw Error('Choose a folder with 1–500 supported files.')
        if (
          selected.some((x) => x.f.size > limits.fileBytes) ||
          selected.reduce((n, x) => n + x.f.size, 0) > limits.totalBytes
        )
          throw Error(
            'Select a smaller folder. The maximum is 256 KiB per file and 8 MiB per scan.'
          )
        input = await Promise.all(
          selected.map(async (x) => ({ path: x.path, text: await x.f.text() }))
        )
      }
      await onScan(scanFiles(input))
    } catch (e) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }
  const tabs = [
    ['github', GitBranch, 'GitHub'],
    ['folder', FolderOpen, 'Local folder'],
    ['paste', Braces, 'Paste code'],
    ['sample', FileCode2, 'Sample files'],
  ]
  return (
    <div className="scanform">
      <div className="tabs">
        {tabs.map(([id, Icon, name]) => (
          <button
            type="button"
            disabled={busy}
            aria-pressed={tab === id}
            key={id}
            className={tab === id ? 'active' : ''}
            onClick={() => {
              setTab(id)
              setErr('')
            }}
          >
            <Icon size={16} />
            {name}
          </button>
        ))}
      </div>
      {tab === 'github' ? (
        <GitHubForm onScan={onScan} previous={previous} save={save} />
      ) : (
        <form onSubmit={submit}>
          {tab === 'sample' ? (
            <div className="sampleinput">
              <p>
                Scan three example TypeScript files with the built-in rules.
              </p>
              <div className="chips">
                {sampleFiles.map((f) => (
                  <code key={f.path}>{f.path}</code>
                ))}
              </div>
            </div>
          ) : tab === 'paste' ? (
            <>
              <label>
                File path
                <input
                  required
                  value={file}
                  onChange={(e) => setFile(e.target.value)}
                />
              </label>
              <label>
                Source code
                <textarea
                  required
                  spellCheck="false"
                  rows="6"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                />
              </label>
            </>
          ) : (
            <>
              <label>
                Repository folder
                <input
                  type="file"
                  webkitdirectory=""
                  multiple
                  onChange={(e) => setFiles(Array.from(e.target.files || []))}
                />
              </label>
              <p className="muted">
                Choose an authorized checkout. Build outputs and dependency
                folders are skipped. Source stays on this device.
              </p>
            </>
          )}
          <ErrorBox message={err} />
          <button disabled={busy} className="btn gold">
            <Play size={15} />
            {busy ? 'Scanning…' : 'Run scan'}
          </button>
        </form>
      )}
    </div>
  )
}
