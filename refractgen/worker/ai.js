export async function explain(rule, key, send = fetch) {
  const response = await send(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + key,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(18000),
      body: JSON.stringify({
        model: 'openai/gpt-oss-20b',
        reasoning_effort: 'low',
        temperature: 0.15,
        max_completion_tokens: 800,
        messages: [
          {
            role: 'system',
            content:
              'You assist defensive code reviewers. Give a concise plain-text remediation note under 95 words. Describe what to verify, a safe change, and how to confirm the fix. No code blocks, attack instructions, invented context, markdown headings or claims about seeing source code.',
          },
          {
            role: 'user',
            content: [rule.title, rule.reason, rule.fix].join('\n'),
          },
        ],
      }),
    }
  )
  if (!response.ok) {
    console.warn('Groq review request failed with HTTP', response.status)
    throw new Error('Provider temporarily unavailable.')
  }
  const result = (await response.json()).choices?.[0]?.message?.content
  if (typeof result !== 'string' || !result.trim())
    throw new Error('Empty provider response.')
  return result.trim().slice(0, 2200)
}
