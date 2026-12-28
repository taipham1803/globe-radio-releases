// Remembers which stations stay silent, night after night, and acts on it:
//   a spare link that plays goes first; three bad nights in a row hide a dead station and move a silent one down.
// data/health.json: { day, bad: { id: [nights, last day, "gone" | "maybe" | "spare"] } }
import { checkAll } from './check.mjs';

const NIGHTS = 3, link = (s) => s.url_resolved || s.url;
const host = (l) => { try { return new URL(l).hostname; } catch { return ''; } };

/** Tonight's stations: the popular ones, everything that failed before, and a third of the rest. */
export function tonight(all, health, day, popular = 8000) {
  const top = new Set([...all].sort((a, b) => b.clickcount - a.clickcount).slice(0, popular).map((s) => s.stationuuid));
  return all.filter((s) => top.has(s.stationuuid) || health.bad[s.stationuuid] || parseInt(s.stationuuid.slice(0, 8), 16) % 3 === day % 3);
}

/** Joins both rounds into one word per station: ok, spare, gone, maybe or skip. */
export function verdicts(list, first, second) {
  const out = new Map();
  for (const s of list) {
    const a = first.get(link(s)), b = second.get(link(s)), c = s.url !== link(s) ? second.get(s.url) : undefined;
    if (a?.[0] === 'ok' || b?.[0] === 'ok') out.set(s, 'ok');
    else if (c?.[0] === 'ok') out.set(s, 'spare');
    else out.set(s, !a || !b || a[0] === 'skip' || b[0] === 'skip' || c?.[0] === 'skip' ? 'skip' : a[0] === 'gone' && b[0] === 'gone' && (!c || c[0] === 'gone') ? 'gone' : 'maybe');
  }
  // A server that turns away most of its many stations is turning away this computer.
  const n = new Map();
  for (const [s, v] of out) { const h = host(link(s)), x = n.get(h) ?? [0, 0]; x[0]++; if (v === 'maybe') x[1]++; n.set(h, x); }
  for (const [s, v] of out) { const [all, silent] = n.get(host(link(s))); if (v === 'maybe' && all >= 12 && silent > all / 2) out.set(s, 'skip'); }
  return out;
}

export function remember(health, found, day) {
  const bad = { ...health.bad };
  for (const [s, v] of found) {
    const id = s.stationuuid, [nights, last] = bad[id] ?? [0, 0];
    if (v === 'ok') delete bad[id];
    else if (v !== 'skip') bad[id] = [last === day ? nights : nights + 1, day, v];
  }
  return { day, bad };
}

/** Changes the directory's list accordingly. Nothing is ever judged by one night. */
export function apply(all, health) {
  const n = { hidden: 0, lower: 0, spare: 0 };
  const list = all.filter((s) => {
    const [nights, , v] = health.bad[s.stationuuid] ?? [0];
    if (v === 'spare') { [s.url, s.url_resolved] = [link(s), s.url]; n.spare++; }
    if (nights < NIGHTS || v === 'spare') return true;
    if (v === 'gone') { n.hidden++; return false; }
    s.clickcount = Math.floor(s.clickcount / 30); s.votes = Math.floor(s.votes / 30); n.lower++;
    return true;
  });
  // More than a few in a hundred would mean the check itself is broken.
  if (n.hidden > all.length * 0.03 || n.lower > all.length * 0.06) throw new Error(`too many silent stations: ${JSON.stringify(n)}`);
  return [list, n];
}

export async function look(all, health, day) {
  const list = tonight(all, health, day), t = Date.now();
  const first = await checkAll(list.map(link), { budget: 8 * 60000 });
  const failed = list.filter((s) => { const v = first.get(link(s))?.[0]; return v && v !== 'ok'; });
  const second = await checkAll(failed.flatMap((s) => [link(s), s.url]), { at: 150, perHost: 2, ms: 14000, budget: 6 * 60000 });
  const found = verdicts(list, first, second), n = {}, why = {};
  for (const [s, v] of found) { n[v] = (n[v] ?? 0) + 1; if (v === 'maybe' || v === 'gone') { const w = second.get(link(s)).join(': '); why[w] = (why[w] ?? 0) + 1; } }
  console.log(`tried ${list.length} stations in ${Math.round((Date.now() - t) / 1000)} s`, n, Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 12));
  if ((n.ok ?? 0) < (list.length - (n.skip ?? 0)) * 0.85) throw new Error('too few stations answered: not counting tonight');
  return remember(health, found, day);
}
