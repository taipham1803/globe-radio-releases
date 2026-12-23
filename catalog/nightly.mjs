// Fetches the open Radio Browser directory and rebuilds data/ in the given site folder.
// If anything looks wrong, the list that is already online is kept.
import fs from 'node:fs';
globalThis.fs = fs;
const out = process.argv[2], here = import.meta.dirname, SITE = 'https://taipham1803.github.io/globe-radio-releases/data/';
const FILES = ['stations.bin', 'stations-web.bin', 'stations-watch.tsv', 'version.json'];

async function list() {
  let hosts = ['de1.api.radio-browser.info', 'de2.api.radio-browser.info', 'fi1.api.radio-browser.info'];
  try { hosts = [...new Set((await (await fetch('https://all.api.radio-browser.info/json/servers')).json()).map((s) => s.name))]; } catch {}
  for (const h of hosts) {
    try {
      const r = await fetch(`https://${h}/json/stations?hidebroken=true&limit=300000`, { headers: { 'user-agent': 'GlobeRadio/1.0' }, signal: AbortSignal.timeout(180000) });
      if (r.ok) { const j = await r.json(); if (j.length > 45000) return j; console.log(h, 'only', j.length); }
    } catch (e) { console.log(h, e.message); }
  }
  throw new Error('no directory server answered');
}

try {
  const removed = new Set(fs.readFileSync(`${here}/removed.txt`, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && l[0] !== '#'));
  const all = (await list()).filter((s) => !removed.has(s.stationuuid));
  fs.writeFileSync(`${here}/raw/stations.json`, JSON.stringify(all));
  const { catalog } = await import('./catalog.mjs');
  fs.mkdirSync(`${here}/new`, { recursive: true });
  catalog(`${here}/raw`, `${here}/raw/stations.json`, `${here}/new`);
  const v = JSON.parse(fs.readFileSync(`${here}/new/version.json`, 'utf8'));
  if (v.stations < 45000 || v.countries < 180) throw new Error(`suspicious list: ${JSON.stringify(v)}`);
  for (const f of FILES) fs.copyFileSync(`${here}/new/${f}`, `${out}/data/${f}`);
  console.log('new list', v);
} catch (e) {
  console.log('::warning::keeping the list that is online:', e.message);
  for (const f of FILES) { const r = await fetch(SITE + f).catch(() => null); if (r?.ok) fs.writeFileSync(`${out}/data/${f}`, Buffer.from(await r.arrayBuffer())); }
}
