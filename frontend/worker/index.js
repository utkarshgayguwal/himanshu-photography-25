// Runs only for the reels (see run_worker_first in wrangler.jsonc); everything else is served as plain files.
// iPhones and Safari ask for videos in pieces (HTTP Range), which Cloudflare's static files don't support,
// so this answers those requests with just the piece that was asked for.

import sizes from './reel-sizes.json' // written by every `npm run build`

/** "bytes=0-99" -> { start, end }, null if it should be ignored, 'invalid' if it is outside the file. */
function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim())
  if (!m || (!m[1] && !m[2])) return null
  let start, end
  if (m[1]) {
    start = Number(m[1])
    end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1
    if (m[2] && Number(m[2]) < start) return null
  } else {
    if (Number(m[2]) === 0) return 'invalid'
    start = Math.max(0, size - Number(m[2]))
    end = size - 1
  }
  return start >= size ? 'invalid' : { start, end }
}

/** Passes on only the bytes from start to end, then stops reading the file. */
function slice(body, start, end) {
  const reader = body.getReader()
  let at = 0
  return new ReadableStream({
    async pull(controller) {
      while (true) {
        const { done, value } = await reader.read()
        if (done) return controller.close()
        const from = Math.max(0, start - at)
        const to = Math.min(value.byteLength, end + 1 - at)
        at += value.byteLength
        if (from < to) controller.enqueue(value.subarray(from, to))
        if (at > end) {
          controller.close()
          await reader.cancel()
          return
        }
        if (from < to) return
      }
    },
    cancel: (reason) => reader.cancel(reason),
  })
}

export default {
  async fetch(request, env) {
    const range = request.headers.get('Range')
    const file = await env.ASSETS.fetch(request)
    if (file.status !== 200) return file

    const headers = new Headers(file.headers)
    headers.set('Accept-Ranges', 'bytes')
    const size = sizes[new URL(request.url).pathname]
    const ifRange = request.headers.get('If-Range')
    const changed = ifRange && ifRange !== headers.get('ETag')
    const piece = range && request.method === 'GET' && size && !changed ? parseRange(range, size) : null
    if (!piece) return new Response(file.body, { status: 200, headers })

    if (piece === 'invalid') {
      await file.body?.cancel()
      headers.set('Content-Range', `bytes */${size}`)
      return new Response(null, { status: 416, headers })
    }
    const length = piece.end - piece.start + 1
    headers.set('Content-Range', `bytes ${piece.start}-${piece.end}/${size}`)
    headers.set('Content-Length', String(length))
    return new Response(slice(file.body, piece.start, piece.end).pipeThrough(new FixedLengthStream(length)), { status: 206, headers })
  },
}
