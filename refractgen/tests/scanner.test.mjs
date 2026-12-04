import test from 'node:test'
import assert from 'node:assert/strict'
import {
  rules,
  sampleFiles,
  scanFiles,
  limits,
  supported,
  safePath,
} from '../shared/scanner.mjs'
import { explain } from '../worker/ai.js'
test('sample report carries only rule and location', () => {
  const report = scanFiles(sampleFiles)
  assert.equal(report.files, 3)
  assert.deepEqual(
    report.findings.map((f) => f.rule),
    ['TLS-001', 'SEC-002', 'WEB-001']
  )
  assert.ok(
    report.findings.every(
      (f) => Object.keys(f).sort().join(',') === 'line,path,rule'
    )
  )
  assert.ok(!JSON.stringify(report).includes('illustrative-demo-value'))
})
test('safe source, excluded paths and size limits', () => {
  assert.equal(
    scanFiles([{ path: 'safe.py', text: 'value = 10' }]).findings.length,
    0
  )
  for (const p of [
    'node_modules/lib/app.js',
    'project/.git/code.js',
    'code.min.js',
    'package-lock.json',
    'image.jpg',
  ])
    assert.equal(supported(p), false)
  for (const p of ['../code.ts', '/tmp/a.ts', 'a//file.ts', 'C:/key.pem'])
    assert.equal(safePath(p), false)
  assert.throws(() =>
    scanFiles([{ path: 'code.ts', text: 'x'.repeat(limits.fileBytes + 1) }])
  )
})
test('every rule has a positive fixture', () => {
  const examples = [
    ['key.pem', '-----BEGIN PRIVATE KEY-----'],
    ['config.ts', 'const apiKey = "illustrative-value"'],
    ['network.py', 'verify=False'],
    ['box.ts', 'el.textContent = str;\nel.innerHTML = str;'],
    ['parser.py', 'yaml.unsafe_load(value)'],
    ['settings.py', 'DEBUG=True'],
    ['db.py', 'cursor.execute(f"SELECT {field}")'],
    ['Dockerfile', 'USER root'],
  ]
  assert.deepEqual(
    new Set(
      scanFiles(examples.map(([path, text]) => ({ path, text }))).findings.map(
        (f) => f.rule
      )
    ),
    new Set(rules.map((r) => r.id))
  )
})
test('Groq adapter sends only the standard rule and handles unavailable service', async () => {
  const rule = rules[0]
  assert.equal(
    await explain(rule, 'test', async (url, init) => {
      assert.equal(new URL(url).hostname, 'api.groq.com')
      const body = JSON.parse(init.body)
      assert.equal(
        body.messages[1].content,
        [rule.title, rule.reason, rule.fix].join('\n')
      )
      return Response.json({
        choices: [{ message: { content: 'Verify the configuration.' } }],
      })
    }),
    'Verify the configuration.'
  )
  await assert.rejects(
    explain(rule, 'test', async () => new Response(null, { status: 503 }))
  )
})
