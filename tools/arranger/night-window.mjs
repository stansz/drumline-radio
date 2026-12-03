// Night Window, an original ambient piece by Ergo 1.0 & SZ for the Ambient style: quiet,
// beatless-feeling chamber music for studying, rain on a window and a room at night, in the
// spirit of Music for Airports and Olafur Arnalds' piano with strings. 72 BPM in 3/4 in C# minor,
// 144 bars, exactly 6:00. The lilt comes from pizzicato chords on beats 1 and 3, not from a kit.
//
// Plan (written before the notes, and kept in the song's first comment):
// Lineup, in track order - pad: bank:dark-pad, low and slow, one chord every two bars with a
//   new voicing on the second pair, swelling in over the first eight bars; chords:
//   bank:pizzicato, a soft 3/4 pulse on beats 1 and 3 (beat 1 only from 121), a few ticks either
//   side of the beat and velocities moving by 8-12; lead: grand-piano, twelve sparse phrases,
//   six to ten bars apart, single notes and two-note intervals with long silences; counter:
//   bank:oboe, only 97-120, answering each piano phrase one bar later and always softer; bass:
//   bank:string-bass, one long note per chord from 49 to 120, written an octave above sounding
//   so it sounds A1-E2 (the patch plays an octave down), never louder than the pizzicato.
// Harmony - C#m9 | Amaj9 | Eadd9 | Bsus2, four bars each. The A# of C# Dorian is used once,
//   as a short passing note over Amaj9 at bar 118. The turn is Dmaj9 (bII, the Neapolitan) for
//   eight bars at 73-80, then the loop returns at 81. Voicings change by era: low and close for
//   1-24, a rootless/open colour for 25-48, wide for 49-72, dark for the turn, thin under the
//   oboe, and back to the opening shape for the unwind. On Amaj9 the pad either holds the
//   major seventh (upper parts stay on B-C#-E) or leaves it out (so the piano can sing A).
// Form - 1-24 pad alone, pizzicato at 17; 25-48 piano; 49-72 bass and open voicings; 73-96 the
//   turn; 97-120 oboe; 121-144 unwind with oboe and piano gone, pizzicato on beat 1 only, then
//   pad alone. The last four bars are the opening C#m9 without its fifth, faded to 0.3 over the
//   pad's vol@; bar 1 starts at 0.3 and swells back over four bars, so on repeat bar 144 leads
//   into bar 1 at the same level instead of dipping to silence.
// Mix - the whole piece is written to be played quietly, so the pad is at vol 1 with high
//   velocities (a dark pad at vol 0.3 disappears in this engine), the pizzicato is soft but
//   present, and levels are checked with npm run balance, not guessed.
//
// Built by its own script from tools/arranger/lib.mjs, as docs/composing.md prescribes. Every
// musical choice is here; the .song file is generated and never edited by hand.
//   node tools/arranger/night-window.mjs [outDir]
import {
  barLength, chordText, clampVelocity, durationText, formHeader, noteName, noteText, offsetText,
  outDir, R, saveSong, SHARPS, splitDuration, times, writeBlock, barMarks,
} from './lib.mjs';

// A 3/4 bar is a dotted half, 2880 ticks (a 4/4 bar is 3840).
const BAR_TICKS = 2880;
const out = outDir();
const nm = (midi) => noteName(midi, SHARPS);
const vel = (v) => clampVelocity(v, 127);
const dur = (ticks) => {
  const text = durationText(ticks);
  return text.slice(1);
};
const note = (midi, ticks, v, off = 0) => noteText(nm(midi), dur(ticks), vel(v), off);
const chord = (midis, ticks, v, off = 0) => noteText(chordText(midis, nm), dur(ticks), vel(v), off);
const rests = (ticks) => splitDuration(ticks).map((d) => `r${d}`).join(' ');

function eventBar(events, bar) {
  let used = 0;
  const tokens = [];
  for (const event of events) {
    if (event.rest) {
      tokens.push(rests(event.rest));
      used += event.rest;
    } else {
      const play = Array.isArray(event.midi) ? chord : note;
      tokens.push(play(event.midi, event.ticks, event.v, event.off));
      used += event.ticks;
    }
  }
  if (used > BAR_TICKS) throw new Error(`bar ${bar} overflows: ${used}`);
  if (used < BAR_TICKS) tokens.push(rests(BAR_TICKS - used));
  return tokens.join(' ');
}

// -------------------------------------------------------------------------------------- harmony
const LOOP = ['C#m9', 'Amaj9', 'Eadd9', 'Bsus2'];
function chordAt(bar) {
  if (bar >= 73 && bar <= 80) return 'Dmaj9';
  if (bar >= 141) return 'C#m9';
  return LOOP[Math.floor(((bar - 1) % 16) / 4)];
}
const BARS = 144;
// The pad is alone for 1-16; from 17 it shares the room with the pizzicato, so the C#m
// voicings leave out E and D# and let the upper parts supply the third and ninth.
const eraAt = (bar) => bar <= 16 ? 'intro' : bar <= 48 ? 'piano' : bar <= 72 ? 'open'
  : bar <= 96 ? 'turn' : bar <= 120 ? 'oboe' : 'unwind';

// The A sections where the piano sings the root: the pad leaves out G#, so A is not a semitone
// above a pad major seventh. Elsewhere the pad keeps G# and the upper parts stay on B-C#-E.
const A_WITHOUT_SEVENTH = new Set([53, 54, 55, 56, 85, 86, 87, 88, 117, 118, 119, 120]);

// One voicing per chord per era, with a second voicing for the second two-bar pair. The notes
// are MIDI; all sit in C#2-C#5. `a` and `b` differ by a voice or an inversion, so the pad moves
// even though the chord lasts four bars.
const PAD = {
  intro: {
    'C#m9': [[49, 52, 59, 63], [49, 52, 56, 59]],
    Amaj9: [[45, 49, 56, 59], [45, 52, 56, 59]],
    Eadd9: [[47, 52, 56, 66], [52, 56, 59, 66]],
    Bsus2: [[47, 54, 59, 61], [47, 54, 61, 66]],
  },
  piano: {
    'C#m9': [[44, 49, 56, 59], [49, 56, 59, 61]],
    Amaj9: [[45, 49, 56, 59], [45, 52, 56, 59]],
    Eadd9: [[52, 56, 59, 66], [47, 52, 56, 66]],
    Bsus2: [[54, 59, 61, 66], [47, 54, 61, 66]],
  },
  open: {
    'C#m9': [[49, 56, 61, 68], [49, 56, 59, 68]],
    Amaj9: [[45, 52, 56, 73], [45, 52, 56, 71]],
    Eadd9: [[52, 59, 66, 68], [52, 59, 66, 71]],
    Bsus2: [[47, 54, 61, 73], [47, 54, 61, 71]],
  },
  turn: {
    // No C# in the pad: the major seventh is the pizzicato's upper pluck and the piano's, an
    // octave and more above the low D, so it colours the chord without a low rub on the bass.
    Dmaj9: [[50, 57, 64, 66], [50, 57, 66, 69]],
    'C#m9': [[49, 56, 59, 61], [49, 56, 61, 68]],
    Amaj9: [[45, 49, 56, 64], [45, 52, 56, 64]],
    Eadd9: [[52, 56, 59, 66], [52, 56, 59, 68]],
    Bsus2: [[47, 54, 61, 66], [47, 54, 59, 61]],
  },
  oboe: {
    'C#m9': [[49, 56, 59, 61], [49, 56, 59, 68]],
    Amaj9: [[45, 49, 56, 61], [45, 52, 56, 61]],
    Eadd9: [[52, 56, 59, 66], [52, 59, 66, 68]],
    Bsus2: [[47, 54, 59, 61], [47, 54, 61, 66]],
  },
  unwind: {
    Eadd9: [[47, 52, 56, 66], [52, 56, 59, 66]],
    Bsus2: [[47, 54, 59, 61], [47, 54, 61, 66]],
    'C#m9': [[49, 56, 59, 61], [49, 56, 59, 68]],
    Amaj9: [[45, 49, 56, 59], [45, 52, 56, 59]],
  },
};
const A_NO7 = [[45, 49, 52, 59], [45, 52, 59, 61]];
function padVoicing(bar) {
  const symbol = chordAt(bar);
  const era = eraAt(bar);
  const pair = Math.floor((bar - 1) / 2) % 2;
  // The last sound is the opening C#m9 colour with the fifth left out: C#, E, B, D#.
  if (bar >= 141) return [49, 52, 59, 63];
  if (symbol === 'Amaj9' && A_WITHOUT_SEVENTH.has(bar)) return A_NO7[pair];
  return PAD[era][symbol][pair];
}
const PAD_BASE = { intro: 118, piano: 120, open: 122, turn: 120, oboe: 118, unwind: 116 };
const PAD_VAR = [0, 2, -2, 4, -4, 2];
const PAD_OFF = [12, 18, 8, 22, 14, 10];
function padBars() {
  const bars = times(BARS, () => R);
  for (let bar = 1; bar <= BARS; bar += 2) {
    const pair = (bar - 1) / 2;
    const pitches = padVoicing(bar);
    const base = PAD_BASE[eraAt(bar)] + (bar >= 141 ? -4 : 0);
    const v = base + PAD_VAR[pair % PAD_VAR.length];
    const off = PAD_OFF[pair % PAD_OFF.length];
    const text = chordText(pitches, nm);
    bars[bar - 1] = `${text}/2.${offsetText(off)}:${vel(v)}~`;
    bars[bar] = `${text}/2.`;
  }
  return bars;
}

// ------------------------------------------------------------------------------------ pizzicato
// Two plucks a bar: a lower three-note chord on beat 1 and a lighter upper answer on beat 3.
// From 121 only beat 1 remains; from 137 the track is silent. A voicings keep the A major
// seventh in the pad, so they use B-C#-E only; A_NO7 sections may add the root A.
const PIZZ = {
  A: {
    'C#m9': { low: [49, 52, 59], high: [56, 64] },
    Amaj9: { low: [49, 52, 59], high: [61, 64] },
    Eadd9: { low: [52, 56, 59], high: [66, 68] },
    Bsus2: { low: [47, 54, 59], high: [61, 66] },
  },
  B: {
    'C#m9': { low: [49, 56, 59], high: [63, 68] },
    Amaj9: { low: [49, 52, 59], high: [61, 64] },
    Eadd9: { low: [52, 59, 66], high: [68, 71] },
    Bsus2: { low: [47, 54, 61], high: [66, 71] },
    Dmaj9: { low: [50, 57, 64], high: [69, 73] },
  },
  C: {
    'C#m9': { low: [49, 59], high: [64, 68] },
    Amaj9: { low: [49, 52], high: [61, 64] },
    Eadd9: { low: [52, 59], high: [66, 68] },
    Bsus2: { low: [47, 54], high: [61, 66] },
  },
};
const PIZZ_VAR = [0, -4, 6, 2, -6, 4, -2, 6];
const PIZZ_OFF_1 = [0, 1, 2, 1, 0, 2, 1, 0];
const PIZZ_OFF_3 = [-4, -2, 1, 2, -1, 0, -3, 1];
function pizzBars() {
  const bars = times(BARS, () => R);
  for (let bar = 17; bar <= 136; bar += 1) {
    const symbol = chordAt(bar);
    const era = eraAt(bar);
    const set = era === 'oboe' ? 'C' : era === 'open' || era === 'turn' ? 'B' : 'A';
    let { low, high } = PIZZ[set][symbol];
    if (symbol === 'Amaj9' && A_WITHOUT_SEVENTH.has(bar)) low = [45, 49, 52];
    const i = bar - 17;
    // The pizzicato patch is quiet in this engine, so the written velocities stay in the
    // 80s-90s and the home-style volume makes up the difference (measured, not guessed).
    const base = (era === 'open' ? 94 : era === 'turn' ? 92 : 90) + PIZZ_VAR[i % 8];
    if (bar >= 121) {
      bars[bar - 1] = chord(low, BAR_TICKS, base, PIZZ_OFF_1[i % 8]);
    } else {
      bars[bar - 1] = [
        chord(low, 1920, base, PIZZ_OFF_1[i % 8]),
        chord(high, 960, base - 6, PIZZ_OFF_3[i % 8]),
      ].join(' ');
    }
  }
  return bars;
}

// ----------------------------------------------------------------------------------------- piano
// One phrase per six to ten bars, each two or three bars long, then silence. Notes are written as
// [midi or [dyad], ticks, velocity, offset] per bar, with a rest as [null, ticks]; the first
// note of a phrase is always late, never early. The first phrase states the motif (a long note,
// a step down, a long note); the others keep its register and its falling close but each has its
// own rhythm, and some end on a two-note interval, so the twelve don't sound like one on repeat.
const PHRASES = {
  // Eadd9: the motif.
  25: [[68, 2880, 122, 2]],
  26: [[66, 1920, 118, -2], [64, 960, 112, -4]],
  27: [[59, 2880, 116, 1]],
  // C#m9 into Amaj9 (the pad keeps G#, so the piano stays on B-C#-E).
  35: [[null, 960], [64, 960, 116, 2], [68, 960, 118, -1]],
  36: [[71, 1920, 122, 1], [68, 960, 112, -2]],
  37: [[[64, 73], 2880, 116, 1]],
  // Bsus2.
  45: [[66, 1440, 120, 2], [71, 480, 112, -2], [73, 960, 118, 1]],
  46: [[[66, 71], 2880, 116, -2]],
  // Amaj9 without the pad's seventh: the piano sings A.
  53: [[73, 1920, 124, 2], [71, 960, 114, -2]],
  54: [[69, 2880, 120, 1]],
  55: [[[64, 69], 1920, 110, -3]],
  // Bsus2: a late pickup.
  61: [[null, 1920], [66, 960, 114, 2]],
  62: [[73, 2880, 124, -2]],
  63: [[71, 960, 116, 1], [66, 1920, 110, -3]],
  // Amaj9 with the pad's seventh: B-C#-E only.
  69: [[76, 1440, 120, 2], [73, 480, 112, -1], [71, 960, 116, 1]],
  70: [[73, 2880, 118, -2]],
  71: [[[64, 71], 1920, 108, -3]],
  // Dmaj9: the piano gives the turn its major seventh, C#, high above the low D.
  77: [[69, 960, 118, 2], [73, 1920, 124, -1]],
  78: [[76, 1920, 120, 1], [73, 960, 112, -2]],
  79: [[[66, 73], 2880, 114, 1]],
  // C#m9 into Amaj9 without the seventh.
  83: [[61, 1920, 114, 2], [63, 960, 108, -2]],
  84: [[64, 2880, 118, 1]],
  85: [[[61, 69], 2880, 112, 2]],
  // Eadd9: the motif turned upward.
  89: [[59, 960, 112, 2], [64, 960, 116, -1], [66, 960, 118, 1]],
  90: [[68, 2880, 124, -2]],
  91: [[66, 1920, 114, 1]],
  // C#m9: the oboe answers from 98.
  97: [[73, 2880, 124, 2]],
  98: [[71, 960, 116, -2], [68, 1920, 118, 1]],
  99: [[64, 2880, 112, -3]],
  // Eadd9 into Bsus2.
  107: [[68, 1440, 120, 2], [66, 480, 112, -1], [64, 960, 114, 1]],
  108: [[[64, 71], 2880, 116, -2]],
  109: [[66, 2880, 112, -3]],
  // Amaj9 without the seventh, with the Dorian A# as a passing note.
  117: [[71, 2880, 122, 2]],
  118: [[69, 480, 116, -2], [70, 240, 112, 1], [71, 240, 114, -4], [73, 1920, 122, 2]],
  119: [[71, 1920, 118, -2], [69, 960, 114, 1]],
};
const toEvents = (events) => events.map(([midi, ticks, v, off]) => (midi === null ? { rest: ticks } : { midi, ticks, v, off }));
function pianoBars() {
  const bars = times(BARS, () => R);
  for (const [bar, events] of Object.entries(PHRASES)) bars[Number(bar) - 1] = eventBar(toEvents(events), Number(bar));
  return bars;
}

// ------------------------------------------------------------------------------------------ oboe
// Each answer starts one bar after its piano phrase, enters on a beat the piano leaves open, sits
// higher, and stays well under the piano. It never takes a pitch the piano is sounding. The three
// answers differ: the first falls to B, the second climbs to F#5 and settles on C#, the last
// comes down to the root A as the piano and oboe leave.
const OBOE = {
  98: [[null, 1920], [76, 960, 86, 2]],
  99: [[75, 1920, 82, -2], [73, 960, 78, 1]],
  100: [[71, 2880, 80, 2]],
  108: [[null, 960], [78, 1920, 86, 2]],
  109: [[73, 1920, 82, -2], [78, 960, 78, 1]],
  110: [[73, 2880, 80, 2]],
  118: [[76, 2880, 86, 2]],
  119: [[null, 960], [73, 960, 82, -2], [76, 960, 80, 1]],
  120: [[69, 2880, 80, 2]],
};
function oboeBars() {
  const bars = times(BARS, () => R);
  for (const [bar, events] of Object.entries(OBOE)) bars[Number(bar) - 1] = eventBar(toEvents(events), Number(bar));
  return bars;
}

// ------------------------------------------------------------------------------------------ bass
// Written an octave above sounding pitch (string-bass has octave: -1): C#3 sounds C#2, A2
// sounds A1, E3 sounds E2, B2 sounds B1, D3 sounds D2. One tied note per chord, 49-120.
const BASS_ROOT = { 'C#m9': 49, Amaj9: 45, Eadd9: 52, Bsus2: 47, Dmaj9: 50 };
const BASS_VAR = [0, -4, 4, -2, 6, -6, 2, -2];
const BASS_OFF = [4, 8, 2, 6, 3, 5];
function bassBars() {
  const bars = times(BARS, () => R);
  let bar = 49;
  let span = 0;
  while (bar <= 120) {
    const symbol = chordAt(bar);
    let end = bar;
    while (end + 1 <= 120 && chordAt(end + 1) === symbol) end += 1;
    const midi = BASS_ROOT[symbol];
    const v = 88 + BASS_VAR[span % BASS_VAR.length];
    const off = BASS_OFF[span % BASS_OFF.length];
    for (let b = bar; b <= end; b += 1) {
      // Every bar but the last ties into the next, so the chord is one long note.
      const tie = b < end ? '~' : '';
      bars[b - 1] = b === bar ? `${note(midi, BAR_TICKS, v, off)}${tie}` : `${nm(midi)}/2.${tie}`;
    }
    bar = end + 1;
    span += 1;
  }
  return bars;
}

// ----------------------------------------------------------------------------------------- form
const FORM = [
  [1, 8, 'Pad alone: the window at night'],
  [9, 16, 'Pad alone: the four-chord room'],
  [17, 24, 'Pizzicato enters: a soft 3/4 pulse'],
  [25, 32, 'Piano enters: the first sparse phrase'],
  [33, 40, 'Piano: a high answer over A'],
  [41, 48, 'Piano: the line opens'],
  [49, 56, 'Bass enters: the voicings open'],
  [57, 64, 'Open voicings over the bass'],
  [65, 72, 'The last cycle before the turn'],
  [73, 80, 'The turn: Dmaj9, eight bars of borrowed light'],
  [81, 88, 'Home again: the same loop, darker voicings'],
  [89, 96, 'The oboe at the door'],
  [97, 104, 'Oboe answers the piano, one bar later'],
  [105, 112, 'Oboe answers: the highest phrases'],
  [113, 120, 'The last answer, with the Dorian A#'],
  [121, 128, 'Unwind: oboe and piano gone, pizzicato on beat one'],
  [129, 136, 'Unwind: the pulse thins'],
  [137, 144, 'Pad alone: the opening C#m9 without its fifth'],
].map(([from, to, name]) => ({
  name,
  bars: times(to - from + 1, (i) => chordAt(from + i)).join(' '),
}));
const HEAD = formHeader(FORM);
if (HEAD.chords.length !== BARS) throw new Error(`form has ${HEAD.chords.length} bars`);

const tracks = [
  { id: 'pad', head: 'role=pad inst=bank:dark-pad vol=1 pan=0 vol@1-4=0.3..1 vol@141-144=1..0.3', bars: padBars() },
  { id: 'chords', head: 'role=chords inst=bank:pizzicato vol=1 vol.ambient=2.6 pan=0.18 vol@17-20=0..1 vol@133-136=1..0', bars: pizzBars() },
  { id: 'piano', head: 'role=lead inst=grand-piano vol=0.85 pan=-0.16', bars: pianoBars() },
  { id: 'oboe', head: 'role=counter inst=bank:oboe vol=0.65 pan=0.22', bars: oboeBars() },
  { id: 'bass', head: 'role=bass inst=bank:string-bass vol=0.85 pan=0', bars: bassBars() },
];
// Every bar of every track is exactly one 3/4 bar, so a sticky-duration slip fails here with
// its bar number instead of in the parser.
for (const track of tracks) {
  if (track.bars.length !== BARS) throw new Error(`${track.id} has ${track.bars.length} bars`);
  track.bars.forEach((bar, i) => {
    const got = barLength(bar, BAR_TICKS);
    if (got !== BAR_TICKS) throw new Error(`${track.id} bar ${i + 1} is ${got} ticks: ${bar}`);
  });
}

const comment = [
  '# Night Window, by Ergo 1.0 & SZ. An original chamber-ambient piece for the Ambient style:',
  '# quiet, beatless-feeling study music, rain on a window and a room at night, in the spirit of',
  "# Eno's Music for Airports and Olafur Arnalds' piano with strings. 72 BPM in 3/4 in C# minor,",
  '# 144 bars, exactly 6:00. There is no drum kit: the slow lilt is pizzicato on beats 1 and 3.',
  '#',
  '# Plan (recorded before the notes):',
  '# Lineup, in track order - pad: bank:dark-pad, low and slow, one chord every two bars with a',
  '#   new voicing on the second pair, swelling in over the first eight bars; chords:',
  '#   bank:pizzicato, a soft 3/4 pulse on beats 1 and 3 (beat 1 only from 121), a few ticks',
  '#   either side of the beat and velocities moving by 8-12; lead: grand-piano, twelve sparse',
  '#   phrases, six to ten bars apart, single notes and two-note intervals with long silences;',
  '#   counter: bank:oboe, only 97-120, answering each piano phrase one bar later and always',
  '#   softer; bass: bank:string-bass, one long note per chord from 49 to 120, written an octave',
  '#   above sounding so it sounds A1-E2 (the patch plays an octave down), never louder than',
  '#   the pizzicato.',
  '# Harmony - C#m9 | Amaj9 | Eadd9 | Bsus2, four bars each. The A# of C# Dorian is used once,',
  '#   as a short passing note over Amaj9 at bar 118. The turn is Dmaj9 (bII, the Neapolitan)',
  '#   for eight bars at 73-80, then the loop returns at 81. Voicings change by era: low and',
  '#   close for 1-24, rootless/open colour for 25-48, wide for 49-72, dark for the turn, thin',
  '#   under the oboe, and back to the opening shape for the unwind. On Amaj9 the pad either',
  '#   holds the major seventh (upper parts stay on B-C#-E) or leaves it out (so the piano can',
  '#   sing A).',
  '# Form - 1-24 pad alone, pizzicato at 17; 25-48 piano; 49-72 bass and open voicings; 73-96',
  '#   the turn; 97-120 oboe; 121-144 unwind with oboe and piano gone, pizzicato on beat 1',
  '#   only, then pad alone. The last four bars are the opening C#m9 without its fifth, faded',
  '#   to 0.3 over the pad vol@; bar 1 starts at 0.3 and swells back over four bars, so on repeat',
  '#   bar 144 leads into bar 1 at the same level instead of dipping to silence.',
  '# Mix - the whole piece is written to be played quietly, so the pad is at vol 1 with high',
  '#   velocities (a dark pad at vol 0.3 disappears in this engine), the pizzicato is soft but',
  '#   present, and levels are set with npm run balance, not guessed.',
  '# Built by tools/arranger/night-window.mjs from tools/arranger/lib.mjs.',
];
const meta = [
  'title: Night Window',
  'composer: Ergo 1.0 & SZ',
  'year: 2026',
  'source: original',
  'category: originals',
  'style: ambient',
  'key: C# minor',
  'tempo: 72',
  'time: 3/4',
  'about: Rain on a night window: a dark pad, a soft pizzicato waltz pulse, sparse piano and a late oboe answer, turning once through D major before the room goes quiet. Loops cleanly; turn on repeat for endless studying.',
];
const marks = barMarks(FORM.map((section, i) => [HEAD.starts[i], HEAD.formLines[i].slice(2)]));
const text = [
  ...comment,
  ...HEAD.chordLines,
  ...HEAD.formLines,
  ...meta,
  '',
  ...tracks.flatMap((t) => [`track ${t.id} ${t.head}`, writeBlock(t.bars, marks, { collapseRests: true }), '']),
].join('\n');
console.log(saveSong(out, 'night-window.song', text));