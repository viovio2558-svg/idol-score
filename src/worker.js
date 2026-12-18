const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const eq = (a, b) => { if (!a || !b || a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
let ready = null;
const init = env => (ready = ready || env.DB.prepare('CREATE TABLE IF NOT EXISTS idol_kv (k TEXT PRIMARY KEY, v TEXT NOT NULL)').run().catch(e => { ready = null; throw e; }));
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/api/check') return J({ ok: eq(req.headers.get('x-pw'), env.SUPER_PASSWORD) });
    if (u.pathname === '/api/state') {
      await init(env);
      if (req.method === 'GET') {
        const r = await env.DB.prepare("SELECT v FROM idol_kv WHERE k='state'").first();
        return new Response(r ? r.v : 'null', { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
      }
      if (req.method === 'PUT') {
        if (!eq(req.headers.get('x-pw'), env.SUPER_PASSWORD)) return J({ error: 'auth' }, 401);
        const b = await req.text();
        if (b.length > 900000) return J({ error: 'too big' }, 413);
        try { JSON.parse(b); } catch (e) { return J({ error: 'bad json' }, 400); }
        await env.DB.prepare("INSERT INTO idol_kv (k, v) VALUES ('state', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(b).run();
        return J({ ok: 1 });
      }
      return J({ error: 'method' }, 405);
    }
    const r = await env.ASSETS.fetch(req);
    if (!(r.headers.get('content-type') || '').includes('text/html')) return r;
    const hd = new Headers(r.headers); hd.set('cache-control', 'no-store');
    return new Response(r.body, { status: r.status, headers: hd });
  },
};
