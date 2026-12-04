import React, { useEffect, useRef, useState } from 'react'
import {
  ScanLine,
  LockKeyhole,
  GitBranch,
  Terminal,
  FileCode2,
  Users,
  Focus,
  ShieldCheck,
  Download,
} from 'lucide-react'
import { Workbench, exportReport } from './ui.jsx'
import { scanFiles, sampleFiles } from '../shared/scanner.mjs'
import { ScanForm } from './scan.jsx'
const sample = scanFiles(sampleFiles)
export function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap heroarea">
          <div className="herocopy">
            <p className="eyebrow">
              <span className="sig" />
              Repository security
            </p>
            <h1>
              See the risk
              <br />
              in your code.
            </h1>
            <p className="lead">
              Paste a GitHub link to scan your code. Open a finding at the exact
              line, review the fix, and track the decision with your team.
            </p>
            <div className="actions">
              <a className="btn gold" href="/demo">
                <GitBranch size={17} />
                Scan a GitHub repo
              </a>
              <a className="btn darkoutline" href="/register">
                Create workspace
              </a>
            </div>
          </div>
          <figure className="prism">
            <img
              src="/brand/prism.webp"
              width="1280"
              height="853"
              alt="A glass prism separating a white beam into fine amber rays"
            />
            <figcaption>
              <i /> Refraction study <span>RG / OPTICS</span>
            </figcaption>
          </figure>
        </div>
      </section>
      <div className="proof">
        <div className="wrap">
          <span>
            <LockKeyhole />
            Local source scanning
          </span>
          <span>
            <GitBranch />
            Repository-level triage
          </span>
          <span>
            <Terminal />
            CI report ingestion
          </span>
        </div>
      </div>
      <section className="reviewsection">
        <div className="wrap">
          <div className="sectionheading">
            <div className="overline">
              <Focus size={16} /> Scan explorer
            </div>
            <div className="headrow">
              <h2>Inside a code review.</h2>
              <p>
                Inspect a finding from the sample repository. Each result
                includes the location, the risk, and a suggested fix.
              </p>
            </div>
          </div>
          <Workbench report={sample} compact />
        </div>
      </section>
      <section className="workflow">
        <div className="wrap">
          <h2>From repository to review.</h2>
          <div className="three">
            {[
              [
                FileCode2,
                'Choose a revision',
                'Import a GitHub branch, tag or commit. Narrow the scan to one folder when several services share a repository.',
              ],
              [
                ShieldCheck,
                'Review the evidence',
                'Inspect the rule and line number, then check the finding against your application context.',
              ],
              [
                Users,
                'Track the decision',
                'Share a workspace with your team. Record review status and publish fresh reports from CI.',
              ],
            ].map(([Icon, title, copy]) => (
              <article key={title}>
                <Icon />
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
          <a className="textlink" href="/docs">
            Read the scanner documentation
          </a>
        </div>
      </section>
      <section className="homefaq">
        <div className="wrap faqgrid">
          <div>
            <h2>Before your first scan.</h2>
            <p>How scanning, AI review and team access work in practice.</p>
            <a className="textlink" href="/security">
              Read about data handling
            </a>
          </div>
          <div>
            {[
              [
                'What can the scanner find?',
                'Eight built-in checks cover exposed credentials, disabled TLS verification, direct HTML assignment, unsafe parsing, interpolated SQL, debug settings and container privileges. Every match links to a file and line for a developer to verify.',
              ],
              [
                'Does my source code leave my device?',
                'The scanner runs on your device. GitHub imports download files directly from GitHub. Saved reports share finding locations and, for GitHub scans, the repository and revision with workspace members.',
              ],
              [
                'What does the AI reviewer see?',
                'When you request a review note, Groq receives the selected rule’s standard description and remediation guidance. Your source files, paths and repository name stay out of the model request.',
              ],
              [
                'Can we scan from a private repository?',
                'Yes. Import a private GitHub repository using a token with Contents read access, scan a local folder, or run the CLI in your own CI checkout.',
              ],
              [
                'What does a team workspace cost?',
                'The hosted workspace is free during early access. It includes up to 50 repositories per workspace and the latest 100 scans per repository. No payment card is required.',
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
export function Demo() {
  const [report, setReport] = useState(sample),
    [run, setRun] = useState(0)
  const resultHeading = useRef(null)
  useEffect(() => {
    if (run) resultHeading.current?.focus()
  }, [run])
  return (
    <main className="light page">
      <div className="wrap">
        <p className="overline">
          <ScanLine size={16} /> Interactive scanner
        </p>
        <h1>Run a code review.</h1>
        <p className="lede">
          Import a repository and review findings against a specific commit. You
          can also scan a local folder or paste a file. Results stay in this
          browser unless you export them.
        </p>
        <ScanForm
          onScan={(r) => {
            setReport(r)
            setRun(run + 1)
          }}
        />
        <div className="resulttitle">
          <h2 ref={resultHeading} tabIndex={-1}>
            {run ? 'Scan results' : 'Sample scan results'}
          </h2>
          <button className="btn small" onClick={() => exportReport(report)}>
            <Download size={15} />
            Export JSON
          </button>
        </div>
        <Workbench
          key={run}
          report={report}
          repository={
            report.source?.slug || (run ? 'Browser scan' : 'sample-service')
          }
        />
        <p>
          <a className="textlink" href="/register">
            Create a workspace to save and share reports
          </a>
        </p>
      </div>
    </main>
  )
}
