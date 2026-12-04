import React, { useState } from 'react'
import {
  Play,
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
              Scan your repository, trace security findings to the line, and
              give your team a clear fix to review.
            </p>
            <div className="actions">
              <a className="btn gold" href="/register">
                <ScanLine size={17} />
                Create workspace
              </a>
              <a className="btn darkoutline" href="/demo">
                <Play size={15} />
                Run a sample scan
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
          <h2>From checkout to review.</h2>
          <div className="three">
            {[
              [
                FileCode2,
                'Scan your checkout',
                'Select a local repository folder or paste a source file. The scanner reads code on your device.',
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
    </>
  )
}
export function Demo() {
  const [report, setReport] = useState(sample),
    [run, setRun] = useState(0)
  return (
    <main className="light page">
      <div className="wrap">
        <p className="overline">
          <ScanLine size={16} /> Interactive scanner
        </p>
        <h1>Run a code review.</h1>
        <p className="lede">
          Try the example, paste a file, or scan a local checkout. This public
          scanner keeps source and results in your browser.
        </p>
        <ScanForm
          initial="sample"
          onScan={(r) => {
            setReport(r)
            setRun(run + 1)
          }}
        />
        <div className="resulttitle">
          <h2>{run ? 'Scan results' : 'Sample scan results'}</h2>
          <button className="btn small" onClick={() => exportReport(report)}>
            <Download size={15} />
            Export JSON
          </button>
        </div>
        <Workbench
          key={run}
          report={report}
          repository={run ? 'Local scan' : 'sample-service'}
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
