// Patch levels table: how loud every bank patch plays at vol 1, so a composer can set track volumes
// from a table instead of finding out by rendering. It writes songs with a track per bank patch;
// each track plays its family's audition phrase (the one the instrument page plays,
// src/ui/audition.ts) twice in its own slot and rests otherwise. The balance check renders them
// through the real engine, and its playing loudness (gated, so the rests don't count) is the
// number in the table. The balance check taps each track before the style's effects and master
// chain, so the number is the same in every style (a full run over all nine styles differed only
// for vox-lead, by up to 4 LU); it is measured once, in Studio unless a style is named.
// Two patches' numbers differ by the dB a track's vol must make up: vol = 10^(dLU / 20), so 6 LU
// quieter wants about twice the vol, and past vol 1 the velocities or `vol.<style>=` take over.
// --write saves the table to docs/patch-levels.md; run it again when a patch's gain or the
// audition phrases change.
//   npm run patch-levels
//   npm run patch-levels -- --write
//   npm run patch-levels -- ambient
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'vite';

const args = process.argv.slice(2);
const write = args.includes('--write');
const style = args.find((a) => !a.startsWith('--')) ?? 'studio';
const root = resolve(import.meta.dirname, '../..');

// The audition data is TypeScript, so a Vite server loads it the way the app does.
const server = await createServer({ root, logLevel: 'error', server: { middlewareMode: true } });
let list;
try {
  const A = await server.ssrLoadModule('/src/ui/audition.ts');
  const R = await server.ssrLoadModule('/tools/browser/toneweft.ts');
  if (!R.STYLES.includes(style)) throw new Error(`unknown style ${style}`);
  list = A.auditions().map((a) => {
    // The audition song's last lines are its one track: `track audition role=... inst=...` and
    // the phrase twice. The phrase is the same in every style.
    const lines = A.auditionSongText(a, 'synthwave').trim().split('\n');
    const at = lines.findIndex((l) => l.startsWith('track '));
    return { ...a, role: /role=(\S+)/.exec(lines[at])[1], bars: lines.slice(at + 1) };
  });
} finally {
  await server.close();
}

const SLOT = 6; // four bars of phrase, two for the release to die away
const CHUNK = 20; // patches per render, so one render stays well inside the balance deadline
const dir = mkdtempSync(join(tmpdir(), 'patch-levels-'));
const levels = new Map(); // id -> LU
try {
  // Every patch, not only the ones the style lists: any song can use `inst=bank:<id>`.
  for (let from = 0; from < list.length; from += CHUNK) {
    const patches = list.slice(from, from + CHUNK);
    const total = patches.length * SLOT;
    const tracks = patches.map((a, k) => {
      const before = Array(k * SLOT).fill('| R |');
      const after = Array(total - k * SLOT - 4).fill('| R |');
      return [`track ${a.id} role=${a.role} inst=bank:${a.id}`, ...before, ...a.bars, ...after, ''].join('\n');
    });
    const text = [
      `title: Patch levels ${style}`, 'composer: Drumline Radio', 'year: 2026', 'source: original',
      'category: originals', 'hidden: true', `style: ${style}`, 'key: C major', 'tempo: 100',
      'time: 4/4', '', ...tracks,
    ].join('\n');
    const file = join(dir, `${style}-${from}.song`);
    writeFileSync(file, text);
    process.stderr.write(`rendering in ${style}, patches ${from + 1}-${from + patches.length} of ${list.length}...\n`);
    // One section covering the whole song: each track's playing loudness over all its notes.
    const r = spawnSync('node', [join(root, 'tools/browser/balance.mjs'), file, style, String(total)],
      { cwd: root, encoding: 'utf8' });
    const out = r.stdout ?? '';
    const row = out.split('\n').find((l) => /^\s*1-\d+\s/.test(l));
    if (!row) {
      console.error(`balance failed for ${style}:\n${out}${r.stderr ?? ''}`);
      process.exitCode = 1;
      continue;
    }
    // The row is `1-N  0:00  -29/-15  -31/-6 ...` in track order; a bass or drums cell adds
    // its low band in brackets, which is skipped.
    const cells = row.replace(/\(-?\d+\)/g, '').trim().split(/\s+/).slice(2);
    patches.forEach((a, i) => {
      const lu = Number(cells[i]?.split('/')[0]);
      if (Number.isFinite(lu)) levels.set(a.id, lu);
    });
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}

// Loudest first within each family, with the styles that list the patch by a local name.
const families = [...new Set(list.map((a) => a.family))];
const lines = [
  '| patch | family | LU at vol 1 | styles that list it |',
  '|---|---|---:|---|',
  ...families.flatMap((f) => list.filter((a) => a.family === f && levels.has(a.id))
    .sort((a, b) => levels.get(b.id) - levels.get(a.id))
    .map((a) => `| ${a.id} | ${a.family} | ${levels.get(a.id)} | ${[...new Set(a.uses.map((u) => u.style))].join(', ') || '—'} |`)),
];
const table = lines.join('\n');
if (write) {
  const doc = [
    '# Patch levels',
    '',
    'Generated by `npm run patch-levels -- --write` (tools/browser/patch-levels.mjs); do not edit by',
    'hand, run it again when a patch\'s gain or the audition phrases change.',
    '',
    'Playing loudness (LU, gated like `npm run balance`) of every bank patch playing its family\'s',
    'audition phrase from the instrument page (velocities 70-100) at `vol=1`, measured in',
    `${style}. The balance check measures each track before the style's effects, so the number`,
    'holds in every style, and any song can use any patch with `inst=bank:<id>`, not only the',
    'ones its style lists. Use it to set a track\'s `vol`',
    'before the first render: two patches that differ by d LU need vol in the ratio 10^(d/20), so',
    'a patch 6 LU quieter than its neighbour wants about twice the vol. When that passes 1, raise',
    'the velocities or use `vol.<style>=` (up to 4). Sustained patches (pads, held bass) read',
    'louder here than a plucked or struck patch at the same peak, as they do in a mix.',
    '',
    table,
    '',
  ].join('\n');
  writeFileSync(join(root, 'docs/patch-levels.md'), doc);
  console.log('wrote docs/patch-levels.md');
} else {
  console.log(table);
}
