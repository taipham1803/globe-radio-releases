// Opens a station the way the app does and says whether sound comes out.
//   ok     sound (or a playable list of sound) arrived
//   gone   nobody anywhere can play it: no such server, or a security certificate that phones refuse
//   maybe  silent from here, but it could be this computer's country, a busy server or a short break
//   skip   says nothing about the station: this computer asked too fast or cannot reach that part of the net
import dns from 'node:dns/promises';
import net from 'node:net';
import tls from 'node:tls';

const UA = 'GlobeRadio/1.0', names = new Map();
const lookup = (h) => {
  if (net.isIP(h.replace(/^\[|\]$/g, ''))) return Promise.resolve(h.replace(/^\[|\]$/g, ''));
  // resolve4 runs side by side; dns.lookup only does four names at a time, so it is just the second try.
  if (!names.has(h)) {
    const p = dns.resolve4(h).then((a) => a[0]).catch((e) => dns.lookup(h, { family: 4 }).then((a) => a.address, (f) => { throw f.code === 'ENOTFOUND' && ['ENOTFOUND', 'ENODATA'].includes(e.code) ? f : Object.assign(f, { code: 'DNS' }); }));
    p.catch(() => names.delete(h));
    names.set(h, p);
  }
  return names.get(h);
};

/** The body of an answer that is sent in pieces, each with its length in front. */
function joined(b) {
  const parts = [];
  for (let i = 0; ;) {
    const e = b.indexOf('\r\n', i), n = e < 0 ? 0 : parseInt(b.subarray(i, e).toString('latin1'), 16);
    if (!n) return Buffer.concat(parts);
    parts.push(b.subarray(e + 2, e + 2 + n));
    i = e + 4 + n;
  }
}

/** One request over a plain socket: fetch() refuses the "ICY 200 OK" that old radio servers answer with. */
async function get(u, ms, want = 1500) {
  const ip = await lookup(u.hostname), safe = u.protocol === 'https:';
  return new Promise((done, fail) => {
    const port = +u.port || (safe ? 443 : 80), host = u.hostname;
    const s = safe ? tls.connect({ host: ip, port, servername: net.isIP(host) ? undefined : host, ALPNProtocols: ['http/1.1'] }) : net.connect({ host: ip, port });
    let b = Buffer.alloc(0), head = null, stage = 'connect';
    const end = (e) => { clearTimeout(t); s.destroy(); if (head) { head.body = /chunked/i.test(head.headers['transfer-encoding'] ?? '') ? joined(b) : b; done(head); } else fail(e ?? Object.assign(new Error('closed without an answer'), { code: 'EMPTY' })); };
    const t = setTimeout(() => end(Object.assign(new Error(`timeout: ${stage}`), { code: 'TIMEOUT' })), ms);
    s.on('error', end); s.on('end', () => end()); s.on('close', () => end());
    s.on(safe ? 'secureConnect' : 'connect', () => {
      stage = 'answer';
      s.write(`GET ${u.pathname}${u.search} HTTP/1.1\r\nHost: ${u.host}\r\nUser-Agent: ${UA}\r\nAccept: */*\r\nIcy-MetaData: 1\r\nConnection: close\r\n\r\n`);
    });
    s.on('data', (d) => {
      b = Buffer.concat([b, d]);
      if (!head) {
        let i = b.indexOf('\r\n\r\n'), n = 4;
        if (i < 0) { i = b.indexOf('\n\n'); n = 2; }
        if (i < 0) { if (b.length > 32768) end(Object.assign(new Error('no headers'), { code: 'EMPTY' })); return; }
        const [first, ...rest] = b.subarray(0, i).toString('latin1').split(/\r?\n/);
        head = { status: +(first.match(/^(?:HTTP\/[\d.]+|ICY)\s+(\d{3})/i)?.[1] ?? 0), headers: Object.fromEntries(rest.map((l) => { const k = l.indexOf(':'); return [l.slice(0, k).trim().toLowerCase(), l.slice(k + 1).trim()]; })) };
        b = b.subarray(i + n);
      }
      if (b.length >= want || head.status >= 300) end();
    });
  });
}

const GONE = new Set(['ENOTFOUND', 'CERT_HAS_EXPIRED', 'ERR_TLS_CERT_ALTNAME_INVALID', 'DEPTH_ZERO_SELF_SIGNED_CERT']);
// Phones fetch a missing certificate link by themselves; the rest is this computer's own trouble.
const SKIP = new Set(['UNABLE_TO_VERIFY_LEAF_SIGNATURE', 'UNABLE_TO_GET_ISSUER_CERT_LOCALLY', 'DNS', 'ENETUNREACH', 'EADDRNOTAVAIL', 'EMFILE']);

export async function check(link, ms = 9000, hops = 6) {
  let u;
  try { u = new URL(link); } catch { return ['maybe', 'bad address']; }
  const until = Date.now() + ms;
  while (hops-- > 0) {
    if (!/^https?:$/.test(u.protocol)) return ['maybe', `other kind of link: ${u.protocol}`];
    let r;
    try { r = await get(u, Math.max(500, until - Date.now())); }
    catch (e) { return [GONE.has(e.code) ? 'gone' : SKIP.has(e.code) ? 'skip' : 'maybe', e.code === 'TIMEOUT' ? e.message : e.code ?? e.message]; }
    if (r.status >= 300 && r.status < 400 && r.headers.location) { try { u = new URL(r.headers.location, u); } catch { return ['maybe', 'bad redirect']; } continue; }
    if (r.status === 429) return ['skip', 'asked too fast'];
    if (r.status < 200 || r.status > 299) return ['maybe', `answer ${r.status}`];
    const kind = (r.headers['content-type'] ?? '').toLowerCase(), text = r.body.subarray(0, 1500).toString('latin1').trim();
    if (/^#EXTM3U/.test(text) && /#EXT-X-/.test(text)) return ['ok', 'hls'];
    if (/mpegurl|scpls/.test(kind) || /^(#EXTM3U|\[playlist\])/i.test(text)) {
      const next = text.match(/^(?:File\d+=)?(https?:\/\/\S+)/im)?.[1];
      if (!next) return ['maybe', 'empty list'];
      try { u = new URL(next); } catch { return ['maybe', 'bad list']; }
      continue;
    }
    if (/^<(!doctype|html|head|\?xml)/i.test(text) || kind.startsWith('text/html')) return ['maybe', 'a web page, not sound'];
    if (r.body.length === 0) return ['maybe', 'silence'];
    return ['ok', kind || 'sound'];
  }
  return ['maybe', 'too many redirects'];
}

/** Checks many links at once, never more than `perHost` on one server. Stops at `budget` ms; what is left stays unknown. */
export async function checkAll(links, { at = 250, perHost = 3, ms = 9000, budget = 8 * 60000 } = {}) {
  const out = new Map(), end = Date.now() + budget, busy = new Map(), rest = new Map(), waiting = new Map(), hosts = [];
  for (const l of new Set(links)) {
    let h = ''; try { h = new URL(l).hostname; } catch {}
    if (!waiting.has(h)) { waiting.set(h, []); hosts.push(h); }
    waiting.get(h).push(l);
  }
  let i = 0;
  const next = () => {
    for (let k = 0; k < hosts.length; k++) {
      const j = (i + k) % hosts.length, h = hosts[j];
      if ((busy.get(h) ?? 0) >= perHost || (rest.get(h) ?? 0) > Date.now()) continue;
      const l = waiting.get(h).pop();
      if (waiting.get(h).length === 0) { hosts.splice(j, 1); i = j; } else i = j + 1;
      return [h, l];
    }
  };
  const work = async () => {
    while (Date.now() < end) {
      const n = next();
      if (!n) { if (!hosts.length) return; await new Promise((r) => setTimeout(r, 50)); continue; }
      busy.set(n[0], (busy.get(n[0]) ?? 0) + 1);
      const r = await check(n[1], ms).catch((e) => ['skip', e.message]);
      if (r[1] === 'asked too fast') rest.set(n[0], Date.now() + 15000);
      out.set(n[1], r);
      busy.set(n[0], busy.get(n[0]) - 1);
    }
  };
  await Promise.all(Array.from({ length: at }, work));
  return out;
}
