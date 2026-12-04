const js = /\.[cm]?[jt]sx?$/i
const py = /\.py$/i
const all = /./
export const rules = [
  {
    id: 'SEC-001',
    title: 'Private key in source',
    category: 'Secrets',
    severity: 'Critical',
    files: all,
    pattern:
      /-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/,
    reason:
      'A private key marker appears in this file. A committed key can remain accessible in repository history.',
    fix: 'Move private keys into a secrets manager. If the key is active, revoke it, issue a replacement, and review repository access.',
  },
  {
    id: 'SEC-002',
    title: 'Hardcoded credential',
    category: 'Secrets',
    severity: 'High',
    files: all,
    pattern:
      /\b(?:api[_-]?key|client[_-]?secret|access[_-]?token|password)\s*[:=]\s*["'][^"'\s]{8,}["']/i,
    reason:
      'A credential-like field has a literal value. Anyone with read access to the file could obtain a real credential.',
    fix: 'Check whether the value is active. Rotate a real credential, then load its replacement from a managed secret or environment variable.',
  },
  {
    id: 'TLS-001',
    title: 'TLS certificate checks disabled',
    category: 'Transport',
    severity: 'High',
    files: all,
    pattern:
      /(?:rejectUnauthorized\s*:\s*false|verify\s*=\s*False|NODE_TLS_REJECT_UNAUTHORIZED\s*[:=]\s*["']?0)\b/i,
    reason:
      'The client may accept an untrusted server certificate, weakening the protection of data in transit.',
    fix: 'Enable certificate verification. Supply a trusted CA bundle if the service uses a private certificate authority.',
  },
  {
    id: 'WEB-001',
    title: 'HTML assigned directly to the DOM',
    category: 'Browser safety',
    severity: 'Medium',
    files: js,
    pattern: /\.(?:innerHTML|outerHTML)\s*=(?!=)|dangerouslySetInnerHTML\s*=/,
    reason:
      'This operation interprets content as HTML. Its safety depends on the origin and handling of the value.',
    fix: 'Use textContent for plain text. If rich HTML is required, sanitize it with a maintained allowlist-based sanitizer.',
  },
  {
    id: 'PY-001',
    title: 'Unsafe YAML loader',
    category: 'Parsing',
    severity: 'High',
    files: py,
    pattern:
      /\byaml\.unsafe_load\s*\(|\byaml\.load\s*\([^)]*\bLoader\s*=\s*yaml\.(?:UnsafeLoader|Loader)\b/,
    reason: 'This YAML loader can construct Python objects while reading data.',
    fix: 'Use yaml.safe_load for untrusted YAML and validate the resulting data structure.',
  },
  {
    id: 'CFG-001',
    title: 'Debug mode enabled',
    category: 'Configuration',
    severity: 'Medium',
    files: all,
    pattern:
      /\bDEBUG\s*[:=]\s*(?:true|True)\b|\.run\s*\([^)]*\bdebug\s*=\s*True\b/,
    reason:
      'Debug mode can expose application internals when the setting reaches a production deployment.',
    fix: 'Disable debug mode by default. Enable it only through an explicit local development configuration.',
  },
  {
    id: 'SQL-001',
    title: 'SQL built with string interpolation',
    category: 'Database',
    severity: 'High',
    files: py,
    pattern: /\.(?:execute|executemany)\s*\(\s*f["'].*\{/,
    reason:
      'Interpolating values into a SQL statement mixes data and query syntax.',
    fix: 'Pass values as bound parameters using the database driver’s parameter binding API.',
  },
  {
    id: 'OPS-001',
    title: 'Container starts as root',
    category: 'Containers',
    severity: 'Medium',
    files: /(?:^|\/)Dockerfile(?:\..*)?$/i,
    pattern: /^\s*USER\s+(?:root|0)(?:\s|$)/i,
    reason:
      'An explicit root user grants the container process broad permissions within its environment.',
    fix: 'Create a dedicated service user and set USER to its unprivileged UID in the final stage.',
  },
]
export const byRule = Object.fromEntries(rules.map((rule) => [rule.id, rule]))
export const levels = ['Critical', 'High', 'Medium']
export const statuses = ['Open', 'In review', 'Resolved', 'Accepted risk']
export const limits = {
  files: 500,
  fileBytes: 256 * 1024,
  totalBytes: 8 * 1024 * 1024,
  findings: 200,
}
export function supported(path) {
  return (
    !/(?:^|\/)(?:\.git|node_modules|vendor|dist|build|coverage|\.next|\.venv|__pycache__)(?:\/|$)/i.test(
      path
    ) &&
    !/(?:\.min\.[cm]?js|(?:^|\/)(?:package-lock\.json|yarn\.lock|pnpm-lock\.yaml))$/i.test(
      path
    ) &&
    /(?:\.(?:[cm]?[jt]sx?|py|rb|go|java|php|json|ya?ml|toml|ini|cfg|conf|env|pem|key|sh)|(?:^|\/)(?:Dockerfile(?:\.[\w-]+)?|\.env(?:\.[\w-]+)?))$/i.test(
      path
    )
  )
}
export function safePath(path) {
  return (
    typeof path === 'string' &&
    path.length > 0 &&
    path.length <= 300 &&
    !/[\x00-\x1f\x7f\\]/.test(path) &&
    !path.startsWith('/') &&
    !/^[A-Za-z]:/.test(path) &&
    !path.split('/').some((p) => p === '..' || p === '.' || !p)
  )
}
export function findingKey(f) {
  return JSON.stringify([f.rule, f.path, f.line])
}
export function scanFiles(files) {
  if (!files.length || files.length > limits.files)
    throw new Error('Select between 1 and 500 supported source files.')
  let bytes = 0
  const findings = []
  for (const { path, text } of files) {
    if (!safePath(path) || !supported(path) || typeof text !== 'string')
      throw new Error('Use supported files with relative paths.')
    const size = new TextEncoder().encode(text).length
    bytes += size
    if (size > limits.fileBytes || bytes > limits.totalBytes)
      throw new Error(
        'Scan a smaller directory. Limits are 256 KiB per file and 8 MiB per scan.'
      )
    const checks = rules.filter((r) => r.files.test(path))
    for (const [index, line] of text.split(/\r?\n/).entries()) {
      for (const r of checks)
        if (r.pattern.test(line)) {
          findings.push({ rule: r.id, path, line: index + 1 })
          if (findings.length > limits.findings)
            throw new Error(
              'This scan exceeds 200 findings. Scan a smaller directory.'
            )
        }
    }
  }
  findings.sort(
    (a, b) =>
      levels.indexOf(byRule[a.rule].severity) -
        levels.indexOf(byRule[b.rule].severity) ||
      a.path.localeCompare(b.path) ||
      a.line - b.line
  )
  return { files: files.length, findings }
}
export const sampleFiles = [
  {
    path: 'src/config/auth.ts',
    text: [
      '// Example service configuration',
      'export const auth = {',
      '  issuer: "internal",',
      '  apiKey: "illustrative-demo-value",',
      '}',
    ].join('\n'),
  },
  {
    path: 'src/client/http.ts',
    text: [
      '// Example transport settings',
      'export const tls = {',
      '  rejectUnauthorized: false,',
      '}',
    ].join('\n'),
  },
  {
    path: 'src/ui/notice.ts',
    text: [
      'export function showNotice(el, message) {',
      '  el.innerHTML = message',
      '}',
    ].join('\n'),
  },
]
