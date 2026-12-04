import React from 'react'
import {
  BookOpen,
  ShieldCheck,
  LifeBuoy,
  Building2,
  Scale,
  LockKeyhole,
  Box,
  Check,
  Download,
} from 'lucide-react'
import { rules } from '../shared/scanner.mjs'
const mail = 'support@refractgen.tech'
function Email({ subject, children }) {
  return (
    <a
      href={
        'mailto:' +
        mail +
        (subject ? '?subject=' + encodeURIComponent(subject) : '')
      }
    >
      {children || mail}
    </a>
  )
}
const policy = [
  [
    'Who operates the service',
    'Refractgen AI Pvt. Ltd., Nepal, operates refractgen.tech. This policy covers the public scanner, team workspaces, command-line report publishing and support correspondence. Contact support@refractgen.tech with a question or request about personal information.',
  ],
  [
    'Accounts and team access',
    'When you register, we collect your name, email address, workspace name, a salted password hash, a recovery-key hash and the time and version of your agreement. We use this information to provide access, restore accounts and enforce the terms. Your name and email address are visible to other members of the same workspace. Owners can create or revoke invitations and remove members.',
  ],
  [
    'What leaves your device',
    'The browser and command-line scanners read the files you select on your device. A saved report sends the number of scanned files and each finding’s relative file path, rule identifier and line number. We store this metadata with the repository name, timestamps, scan origin and review decisions. File paths and repository names can contain personal or confidential information. The public scanner keeps reports in memory unless you choose to download them.',
  ],
  [
    'GitHub imports',
    'When you import a repository, your browser contacts GitHub to resolve the revision and download supported files. GitHub receives the file requests, connection information and any token you enter. The token is kept in the import form and sent only to the GitHub API. RefractGen receives the repository identifier, branch or tag, commit hash and selected folder when you save a report to a workspace. Source text and GitHub tokens are excluded from saved reports.',
  ],
  [
    'Optional AI review',
    'When you request an AI review note, our server sends the selected rule’s standard title, explanation and remediation guidance to Groq for inference. The request excludes source text, file paths, account identity and repository names. The note is displayed for your review. RefractGen does not store the generated note in your workspace database.',
  ],
  [
    'Service providers and international processing',
    'Cloudflare provides hosting, network delivery and database storage. Groq processes optional AI review requests. Zoho Mail processes messages you send to support. These providers may process data outside Nepal. We share information as necessary to operate these services, respond to lawful requests, or protect the service and its users. We do not sell personal information or run advertising trackers.',
  ],
  [
    'Cookies and security records',
    'We use an HTTP-only session cookie for sign-in. It expires after seven days or can be invalidated earlier. Short-lived rate-limit records use hashed identifiers, including information derived from IP addresses. Network providers process connection information to deliver and protect the site. A pending invitation can be kept temporarily in session storage in your browser while you sign in.',
  ],
  [
    'Retention and deletion',
    'We keep the latest 100 scans per repository. Review decisions persist for the life of the repository. Deleting a repository removes its active reports, review decisions and CI token. Account deletion removes your account and owned workspaces after other members have been removed. Shared records belonging to another workspace stay with that workspace. Expired invitations, sessions and rate limits are cleared on a daily schedule. Provider backups and recovery copies may persist through their normal recovery windows. We retain support correspondence as needed to resolve the request and meet legal obligations.',
  ],
  [
    'Your choices and rights',
    'Export scan reports from the workspace. To request access to, correction of, or deletion of personal data, or to object to processing where applicable, email support@refractgen.tech. We may request information to verify your identity or authority. Your organization controls the repository information it submits and the membership of its workspace. You can also raise concerns with a competent authority where the law provides that right.',
  ],
  [
    'Changes',
    'We update the date on this page when the policy changes. For material changes affecting existing accounts, we will provide notice through the service or a contact address on file.',
  ],
]
const terms = [
  [
    'Agreement and authority',
    'These terms govern use of RefractGen by you and, when you act on its behalf, your organization. The provider is Refractgen AI Pvt. Ltd., Nepal. By creating an account or using the service you agree to these terms. You must be at least 18 and have authority to bind an organization when accepting on its behalf.',
  ],
  [
    'Access and account security',
    'We grant you a limited, non-exclusive right to use the service for authorized software security reviews. Use accurate account details, protect your password, recovery key, invitations and CI tokens, and notify support of unauthorized access. The workspace owner manages membership. A person with a valid invitation link can join your workspace.',
  ],
  [
    'Authorized use',
    'Scan only code you own or are authorized to review. You must have the necessary rights and consents to process the information you submit. Do not use the service to gain unauthorized access, develop attacks against others, distribute malicious software, evade service limits, interfere with other users or break applicable law.',
  ],
  [
    'Your data and our service',
    'You retain rights to your code and submitted information. You authorize us and our service providers to process submitted report metadata to provide and secure the service and follow your instructions. You control which authorized teammates receive workspace access. We retain rights in our software, branding and documentation, subject to applicable open-source licenses.',
  ],
  [
    'Fees and service limits',
    'The current hosted workspace is offered at no charge within the published limits. Registration requires no payment card. Any future paid service requires separate pricing and acceptance before you are charged. We may revise limits with notice when practical.',
  ],
  [
    'Findings and AI output',
    'The scanner applies pattern-based checks to supported text files. Findings may be incomplete or incorrect. A clean report does not certify the security of an application. Optional AI notes are generated suggestions. Your team is responsible for confirming findings, testing changes, maintaining backups and deciding what to ship.',
  ],
  [
    'Suspension and termination',
    'You may stop using the service and delete your account. We may restrict access to address abuse, security incidents, violations of these terms or legal requirements. Where practical, we will explain the restriction and provide a way to contact us. On termination, our privacy policy describes data retention and deletion.',
  ],
  [
    'Warranty and liability',
    'We provide the service as available. To the extent permitted by law, we disclaim implied warranties of merchantability, fitness for a particular purpose and non-infringement. Neither party is liable for indirect or consequential loss to the extent the law permits. These terms do not exclude liability or rights that applicable law prohibits the parties from limiting, including liability for fraud or intentional misconduct.',
  ],
  [
    'Law, changes and contact',
    'The laws of Nepal govern these terms, subject to mandatory protections that apply to you. The competent courts of Nepal have jurisdiction subject to such protections. We will date revisions and provide notice of material changes through the service or your account contact. Contact support@refractgen.tech about the agreement.',
  ],
]
const info = {
  '/privacy': [
    LockKeyhole,
    'Privacy policy',
    'Effective 4 December 2026',
    policy,
  ],
  '/terms': [Scale, 'Terms of service', 'Effective 4 December 2026', terms],
  '/security': [
    ShieldCheck,
    'Security and data handling',
    'What your team shares when it runs a scan.',
    [
      [
        'Source processing',
        'The scanner reads your selected checkout in the browser or Node.js process. Saved reports contain file counts, relative paths, line numbers and rule identifiers. GitHub imports add the repository, revision and folder. Your browser downloads source directly from GitHub and evaluates it on your device. Private access tokens go directly to the GitHub API.',
      ],
      [
        'Access and credentials',
        'Every private report requires membership of its workspace. Owners control invitations, member removal and repository tokens. CI tokens can submit reports to one repository. Passwords use a salted PBKDF2 hash. Sessions, invitation links, recovery keys and CI tokens are stored as hashes.',
      ],
      [
        'AI review notes',
        'Requesting a note sends the scanner’s standard rule description to Groq. Each note supplements the fixed remediation guidance. A reviewer checks whether the advice applies to the actual code.',
      ],
      [
        'Report a security concern',
        <>
          Send a description, the affected URL and a contact address to{' '}
          <Email subject="Security report" />. Please omit live credentials,
          customer data and source files. We use your report to investigate and
          coordinate a response.
        </>,
      ],
    ],
  ],
  '/company': [
    Building2,
    'About RefractGen',
    'Repository security tools for the developers who ship the code.',
    [
      [
        'What we build',
        'RefractGen gives software teams a shared place to review code security findings. A developer imports a GitHub repository or scans a local checkout, follows a finding to its file and line, and records the team’s decision. The same scanner can publish a report from CI.',
      ],
      [
        'Where we work',
        'Refractgen AI Pvt. Ltd. operates from Nepal. Our product is designed for engineering teams that want to keep source on their own devices while collaborating on security reviews.',
      ],
      [
        'Reach the team',
        <>
          For a product discussion, procurement question or technical issue,
          email <Email />.
        </>,
      ],
    ],
  ],
  '/contact': [
    LifeBuoy,
    'Contact our team',
    'Reach Refractgen AI Pvt. Ltd. in Nepal.',
    [
      [
        'Product and support',
        <>
          Email <Email subject="RefractGen support" /> with the feature, browser
          and error message involved. For account access, include the address
          you used to register. Keep passwords, recovery keys and tokens
          private.
        </>,
      ],
      [
        'Business inquiries',
        <>
          For procurement, onboarding or a team walkthrough,{' '}
          <Email subject="Team inquiry">contact our team</Email> with your
          organization name and what you need to evaluate.
        </>,
      ],
      [
        'Privacy and security',
        <>
          Send a <Email subject="Privacy request">privacy request</Email> or{' '}
          <Email subject="Security report">security report</Email> directly to
          our monitored support mailbox. Our{' '}
          <a href="/privacy">privacy policy</a> explains how we handle your
          message.
        </>,
      ],
    ],
  ],
}
function slug(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-$/, '')
}
function Article({ icon: Icon, title, intro, sections, kind }) {
  return (
    <main className="light article">
      <div className="wrap">
        <div className="articlehead">
          <p className="overline">
            <Icon size={17} />
            {kind}
          </p>
          <h1>{title}</h1>
          <p className="lede">{intro}</p>
        </div>
        <div className="articlegrid">
          <aside>
            <b>On this page</b>
            {sections.map(([h]) => (
              <a key={h} href={'#' + slug(h)}>
                {h}
              </a>
            ))}
          </aside>
          <div className="articlebody">
            {sections.map(([h, content]) => (
              <section id={slug(h)} key={h}>
                <h2>{h}</h2>
                {typeof content === 'string' ? (
                  <p>{content}</p>
                ) : (
                  <div>{content}</div>
                )}
              </section>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
export function Info({ path }) {
  const [icon, title, intro, sections] = info[path]
  return (
    <Article
      {...{ icon, title, intro, sections }}
      kind={path === '/privacy' || path === '/terms' ? 'Legal' : 'Company'}
    />
  )
}
export function Docs() {
  const sections = [
    [
      'Run your first scan',
      <>
        Open the <a href="/demo">interactive scanner</a> and choose Sample
        files. Run the scan and select a result to read its location and
        recommended fix. To scan your own checkout, choose Local folder. Paste
        code accepts one file and uses its relative path to select
        language-specific checks.
      </>,
    ],
    [
      'Import a GitHub repository',
      <>
        Choose GitHub in the <a href="/demo">scanner</a> and paste a repository
        or GitHub folder link. Under Scan options, enter a branch, tag, commit
        hash or folder such as <code>services/api</code>. The default is the
        current tip of the default branch. For a private repository, supply a
        fine-grained token with Contents read access to that repository. Your
        browser downloads regular supported files from GitHub. Symbolic links,
        submodules, dependencies and generated outputs are skipped. A partial
        tree or a selection over the scan limits produces an error. Each finding
        links to the file at the scanned commit.
      </>,
    ],
    [
      'Save and review reports',
      <>
        In a workspace, choose Import from GitHub to save the first scan or add
        a repository by name for a local checkout. New scan lets you scan the
        same source again. The name groups reports from the same codebase.
        Triage a finding as Open, In review, Resolved or Accepted risk. Status
        is shared across scans for the same rule, path and line. If code moves,
        review the new location. Export any retained report as JSON.
      </>,
    ],
    [
      'Connect your CI',
      <>
        <p>
          Download the standalone Node.js scanner into your repository. It
          requires Node 22 or later. Run it from a checkout you are authorized
          to review.
        </p>
        <a className="btn small" href="/downloads/refractgen-scan.mjs" download>
          <Download size={15} />
          Download scanner
        </a>
        <pre>node refractgen-scan.mjs ./src</pre>
        <p>
          To publish the report, the workspace owner generates a repository
          token from the repository’s CI settings. Store it as the masked CI
          secret <code>REFRACTGEN_TOKEN</code>. With that variable set, the same
          command publishes metadata to RefractGen. Without it, the command
          prints a local JSON report. The command exits nonzero on a scan or
          upload error.
        </p>
      </>,
    ],
    [
      'Team access',
      'Owners create single-use invitation links in Team settings. Share the link privately with the intended recipient. It expires after 24 hours. A recipient signs in or creates an account and explicitly accepts the invitation. Members can scan and triage repositories. Owners can also manage members, CI tokens and repository deletion.',
    ],
    [
      'Coverage and limits',
      <>
        <p>
          The scanner supports common source and configuration file extensions,
          including JavaScript, TypeScript, Python, Go, Java, Ruby, PHP, shell,
          JSON, YAML, TOML, dotenv, PEM and Dockerfiles. Language-specific
          checks only run on their matching file types. Generated dependency
          directories and minified JavaScript are skipped. A review can include
          500 files, 256 KiB each, 8 MiB total and 200 findings. Exceeding a
          limit stops the scan.
        </p>
        <div className="rulelist">
          {rules.map((r) => (
            <div key={r.id}>
              <code>{r.id}</code>
              <span>{r.title}</span>
              <b>{r.severity}</b>
            </div>
          ))}
        </div>
      </>,
    ],
    [
      'Account recovery',
      'Save the recovery key shown after registration in a password manager. To reset access, open Recover access on the sign-in page and supply your email address, recovery key and a new password. A successful recovery invalidates existing sessions and issues a fresh recovery key.',
    ],
  ]
  return (
    <Article
      icon={BookOpen}
      title="Documentation"
      intro="Scan locally, share findings, and publish a report from your build pipeline."
      sections={sections}
      kind="Developer guide"
    />
  )
}
export function Pricing() {
  return (
    <main className="light page">
      <div className="wrap">
        <p className="overline">
          <Box size={16} /> Workspace access
        </p>
        <h1>Pricing</h1>
        <p className="lede">
          Start reviewing code with your team. Hosted workspaces are free during
          early access.
        </p>
        <div className="plans">
          <section>
            <h2>Team workspace</h2>
            <p className="price">
              $0 <small>during early access</small>
            </p>
            <ul>
              {[
                'Up to 50 repositories per workspace',
                'Latest 100 scans per repository',
                'Team invitations and shared triage',
                'CI publishing and JSON exports',
              ].map((x) => (
                <li key={x}>
                  <Check size={16} />
                  {x}
                </li>
              ))}
            </ul>
            <a className="btn gold" href="/register">
              Create workspace
            </a>
          </section>
          <section>
            <h2>Talk to the team</h2>
            <p>
              Discuss a larger rollout, procurement requirements or scanner
              coverage for your codebase.
            </p>
            <Email subject="RefractGen team evaluation">
              Contact RefractGen
            </Email>
          </section>
        </div>
        <p className="muted">
          No credit card required. You can review the{' '}
          <a href="/docs#coverage-and-limits">scanner limits</a> before signing
          up.
        </p>
      </div>
    </main>
  )
}
