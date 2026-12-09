// Sync server for the Japanese study hub: stores one encrypted blob per sync code in a D1 database.
// The app encrypts everything on the device before sending it, so this server only ever sees ciphertext.
// Whoever first saves a code sets its write key; later saves must send the same key (only its hash is stored).
const ORIGINS = /^(https:\/\/joeljefferson2508-lab\.github\.io|http:\/\/localhost(:\d+)?)$/;
const MAX = 1_500_000; // bytes per sync file

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGINS.test(origin) ? origin : 'https://joeljefferson2508-lab.github.io',
      'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Write-Key',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin'
    };
    const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const m = new URL(req.url).pathname.match(/^\/v1\/(c-[A-Za-z0-9_-]{16,64})$/);
    if (!m) return json({ error: 'Not found' }, 404);
    const id = m[1];

    if (req.method === 'GET') {
      const row = await env.DB.prepare('SELECT data, updated FROM blobs WHERE id = ?').bind(id).first();
      return row ? json({ data: row.data, updated: row.updated }) : json({ error: 'No sync data for that code.' }, 404);
    }
    if (req.method === 'PUT') {
      const key = req.headers.get('X-Write-Key') || '';
      if (!/^[0-9a-f]{64}$/.test(key)) return json({ error: 'Missing write key.' }, 401);
      const body = await req.text();
      if (body.length > MAX) return json({ error: 'Sync data is too large.' }, 413);
      let o; try { o = JSON.parse(body); } catch { return json({ error: 'Not JSON.' }, 400); }
      if (!o || typeof o.ct !== 'string' || typeof o.iv !== 'string' || typeof o.salt !== 'string') return json({ error: 'Only encrypted sync data is accepted.' }, 400);
      const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)))].map(b => b.toString(16).padStart(2, '0')).join('');
      const row = await env.DB.prepare('SELECT keyhash FROM blobs WHERE id = ?').bind(id).first();
      if (row && row.keyhash !== hash) return json({ error: 'Wrong write key for this sync code.' }, 403);
      const now = Date.now();
      if (row) await env.DB.prepare('UPDATE blobs SET data = ?, updated = ? WHERE id = ?').bind(body, now, id).run();
      else await env.DB.prepare('INSERT INTO blobs (id, keyhash, data, updated) VALUES (?, ?, ?, ?)').bind(id, hash, body, now).run();
      return json({ ok: true, updated: now });
    }
    return json({ error: 'Method not allowed' }, 405);
  }
};
