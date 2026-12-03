// Compose check: every check for one song in one command, for a quick loop while composing.
// It rebuilds the song from its own script when tools/arranger/<name>.mjs exists, then runs the
// song checker (clashes, off-chord), the song report (stats and flags) and the balance check,
// all narrowed to that song. --quick skips the balance render (the slow step); --watch runs
// again whenever the song or its script changes.
//   npm run compose:check -- night-window
//   npm run compose:check -- night-window --quick --watch
//   npm run compose:check -- tmp/draft.song
import { spawnSync } from 'node:child_process';
import { existsSync, watch } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

const args = process.argv.slice(2);
const quick = args.includes('--quick');
const watching = args.includes('--watch');
const arg = args.find((a) => !a.startsWith('--'));
if (!arg) {
  console.log('usage: npm run compose:check -- <song name or path> [--quick] [--watch]');
  process.exit(1);
}

const name = basename(arg).replace(/\.song$/, '');
const path = /[\\/]/.test(arg) ? resolve(arg.endsWith('.song') ? arg : `${arg}.song`) : resolve('src/songs', `${name}.song`);
const script = resolve('tools/arranger', `${name}.mjs`);
const hasScript = existsSync(script);
const shell = process.platform === 'win32';

function run(label, cmd, cmdArgs, env = {}) {
  console.log(`\n== ${label}`);
  const r = spawnSync(cmd, cmdArgs, { stdio: 'inherit', shell, env: { ...process.env, ...env } });
  return r.status === 0;
}

function check() {
  let ok = true;
  // The script writes into the song's folder, so a draft in tmp/ is rebuilt there, not in src/songs.
  if (hasScript) ok = run(`build ${basename(script)}`, 'node', [script, dirname(path)]) && ok;
  if (!existsSync(path)) {
    console.error(`no song at ${path}`);
    return false;
  }
  ok = run('check:songs', 'npm', ['run', '-s', 'check:songs'], { SONG: path }) && ok;
  ok = run('report:song', 'npm', ['run', '-s', 'report:song'], { SONG: path }) && ok;
  if (!quick) ok = run('balance', 'node', [join('tools', 'browser', 'balance.mjs'), path]) && ok;
  console.log(ok ? '\ncompose:check done' : '\ncompose:check: a step failed (see above)');
  return ok;
}

const ok = check();
if (!watching) process.exit(ok ? 0 : 1);

// With a script, watch only the script: the build rewrites the song, which would start the
// checks again. A hand-written song is watched itself. A burst of writes runs the checks once.
const file = hasScript ? script : path;
let timer = null;
const say = () => console.log(`\nwatching ${basename(file)} (Ctrl+C to stop)`);
say();
watch(file, () => {
  clearTimeout(timer);
  timer = setTimeout(() => { check(); say(); }, 300);
});
