# Tools

Dev scripts for making songs and checking the app. None of this ships in the site.

| Folder | What it does |
|---|---|
| `arranger/` | Builds full `.song` files from a melody plus chords |
| `midi/` | Converts a score's MIDI file into song bars (`midi2song.mjs`) |
| `check/` | Parses every song and reports note clashes; reports plumbing the generators copy |
| `analysis/` | Reports one song's density, register, dynamics and energy; reads a reference MIDI's groove |
| `browser/` | Checks the running app in headless Edge (or Chromium/Chrome on Linux): layout, loudness, per-track levels, patch levels, patch timbre, late notes, offline, screenshots |
| `icons/` | Draws the app icon and renders its PNG sizes |

## Arranger

`arranger/arranger.mjs` turns a short recipe into a whole song. The recipe holds:

- the melody, one string per bar;
- the chords, one string per bar;
- the style, tempo, and time signature;
- how many passes, and whether the last one goes up a key;
- the intro type, the bass line, and the drum groove.

It writes seven tracks (melody, harmony, arp, pad, bass, drums, cymbals) with an intro, 2–4 passes
that get fuller each time, and a held ending.

- **Intros:**
  - `tease`: the arp previews chosen bars of the tune;
  - `pad`: the pad swells alone;
  - `drums`: the drums play alone;
  - `bassriff`: the bass plays, then the drums join;
  - `vamp`: pad, bass, and drums together;
  - `none`.
- **Bass lines:** `octave8`, `root5`, `offbeat8`, `pulse16`, `oompah`, `walk`, `gallop`, `syncop`,
  `waltz`, `lofi`, `held`.
- **Drum grooves:** `gated`, `chip`, `orch`, `four`, `march`, `polka`, `shuffle`, `halftime`,
  `disco`, `break`, `waltz`, `ballad`, `canon`, `lofi`. Each groove has a lighter version for the
  first pass and a busier one after.
- **Chords:** major, `m`, `7`, `m7`, `maj7`, and `dim`, for example `C`, `Am`, `G7`, `Bbmaj7`.

The simple `arrange()` covers most carols and classics. `arranger/songs.mjs` holds the recipes for
the 19 arranged carols and classics, and `arranger/about.mjs` holds the story for each public-domain
song.

Recipe options beyond the melody, chords, style, tempo, time signature, passes, key change, intro,
bass line, and drum groove:

- `vols`: per-track volume overrides, keyed `lead`, `harm`, `arp`, `pad`, `bass`, `drums`, `cym`;
- `padOpen`: voices the pad on the root, fifth and octave instead of a third, so a held colour tone
  in the melody has room;
- `balanceOk`: lines written into the song as `# balance-ok` comments, in the same form as the
  balance check's explanations (see below).

```bash
node tools/arranger/songs.mjs tmp/songs
```

```bash
node tools/arranger/songs.mjs tmp/songs jingle-bells
```

```bash
CHECK_DIR=tmp/songs npm run check:songs
```

The first command builds all 15 songs into `tmp/songs`, the second builds just one, and the third
checks the output. To keep the output, copy it over the file in `src/songs/`. The script's output
matches the files in `src/songs/`, so re-running it is safe.

`tests/drift.test.ts` runs every generator into a temp folder and fails if a generated song differs
from its copy in `src/songs/`. It runs in `npm test` but not in `npm run test:sandbox`, because the
sandbox blocks the child processes it starts. Regenerate after a recipe change instead of editing a
generated song by hand.

`writeSong()` in `arranger.mjs` writes every arranged song; `arrange()` and `arrangeForm()` share
it. A recipe with `hidden: true` gets a `hidden: true` header, which keeps its song out of the
library while it is still parsed and checked.

`arranger/lib.mjs` holds plumbing shared by every generator, and only plumbing: melodies,
chords, voicings, grooves and every other musical choice stay in each song's own script, so a new
song starts from a blank musical slate. Its exports, by group:

- text: `writeBlock` (which takes `perRow`, `first` for a pickup line, and `collapseRests`, so a
  marked section of only rests is written as one `R*n` line), `barLength`, `TICKS`, `DURATIONS`,
  `durationText`, `splitDuration`, `fillUnits`, `noteName` with `SHARPS`/`FLATS`/`MIXED`,
  `noteMidi`, `chordText`, `transpose`, `offsetText`, `noteText`, `clampVelocity`.
- chords: `PITCH_CLASS`, `CHORD_QUALITY`, `parseChord`, `chordSpans`, `eachChord`.
- bars: `R`, `times`, `repeatBar`, `repeatBars`, `cycle`, `entryVelocity`, `valueAt`, `barMarks`.
- layout: `sectionBuilder` (with `label`, `exact`, `barTicks` — the length every stored non-rest
  bar must be, which throws with the bar's number when wrong — and a section's own `barTicks`,
  `map` and `block`, plus the `sections` list) and `formHeader`.
- files: `outDir`, `saveSong`.

Ride of the Valkyries and Midnight Arcade are hand-written. Edit their `.song` files directly.

### Form-based recipes (more shape)

`arrangeForm()` is for songs that need more than "the tune N times". A recipe names its
**sections**, such as verse, chorus, and bridge, each with its own melody and chords. The **form**
then lists the order to play them in, with a level for each:

| Level | What plays |
|---|---|
| 0 | breakdown: pad and melody only |
| 1 | light: pad, bass, and the light groove |
| 2 | full: adds the arp and the busier groove |
| 3 | biggest: adds the harmony part and a crash |

Each form entry can also set:

- `shift`: a key change, in semitones;
- `melody: false`: an instrumental pass;
- `dyn: 'build'` or `'drop'`: velocity rising or falling through the section;
- `last`: a different last melody bar;
- `fill`: whether to play a drum fill on the last bar. Fills happen anyway before a louder section,
  breakdowns included.

Song-wide options:

- `harm`: `counter` (default; a counter-line of long chord tones under the melody), `octave` (the
  melody doubled up an octave), or `off`.
- `arp`: `updown`, `up`, `broken`, or `off`.
- `pad`: `hold`, `stabs`, or `offbeat`.

The full worked example is `arranger/examples/form-demo.mjs`: verse, chorus, a bridge breakdown,
and a last chorus up a step.

```bash
node tools/arranger/examples/form-demo.mjs tmp/demo
```

Last Stop has its own script, `arranger/last-stop.mjs`: one four-bar loop written out by hand
(chopped keys, a straight kick and rim, and an upright bass playing short phrases). Like the other
scripts, it writes to `src/songs` by default and takes an output folder:

```bash
node tools/arranger/last-stop.mjs tmp/orig
```

Ivory and Ash has its own script, `arranger/ivory-and-ash.mjs`: its piano and guitar melodies are
written out by hand (with bends), and the script fills in the arpeggios, strings, bass, and drums
from each section's chords.

```bash
node tools/arranger/ivory-and-ash.mjs tmp/cine
```

The Nocturne (Chopin) is built by `arranger/nocturne.mjs`: the melody is written out bar by bar
in 12/8, and the script adds the harp and cello left hand, pad, flute counter-line, and bells.

```bash
node tools/arranger/nocturne.mjs tmp/noc
```

Für Elise, Greensleeves, Mountain King, and Swan Lake are built the same way from real scores, each
by its own script in `arranger/` (`fur-elise.mjs`, `greensleeves.mjs`, `mountain-king.mjs`,
`swan-lake.mjs`). Swan Lake's melody was read from the oboe part of an IMSLP edition. Für Elise and
Mountain King come from Mutopia Project MIDI files, converted with `midi/midi2song.mjs`; Greensleeves
from the four voices of a Mutopia hymn setting. Each script holds the converted bars, the fixes (grace
notes dropped, octaves moved into range), and the form, with repeats unfolded.

```bash
node tools/midi/midi2song.mjs score.mid --time 3/8 --pickup 480 --grid 40 --json bars.json
```

`midi2song.mjs` splits each MIDI track into voices, snaps notes to the grid (`--grid 40` fits 32nds
and triplets), and prints each voice's range and how many notes moved. For a famous public-domain
piece, start from a score like this rather than from memory.

For piano pieces, a conversion script can import `readMidi`, `quantise`, `splitVoices`, and
`writeBars` from `midi2song.mjs` and route the notes itself (Moonlight's triplets apart from its
melody, the left hand's low notes doubled by a bass). `arranger/piano-piece.mjs` then writes the parts
as a song; `moonlight.mjs` and `clair-de-lune.mjs` hold the converted bars and use it.

The club tracks have their own script too, `arranger/club.mjs`: Underpass (Synthwave, in the manner
of a synth film score: octave-pulse bass, step sequencer, brass chords, a heroic theme) and Ivory and
Ash (128 Mix), which reuses the Ivory and Ash melodies with every note doubled in length so the tune
keeps its pace at 128 BPM. Night Shift has its own, `arranger/night-shift.mjs`, laying its acid line
and hook out over two drops, and so does Save Point (`arranger/save-point.mjs`: its two themes, a
save-room interlude, an adventure section, all again up a step).

Sunliner has its own script (`arranger/sunliner.mjs`: italo-disco with choirs, stabs and a
four-on-the-floor kit), as do Confetti Cannon (`arranger/confetti-cannon.mjs`: peak-time
electro-house) and Velvet Freeway (`arranger/velvet-freeway.mjs`: the 104 BPM sunset-cruise
synthwave song). The Black Coach has one too: `arranger/the-black-coach.mjs` states the 3/4 chords once, derives
every voicing (the pizzicato ostinato, the pad spread, the harp rolls, the horn and brass stabs,
the cello figures) from a small table keyed by chord symbol, and builds the 168 bars out of
sections that name what they are - intro, two statements of the theme, four development sections,
the trio, the build, the tutti reprise and the coda. Each is in `tests/drift.test.ts`.

The Gilded Hour has its own script, `arranger/the-gilded-hour.mjs`: a slow salon waltz
(a valse lente) in A-flat major at 88 BPM in 3/4, for piano, solo cello, string pad, choir and
plucked double bass. Its 136 bars come from one line of chord symbols per section; from each bar's
chord the script derives the double bass's root, the pad's open root-fifth-octave, the piano's
left-hand triads low on beat two and an octave up on beat three, and the voices' chord tones, while
the stepwise themes, the cello's answers and the Viennese lilt are written by hand.

```bash
node tools/arranger/the-gilded-hour.mjs tmp/waltz
```

```bash
node tools/arranger/club.mjs tmp/club
```

Riverfront and Fathom have their own scripts too. `arranger/riverfront.mjs` lays its counter-line,
stabs, pad and rolling sub out over 136 bars. `arranger/fathom.mjs` builds Fathom, a dub techno track
that is one G minor chord voiced eight ways: every bar is laid on a sixteenth grid, so a pattern is a
list of slots, and the stab patterns are echo trails whose repeats land later and softer each time.
Sections are 16 bars, and each one adds or drops a layer.

```bash
node tools/arranger/fathom.mjs tmp/dub
```

Exit Sign has its own script, `arranger/exit-sign.mjs`: hand-composed vocal-style melodies over a
single harmonic map, palm-muted eighths, held chorus guitars, kick-locked bass, and separate
backbeat and cymbal tracks. Its twelve-bar chorus is shared by every reprise, with clean-guitar
answers added in the final double chorus. The bridge drops bass and drums for two bars before
returning in half time.

```bash
node tools/arranger/exit-sign.mjs tmp/rock
```

The Silent Keep has its own script, `arranger/the-silent-keep.mjs`: a clean-guitar and cello intro,
a ballad verse, a Phrygian gallop, a 6/8 twin-guitar middle, a 48-bar solo with bends and sextuplet
runs, a twin-guitar reprise, and a clean outro, all following one harmonic map.

```bash
node tools/arranger/the-silent-keep.mjs tmp/epic
```

First Flight has its own script, `arranger/first-flight.mjs`: a 104-bar bright film cue in D major
at 112 BPM, built from one chord symbol a bar. From each bar's chord the script derives the glass
pad's open root-fifth-octave, the warm bass's root, the analog-synth ostinato's figure (root, fifth,
octave, and the chord's colour tone in eighths or sixteenths) and the pizzicato's off-beat eighths,
while the FM-brass theme, its lift, the pedal on A, the pull-back, the build, the climax and the
outro are written out by hand; the aah choir holds one chord tone a bar under the big statements,
and the kit only hits, fills and rolls at the turns of the story.

```bash
node tools/arranger/first-flight.mjs tmp/cine
```

Long Division has its own script (`arranger/long-division.mjs`): a pulse-ambient piece at 92 BPM
in 5/4 in F# Dorian whose two plucked patterns phase against each other - the concert-harp cell is
seven eighths long against the bar's ten, so its accent walks across the beat and meets it again
every seven bars, while the nylon-guitar figure stays fixed on the grid. From one chord symbol
every four bars it derives each chord's tape-pad voicing, bass root, guitar figure and harp cell,
plus the two lists every phrase note is checked against as it is written: the notes that may start
on a beat (chord tones) and the notes that may sound at all (a whole step clear of the pad and the
bass), so the song comes out with no half-step clashes and no off-chord notes. Its 112 bars are 14
eight-bar sections - one pattern alone, the layers building, the cello theme and the flute's
answers, a bloom into D Lydian, a break without the beat, the theme in full, and a dissolve back to
the one pattern it opened with.

```bash
node tools/arranger/long-division.mjs tmp/ld
```

Margin Notes has its own script (`arranger/margin-notes.mjs`): a 74 BPM lo-fi study beat in
Eb major over 112 bars, with a nylon-guitar lead, a felt grand-piano (rolled bottom to top),
the muted trumpet answering in the B sections, a tape pad on root and fifth, a string bass,
and a rimshot Dusty-kit backbeat, all on one shared 16th swing (about 58%).

```bash
node tools/arranger/margin-notes.mjs tmp/mn
```

Reading Room has its own script too (`arranger/reading-room.mjs`): an 8:00 beatless ambient
piece at 66 BPM in Bb major, 132 bars. One chord span every 2-4 bars feeds the string-section
swells (split into a low and a high track so a chord's entries land a few ticks apart), the
soft sub's root, and the voicings that omit whichever tone would smear a half step into the
next chord; the shimmer-guitar motif (three rising steps D-Eb-F with a different ending each
time, written a sixteenth behind the beat), the aah choir's long notes in the middle third,
the velocities, the microtiming and the vol@ fades are written by hand. The one chromatic
move is the borrowed Ebm's Gb, falling from G in the same voice and resolving into an open Bb.

```bash
node tools/arranger/reading-room.mjs tmp/rr
```

Night Window has its own script (`arranger/night-window.mjs`): a 6:00 chamber-ambient piece at
72 BPM in 3/4 in C# minor, 144 bars. The four-chord loop (C#m9, Amaj9, Eadd9, Bsus2, four bars
each) is voiced afresh for each era, and the pad changes voicing every two bars; the turn is
Dmaj9 for eight bars at 73. The pizzicato's beats 1 and 3 and the piano's twelve sparse phrases
carry small early/late offsets and uneven velocities, each piano phrase has its own rhythm, the
oboe answers the last three piano phrases one bar later, and the string bass (written an octave
above sounding) holds one note per chord from 49 to 120. The script checks every bar against 2880 ticks and writes the `# chords:`
map, so the song parses with 0 clashes and 0 off-chord. The last four bars are the opening C#m9
without its fifth, faded to 0.3, the level bar 1 swells up from, so a repeat has no dip.

```bash
node tools/arranger/night-window.mjs tmp/nw
```

### Always room to change

The arranger is a starting point, not a rule. A good first draft comes from picking the form,
grooves, and textures to suit the song's genre and mood. From there:

- **Change the recipe** when an arranged song needs a different feel.
- **Hand-write or hand-edit** a song when the arranger can't express it.
- **Rewrite with `arrangeForm()`** when a simple arrangement feels flat, or write a song's own
  script when the arranger's shapes get in the way (Last Stop went from `arrangeForm()` to a
  hand-written loop to sound less jazzy).
- **Extend the arranger** with a new groove, bass line, texture, or option when it keeps falling
  short. Add new options as opt-in so existing recipes rebuild unchanged.

Listening wins over the script: if it sounds wrong, change it.

## Song check

```bash
npm run check:songs
```

It parses every song in `src/songs/`, or in `CHECK_DIR` if set, and fails on any parse error. Set
`SONG` to a song's name or path (for example `SONG=wayfarers-rest npm run check:songs`) to check
only that song. A bar-length parse error lists each token in that bar with the ticks it got. It
also lists each song's length and any long note in a pitched part (every track except the pad, bass,
and drums) a semitone away from the pad or bass under them. That count is a report, not a failure:
passing notes and a maj7 against its root are fine, but a new spike is worth a listen. Each clash
line names its track, and the summary breaks the count down by track. Set `CHECK_DETAIL=1` to list
every clash with its time, the track, note, and its length, and the pad or bass note under it. A
deliberate clash or off-chord note can be explained in the song with a `# ok @<bar> <track> <note>:
<reason>` comment line on its own line: every note whose bar, track id and pitch match one counts as
explained (one line covers a held note that clashes with both the pad and the bass), printed as
`(+N explained)` on the song's line instead of as a problem, and listed with its `ok: <reason>` in
detail. With `CHECK_DETAIL=1`, an `# ok` line that matches nothing is listed as
`unused ok @<bar> <track> <note>`. Explained and unused lines never fail the check. Songs
that declare their progression in `# chords:` comment lines (one symbol per bar, cycling;
`# chords @N:` changes from bar N, `-` is no chord) also get an off-chord count: long notes that
start on a beat with a pitch outside the bar's chord. The supported qualities are major, `m`,
`dim`, `aug`, `sus2`, `sus4`/`sus`, `7`, `maj7`, `m7`, `m7b5`, `dim7`, `6`, `m6`, `add9`, `madd9`,
`9`, `m9`, and `maj9`, with an optional `/` bass note. That count is a report too. `SIBLINGS=techno
npm run check:songs` lists each song in a style with its key, tempo, bars, length, kit, bass, its
lead instrument and every part it uses (`lead:` and the deduplicated `parts:` patch names), so a new
song can be kept from taking the same lineup.

## Song report

```bash
SONG=src/songs/third-rail.song npm run report:song
SONG=out/draft.song VERBOSE=1 npm run report:song
```

It prints, per track, the note count, events per bar, the share of bars it plays in, its register,
mean velocity and spread, and how many bars are unique (a low number means a loop). For the lead it
adds the interval mix — repeats, steps, leaps — and how often the line rests. An 8-bar energy map
shows where the song opens up and where it thins out. The flags at the end are heuristics (busy,
flat velocity, never rests, high register), not failures; they point at something to listen for.
Flat velocity means a velocity sd under 2, one level throughout: pads, basses and counters in
mixes accepted by ear sit at sd 2-5, so gentle variation is not flagged. The lead is split into
phrases wherever it rests a whole bar, and the report flags it when 60% or more of its phrases
(at least four) share one rhythm, or half share one contour (the same intervals in order): a
lead that sounds like one phrase on repeat even when every other check passes. A repeated hook
in a pop song is often meant; in a sparse ambient lead it usually is not.

## Reference MIDI

```bash
npm run analyze:midi -- reference.mid --time 4/4 --grid 120
npm run analyze:midi -- reference.mid --json out/stats.json
```

It reports the bar count, each MIDI track's register, velocity spread and how many bars are unique,
then the groove itself: the median position of off-16th notes (50% is straight, about 67% is a 2:1
swing), the share of main/accent/ghost velocities, and for percussion tracks a sixteenth-by-sixteenth
hit grid with a row per drum. Copy those numbers into a `.song` instead of guessing at the feel.

## Generator check

```bash
npm run check:generators
```

`tools/check/generators.mjs` reads every script in `arranger/` and lists, with file and line, any
function that has the name of a `lib.mjs` export, any function that copies a `lib.mjs` function,
and any helper that two or more generators define the same way. It compares parsed code with
comments, formatting and parameter names removed, so a renamed copy is still found; a helper
rewritten another way is not. A one-line setting that only calls a `lib.mjs` function (a song's
`nm` spelling or `vel` cap) is not a copy. Helpers that look alike on purpose because they are
musical choices go in its `ALIKE` list with the reason. Like the clash count, it is a report: it
always exits 0. Fix what it lists by importing from `lib.mjs` or moving the plumbing there, then
check that every song still regenerates byte-identical (`npm test` runs the drift test).

## Compose check

```bash
npm run compose:check -- night-window
npm run compose:check -- night-window --quick --watch
npm run compose:check -- tmp/draft.song
```

`tools/check/compose.mjs` runs every per-song check in one command for a quick loop while
composing. When `arranger/<song>.mjs` exists it first rebuilds the song with it, into the song's
own folder (so `tmp/draft.song` is rebuilt in `tmp/`), then runs the song check, the song report
and the balance check narrowed to that song. `--quick` skips the balance render; `--watch` runs
the checks again each time the script is saved (or, for a hand-written song, the song itself). It
exits nonzero when a step fails.

## Browser checks

These need a server running. Start one first:

```bash
npm run build && npx vite preview --port 4173
```

Or pass the live site's URL instead. The headless browser always runs muted. Each check runs the
browser on a fresh profile in the temp folder and deletes it when the check ends, crashes, or is
stopped. Each check also first deletes any profiles (`radio-edge-*`) that earlier runs left behind.

```bash
node tools/browser/layout.mjs
```

```bash
node tools/browser/offline.mjs
```

```bash
node tools/browser/loudness.mjs http://localhost:4173/drumline-radio/ 3 lofi
```

```bash
node tools/browser/loudness.mjs "" 3 "" "underpass|night shift"
```

```bash
node tools/browser/shot.mjs http://localhost:4173/drumline-radio/ 412 760 tmp/phone.png
```

- **layout:** checks that the page fits phone sizes and desktop without scrolling, and saves
  screenshots to `tmp/layout/`.
- **offline:** checks that the app can be installed, that it is cached, and that it plays with the
  network off.
- **loudness:** measures every song, here remixed into Lo-fi. Healthy songs sit around −10 to −16 dB
  RMS. A full run takes several minutes, so after changing one song pass a title filter (a
  case-insensitive regex; `""` keeps the default URL and each song's own style) and a reference song,
  as in the second command.
- **shot:** takes a screenshot, for example for the README.
- **late:** seeks and changes stations while playing and checks that every note is booked ahead of
  time (`late` 0, `min` above 0). A note booked for the past starts without its attack and clicks:
  `node tools/browser/late.mjs`.
- **stall:** blocks the main thread for 1.5 s while a song plays and counts sounds booked in the past
  afterwards. Only notes up to 0.3 s late may play late; the rest of the gap is skipped, so there is
  no burst: `node tools/browser/stall.mjs`.
- **balance:** the standard balance check. `npm run balance -- wayfarers-rest` (a song name or
  path, then optionally a style, or `all` for every style in one run, and the bars per section,
  default 8) starts its own Vite server on a
  free port, renders the whole song offline in headless Edge or Chromium/Chrome through the real engine with each
  track tapped separately, and prints every track's **playing loudness** per section: BS.1770-4
  gated loudness over the K-weighted signal (the BS.1770 filters behind LUFS, a gentle high-pass
  that discounts deep bass and a +4 dB shelf above about 1.7 kHz, then 400 ms blocks starting every
  100 ms with the −70 LUFS absolute gate and the 10 LU relative gate), so the silence between notes
  cannot bury a sparse part. Each cell is `<playing loudness>/<K-weighted peak>` (and the plain RMS
  level below 150 Hz in brackets for bass and drums); `—` means the track's playing loudness there
  is at or below −70. The lead of a section is the loudest present lead-role track by playing
  loudness, and every pad, chords, arp, counter and lead2 part with notes in the section is
  compared with it both ways: buried more than `UNDER[role]` LU under it while playing (counter
  7, lead2 12, pad 18, chords 19, arp 25: one LU above the largest gap each role shows in an
  accepted mix, since a bright arp cuts through far under the lead while a counter-line in the
  lead's range is masked much sooner), or too loud more than `OVER` LU over it (4). Both were
  tuned with `BALANCE_GAPS=1` over the nine reference songs whose mixes were accepted after
  balancing (starlight-drive, sunliner, velvet-freeway, signal-fire, dusk-over-dunmere,
  the-black-coach, the-gilded-hour, night-shift, save-point). It also flags a bass more than 3 LU
  louder than the lead while both play (playing loudness, so a held bass under a sparse lead is
  not judged against the lead's silences) and a bass low end more than 1 dB louder than the
  kick's, then stops the server and browser.
  A supporting part is checked in every section where it has notes, even when it is too quiet to
  count as playing.
  A deliberate exception belongs in the song: `# balance-ok @<from>-<to> <track>: <reason>` (or
  `@<bar>` for one bar, or no `@` for the whole song) prints that flag under
  `Explained (balance-ok):` with its reason instead of under `Flags:`, does not count against
  `BALANCE_STRICT`, and gets no volume suggestion.
  With `BALANCE_GAPS=1` it prints one `gap <role> <track> bars <a>-<b> under <LU>` line per
  supporting track per section where the supporting rule ran, which is how the numbers above were
  tuned.
  It skips the bass-over-lead check when the lead is effectively silent in a section, so a resting
  intro or bridge does not produce a false "bass over lead" flag.
  Under the flags it suggests a `vol=` for each flagged track that clears its worst flag with 2 dB
  to spare (in a remix it suggests `vol.<style>=`, which changes the track in that style only). When a
  track's flags are confined to fewer than half the sections it plays in, it names those bars and
  says to change its velocities there instead of its volume. About 45 seconds for a 4-minute song; no seeking, so held notes are measured too.
  Set `BALANCE_STRICT=1` to make any flag exit nonzero.
  Each render has a deadline (`BALANCE_TIMEOUT`, in seconds, default 180): if the browser hangs or
  fails, it is stopped and the render starts again in a fresh one, up to `BALANCE_TRIES` times in all
  (default 3), so a hung browser costs minutes instead of stalling the check.
- **tracks:** plays one song live from a point (0–1 of the way through) and prints each track's level,
  to find a part that is buried or too loud: `node tools/browser/tracks.mjs "Underpass" 0.4
  lead,harmony,hook,sequencer,ostinato,brass,bass,drums` (track names in the song file's order).
  Each line also shows the track's level below 150 Hz; the bass's low level should sit under the
  drums' low level (the kick). It also prints each track's peak: for a sparse part (a stab every
  few beats) RMS reads low because most of the 4 s window is silence, so compare peaks there. A note
  that started before the seek point isn't heard, so seek to just before a long held note to
  measure it. Add a style id at the end to remix the song into it first.
- **levels:** renders the same four-note phrase on each bank patch offline and prints its RMS and
  peak, to level-match a new patch to the one it replaces before a style swaps it in. Match RMS
  within about 1 dB; for a plucked or struck patch that rings out, split the difference with the
  peak. It also prints the energy split (low under 300 Hz, high above 3 kHz, and the mid between):
  a patch can match by RMS and still be masked if more of its energy sits under 300 Hz than the one
  it replaces, so compare that too. Like timbre, it needs `npm run dev`:
  `node tools/browser/levels.mjs woodwind:67,oboe:67` (bank ids, each with a MIDI note).
- **patch-levels:** renders every bank patch through the balance check and prints a table of each
  one's playing loudness at `vol=1`, playing its family's audition phrase from the instrument page.
  The balance check measures a track before the style's effects, so one measurement (in Studio, or
  the style named) holds in every style. `--write` saves the table to `docs/patch-levels.md`, which
  composers read to set starting volumes; run it again when a patch's gain or the audition phrases
  change. It renders the 75 patches in four songs through the balance check, a few minutes in all.
- **timbre:** renders one note per patch offline and counts its strong harmonics, to catch a lead
  that will sound like a flute (one to three harmonics is a near-sine). It needs `npm run dev`
  instead of the preview server, because it imports the engine through `tools/browser/toneweft.ts`:
  `node tools/browser/timbre.mjs lofi soft-flute,radio-lead` (style, patches, optional MIDI note).

`browser/cdp.mjs` is the shared helper. It launches headless Edge, or on Linux and macOS the first
Chromium or Chrome it finds (set `EDGE_PATH` to pick another), and talks to it over the DevTools
protocol with the built-in WebSocket of Node 22 or later. Scripts that use
its default page (the preview server on port 4173) can be pointed at another server with
`RADIO_URL`, for example `RADIO_URL=http://localhost:5173/drumline-radio/`.

## Icons

```bash
node tools/icons/make-icons.mjs
```

It writes `public/favicon.svg` and `public/icons/*.png`. To change the icon, change the colours or
shapes in the script and rerun it.
