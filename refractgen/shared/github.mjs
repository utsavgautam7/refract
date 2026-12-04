import { limits, safePath, scanFiles, supported } from './scanner.mjs'

const slugPattern = /^[a-z\d](?:[a-z\d-]{0,38})\/[a-z\d_.-]{1,100}$/i
const shaPattern = /^[0-9a-f]{40}$/
function validSlug(value) {
  return typeof value === 'string' && slugPattern.test(value) && safePath(value)
}
function validRef(ref) {
  return (
    typeof ref === 'string' &&
    ref.length <= 255 &&
    safePath(ref) &&
    !/[\s~^:?*[\]]|\.\.|@\{/.test(ref)
  )
}
export function validSource(source) {
  return (
    !!source &&
    validSlug(source.slug) &&
    validRef(source.ref) &&
    typeof source.commit === 'string' &&
    shaPattern.test(source.commit) &&
    (source.folder === '' || safePath(source.folder))
  )
}
export function repositoryLink(input) {
  const invalid = () =>
    Error(
      'Paste an HTTPS GitHub repository or folder link, such as https://github.com/owner/repository.'
    )
  let url, parts
  try {
    url = new URL(String(input).trim())
    parts = url.pathname
      .replace(/^\/|\/$/g, '')
      .split('/')
      .map(decodeURIComponent)
  } catch {
    throw invalid()
  }
  const [owner, name, view, ...location] = parts
  const slug = owner + '/' + (name || '').replace(/\.git$/i, '')
  const tree = location.join('/')
  if (
    url.origin !== 'https://github.com' ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !validSlug(slug) ||
    (view !== undefined && (view !== 'tree' || !safePath(tree)))
  )
    throw invalid()
  return { slug, tree }
}
const encodePath = (path) => path.split('/').map(encodeURIComponent).join('/')
export function sourceLink(source, finding) {
  const base = 'https://github.com/' + source.slug
  if (finding)
    return (
      base +
      '/blob/' +
      source.commit +
      '/' +
      encodePath(finding.path) +
      '#L' +
      finding.line
    )
  return (
    base +
    '/tree/' +
    source.commit +
    (source.folder ? '/' + encodePath(source.folder) : '')
  )
}
export async function scanGitHub({
  url,
  ref = '',
  folder = '',
  token = '',
  signal,
  progress = () => {},
  request = fetch,
}) {
  const { slug, tree: linkedTree } = repositoryLink(url)
  ref = ref.trim()
  folder = folder.trim().replace(/\/$/, '')
  token = token.trim()
  if (ref && !validRef(ref)) throw Error('Enter a valid branch, tag or commit.')
  if (folder && !safePath(folder))
    throw Error('Enter a folder path relative to the repository root.')
  const controller = new AbortController()
  const cancel = () => controller.abort()
  signal?.addEventListener('abort', cancel, { once: true })
  if (signal?.aborted) cancel()
  const timer = setTimeout(cancel, 180000)
  const api = 'https://api.github.com/repos/' + slug
  async function read(endpoint, { raw = false, publicFile = false } = {}) {
    const headers = publicFile
      ? {}
      : {
          Accept: raw
            ? 'application/vnd.github.raw+json'
            : 'application/vnd.github+json',
        }
    if (token && !publicFile) headers.Authorization = 'Bearer ' + token
    const response = await request(endpoint, {
      headers,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
      cache: 'no-store',
      signal: controller.signal,
    })
    if (response.status === 404)
      throw Error(
        'GitHub could not find the repository, revision or file. Check the URL, branch and read access.'
      )
    if (response.status === 401)
      throw Error(
        'GitHub rejected the access token. Check its expiry and repository permissions.'
      )
    if (
      [403, 429].includes(response.status) &&
      response.headers.get('x-ratelimit-remaining') === '0'
    ) {
      const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000
      const retry =
        reset > Date.now()
          ? 'Retry after ' +
            new Date(reset).toLocaleTimeString([], {
              hour: 'numeric',
              minute: '2-digit',
            }) +
            '.'
          : 'Retry later.'
      throw Error(
        'GitHub’s API request limit has been reached. ' +
          retry +
          ' You can also use a local checkout or a read-only token under Scan options.'
      )
    }
    if ([403, 429].includes(response.status))
      throw Error(
        'GitHub limited or denied the request. Check Contents read access, add a token for a higher API limit, or retry later.'
      )
    if (!response.ok)
      throw Error(
        'GitHub could not complete the import (HTTP ' + response.status + ').'
      )
    return raw ? response : response.json()
  }
  try {
    progress('Resolving repository and commit…')
    const metadata = await read(api)
    if (linkedTree) {
      const matches = (candidate) =>
        candidate &&
        (linkedTree === candidate || linkedTree.startsWith(candidate + '/'))
      if (ref && !matches(ref))
        throw Error(
          'The revision in Scan options must match the GitHub link. Clear the revision to use the link as pasted.'
        )
      if (!ref && matches(metadata.default_branch))
        ref = metadata.default_branch
      if (!ref) {
        const first = linkedTree.split('/')[0]
        if (shaPattern.test(first) || !linkedTree.includes('/')) ref = first
        else {
          const prefix = encodeURIComponent(first)
          for (const kind of ['heads', 'tags']) {
            const refs = await read(
              api + '/git/matching-refs/' + kind + '/' + prefix
            )
            ref = refs
              .map((r) => r.ref.slice(('refs/' + kind + '/').length))
              .filter(matches)
              .sort((a, b) => b.length - a.length)[0]
            if (ref) break
          }
          if (!ref)
            throw Error(
              'The branch or tag in that GitHub link was not found. Use the main repository URL and enter the revision under Scan options.'
            )
        }
      }
      const linkedFolder = linkedTree.slice(ref.length).replace(/^\//, '')
      if (folder && linkedFolder && folder !== linkedFolder)
        throw Error(
          'The folder in Scan options differs from the link. Use the repository’s main URL to choose another folder.'
        )
      folder ||= linkedFolder
    }
    ref ||= metadata.default_branch
    if (!validRef(ref) || !validSlug(metadata.full_name))
      throw Error('GitHub returned incomplete repository information.')
    const revision = await read(api + '/commits/' + encodeURIComponent(ref))
    const source = {
      slug: metadata.full_name,
      ref,
      commit: revision.sha,
      folder,
    }
    if (!validSource(source) || !shaPattern.test(revision.commit?.tree?.sha))
      throw Error('GitHub could not resolve a commit for this repository.')
    progress('Checking file coverage…')
    let tree = revision.commit.tree.sha
    // Resolve the chosen directory first so monorepos can scan a small subtree.
    if (folder) {
      for (const part of folder.split('/')) {
        const listing = await read(api + '/git/trees/' + tree)
        const next = listing.tree.find(
          (e) => e.type === 'tree' && e.path === part
        )
        if (!next || !shaPattern.test(next.sha))
          throw Error(
            'This folder could not be found at the selected revision.'
          )
        tree = next.sha
      }
    }
    const listing = await read(api + '/git/trees/' + tree + '?recursive=1')
    if (listing.truncated)
      throw Error(
        'GitHub returned a partial file listing. Choose a smaller folder under Scan options.'
      )
    const files = listing.tree
      .filter((e) => e.type === 'blob' && ['100644', '100755'].includes(e.mode))
      .map((e) => ({ ...e, path: folder ? folder + '/' + e.path : e.path }))
      .filter((e) => supported(e.path))
    if (!files.length)
      throw Error('This selection has no supported source files.')
    if (files.some((e) => !safePath(e.path) || !shaPattern.test(e.sha)))
      throw Error(
        'A source path in this selection cannot be represented. Choose a smaller folder.'
      )
    if (
      files.length > limits.files ||
      files.some(
        (e) =>
          !Number.isSafeInteger(e.size) ||
          e.size < 0 ||
          e.size > limits.fileBytes
      ) ||
      files.reduce((sum, e) => sum + e.size, 0) > limits.totalBytes
    )
      throw Error(
        'Choose a smaller folder under Scan options. Each scan supports 500 files, 256 KiB per file and 8 MiB in total.'
      )
    const texts = new Array(files.length)
    let next = 0,
      done = 0
    const update = () =>
      progress('Reading ' + done + ' of ' + files.length + ' files…')
    update()
    async function readFiles() {
      while (next < files.length && !controller.signal.aborted) {
        const i = next++,
          entry = files[i]
        const publicFile = !metadata.private && !token
        const endpoint = publicFile
          ? 'https://raw.githubusercontent.com/' +
            source.slug +
            '/' +
            source.commit +
            '/' +
            encodePath(entry.path)
          : api + '/git/blobs/' + entry.sha
        const response = await read(endpoint, { raw: true, publicFile })
        const bytes = await response.arrayBuffer()
        if (bytes.byteLength !== entry.size)
          throw Error(
            'A downloaded file did not match the commit listing. Retry the import.'
          )
        const text = new TextDecoder().decode(bytes)
        if (text.startsWith('version https://git-lfs.github.com/spec/v1'))
          throw Error(
            'This selection contains a Git LFS pointer. Scan a local checkout with the files downloaded.'
          )
        texts[i] = { path: entry.path, text }
        done++
        update()
      }
    }
    await Promise.all(
      Array.from({ length: Math.min(4, files.length) }, readFiles)
    )
    controller.signal.throwIfAborted()
    return { ...scanFiles(texts), source }
  } catch (error) {
    if (controller.signal.aborted)
      throw Error(
        signal?.aborted
          ? 'Import cancelled.'
          : 'GitHub import timed out. Retry or choose a smaller folder.'
      )
    if (error instanceof TypeError)
      throw Error(
        'Could not reach GitHub. Check your connection and use the repository’s current URL.'
      )
    throw error
  } finally {
    clearTimeout(timer)
    controller.abort()
    signal?.removeEventListener('abort', cancel)
  }
}
