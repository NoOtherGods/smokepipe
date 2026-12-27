// Serves the page and video from KV. The video is stored in 4 MB parts so seeking (Range) stays cheap.
const PART = 4 * 1024 * 1024, KV = { cacheTtl: 3600 };
export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (path === '/' || path === '/index.html') return new Response(await env.FILES.get('index.html', { cacheTtl: 60 }), { headers: { 'content-type': 'text/html; charset=utf-8' } });
    if (path === '/poster.jpg') return new Response(await env.FILES.get('poster.jpg', { type: 'stream', ...KV }), { headers: { 'content-type': 'image/jpeg' } });
    const m = path.match(/^\/(v\w+)\.mp4$/);
    const size = m && +(await env.FILES.get(m[1] + '/size', KV));
    if (!size) return new Response('Not found', { status: 404 });
    let a = 0, b = size - 1, status = 200;
    const r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
    if (r && (r[1] || r[2])) {
      status = 206;
      if (r[1]) { a = +r[1]; if (r[2]) b = Math.min(b, +r[2]); } else a = Math.max(0, size - +r[2]);
      if (a > b) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
    }
    const headers = { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': String(b - a + 1), 'cache-control': 'public, max-age=86400' };
    if (status === 206) headers['content-range'] = `bytes ${a}-${b}/${size}`;
    if (req.method === 'HEAD') return new Response(null, { status, headers });
    let pos = a;
    const body = new ReadableStream({
      async pull(c) {
        if (pos > b) return c.close();
        const i = Math.floor(pos / PART), s = pos - i * PART, buf = await env.FILES.get(`${m[1]}/${i}`, { type: 'arrayBuffer', ...KV });
        if (!buf) return c.error(new Error('missing part'));
        const e = Math.min(buf.byteLength, b - i * PART + 1);
        c.enqueue(new Uint8Array(buf, s, e - s)); pos = i * PART + e;
      },
    });
    return new Response(body.pipeThrough(new FixedLengthStream(b - a + 1)), { status, headers });
  },
};
