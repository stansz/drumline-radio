# Model notes

A record of the originals written by other AI models from the prompt in
[song-prompt.md](song-prompt.md): what each model cost, how well it followed the brief, what had
to be fixed afterwards, and which tool or doc improvements came out of it. The styles differ, so
this isn't a fair contest; it tracks how good each song sounded and how well each model followed
instructions.

Add an entry when a new model-written song lands. Leave a field as "—" when it isn't known rather
than guessing.

## Summary

| Song | Style | Model | Price in / out (per 1M) | Song cost | Fixes after |
| --- | --- | --- | --- | --- | --- |
| Margin Notes | Lo-fi | Muse Ember | — | — | Guitar raised an octave (it sounded inside the piano) and its phrase varied in the later A sections |
| First Flight | Cinematic | MiMo V2.6 Flash | $0.14 / $0.28 | $0.22 | Mix: pizzicato buried (the old balance check had no rule for it) |
| The Gilded Hour | Orchestral | DeepSeek | — | — | Re-orchestrated and themes made stepwise after listening (it sounded like the other Orchestral originals) |
| Afterglow Avenue | Synthwave | DeepSeek V4.1 Flash | — | — | Arp and home-style kit reworked after listening (FM pluck, 909 kit) |
| Starlight Drive | Synthwave | Ling 3.1 Flash | $0.045 / $0.135 | about $2 | None (it fixed its own mix with `npm run balance`) |
| Sunliner | Synthwave | Arena Agent | — | free | None (it fixed its own mix with `npm run balance`) |
| The Black Coach | Orchestral | Arena Agent | — | free | Plumbing cleanup (a copied helper; its note-text builders moved into `lib.mjs`) |
| Velvet Freeway | Synthwave | Arena Agent | — | free | None (it fixed its own mix with `npm run balance`) |
| Signal Fire | Techno | MiniMax M3.1 Flash | — | about $0.40 | None (it fixed its own mix with `npm run balance`) |
| Dusk Over Dunmere | Chiptune | MiMo v2.6 Pro | $0.3263 / $0.6525 | about $0.20 | None (it caught its own loud bass with `npm run balance`) |
| Wayfarer's Rest | Chiptune | Gemini 3.8 Flash | $0.75 / $3.75 | $1.25 | Mix: arp buried, bass too loud |
| Fathom | Techno | Qwen3.8 Flash | — | — | Mix: stabs buried |
| The Silent Keep | Cinematic | DeepSeek V4 Flash | — | — | Mix: strings buried |
| Riverfront | Techno | MiMo v2.6 Pro | $0.3263 / $0.6525 | $0.35 | Mix, deeper bass, new intro |
| Exit Sign | Alt rock | GPT-6.1 | — | about $3 | Clean guitar too loud |
| Porch Light | Alt rock | Grok | — | about $5 | Reworked by Claude (guitars, tempo, feel) |
| The Cartographer | Orchestral | Kimi | — | about $3 | — |
| Lantern Ward | Orchestral | Tencent HY 4 (with Claude) | — | — | — |
| Shortwave | Lo-fi | GLM (with Claude) | — | — | — |
| Third Rail | Lo-fi | DeepSeek | — | — | — |
| Night Window | Ambient | Ergo 1.0 | — | — | Piano phrases given their own rhythms (11 of 12 shared one), oboe answers varied, C# added to the Dmaj9 turn, loop fade no longer dips to silence |
| Reading Room | Ambient | Qwen 4-Max | $1.425 / $4.275 | $0.92 | Velocities lifted about 7 dB: the whole piece played 6-10 dB under the other Ambient songs |

Claude's own originals (Night Shift, Save Point, Underpass, Ivory and Ash, Last
Stop) aren't listed, and neither is Midnight Arcade (Claude's first, reworked by MiMo v2.6 Pro).

## Entries

### Night Window — Ergo 1.0 (2026-12-03)

- **Brief:** quiet, beatless-feeling chamber ambient for studying, rain on a window and a room
  at night, in the spirit of Music for Airports and Olafur Arnalds' piano with strings: 72 BPM
  in 3/4 in C# minor, 144 bars, exactly 6:00, no drum kit. The lineup was fixed: dark pad,
  pizzicato on beats 1 and 3, sparse grand piano, an oboe answering only in the last third, and
  a bowed-feeling string bass; no music box, glass pad, Rhodes, choir or shimmer guitar. Harmony
  C#m9 | Amaj9 | Eadd9 | Bsus2, four bars each, with one eight-bar borrowed Dmaj9 turn at 73,
  changing voicings rather than running the loop on autopilot. Exact 8/16-bar form, a seamless
  loop, microtiming of +2 to -4 ticks on pizzicato and piano, and every part measured above
  about -30 dB.
- **How it was built:** its own script, `tools/arranger/night-window.mjs`, started from
  `tools/arranger/lib.mjs` and added to `tests/drift.test.ts`, as the default in
  docs/composing.md prescribes. The plan (lineup, harmony, voicings, form, mix) is in the
  script and the song's first comment.
- **Followed well:** 144 bars at 72 BPM in 3/4 is exactly 6:00; 0 clashes and 0 off-chord;
  twelve piano phrases with at least six bars between starts; the oboe enters at 98 and answers
  each of the last three piano phrases one bar later, 3-5 LU under the piano while it plays
  (and never on a piano pitch); the bass is one tied note per chord and stays under the
  pizzicato; the last four bars are the opening C#m9 without its fifth, faded into bar 1's
  fade-in. The siblings report shows the new 3/4 chamber lineup.
- **Missed at first:** the first draft put the opening piano phrase's C#-minor notes over
  Eadd9, and its C#m9 voicings put D# in the pad under E in the pizzicato; the Amaj9 major
  seventh also rubbed against A in the upper parts. The phrase was rewritten for Eadd9, and
  the pad now leaves E/D# (or A/G#) out of the voicing that the upper parts need. Two phrase
  pairs were only four bars apart, so they were re-spaced to at least six. The first mix was
  far too quiet (pad -32 LU, pizzicato -46 LU, piano -35 LU): the pad went to vol 1 with
  near-top velocities, the piano was lifted 40 velocity points, and the quiet pizzicato patch
  needed `vol.ambient=2.6` to sit at about -30 LU without making its written velocities loud.
- **Fixed after (Claude review, 2026-12-03):** every check passed, but the material repeated.
  11 of the 12 piano phrases shared one rhythm (long note, half and quarter stepping down, long
  note), the phrase at 89 was the phrase at 25 note for note, and 107 nearly so; the plan's
  two-note intervals never appeared. The phrases were rewritten keeping their bars, register and
  falling close, each with its own rhythm, five ending on a dyad, and 89 turning the motif
  upward. The three oboe answers were one figure three times; they now differ (falling to B,
  climbing to F#5, settling on the root A) and enter on beats the piano leaves open. The
  "Dmaj9" turn had no C# in any part, so it sounded as Dadd9: the pizzicato's upper pluck is
  now A-C# and the piano carries C# high above the low D. The pad faded to silence over bars
  141-144 and back over 1-8, a dip on repeat, not a seamless loop; it now fades only to 0.3
  and swells back over four bars. The bass range in the plan was corrected (it sounds A1-E2,
  not C#1-C#3), and the piano and oboe velocities are written as played instead of lifted by
  +40 and +32 in code. Still for a listen: the pizzicato's `vol.ambient=2.6` leaves its plucks
  peaking near -1 dB on the track (the master limiter catches them), and the microtiming the
  brief asked for (+2 to -4 ticks, about 3 ms) is too small to hear.
- **Balance note:** the continuous bass read 3-4 dB over the sparse piano because the balance
  check compared the bass by its whole-section average, silence included, while every other part
  was compared by playing loudness. The check now compares the bass by playing loudness too, so
  the song's `# balance-ok` line for the bass was removed.
- **Workflow feedback from the run** (Ergo's own report): gain staging was found by rendering
  (now docs/patch-levels.md), the bass rule above, the slow generate-check loop (now
  `npm run compose:check -- <song> [--quick] [--watch]`), and the report's flat-velocity flag
  (sd under 6) firing on every track of a brief that asked for gentle 8-12 point variation (now
  sd under 2). Its last point stands: the checks cannot hear whether the lilt calms or bores,
  so the report now also flags a lead whose phrases mostly share one rhythm or contour.
- **Credit:** `PI_MODEL` in the run environment read `amazon/ergo-1.0`; it is written as
  Ergo 1.0 (family Ergo, version 1.0), so the app shows `Ergo & SZ`.

### Reading Room — Qwen 4-Max (2026-11-26)

- **Brief:** calm beatless ambient to study to, in the spirit of Music for Airports and
  Hammock: 66 BPM in 4/4 in Bb major, about 8:00 (132 bars), one long arc with no climax and
  no drums. Lineup chosen to differ from Pagoda Rain, Temple Bells, Long Division and Sea
  Glass: shimmer-guitar lead (single notes left to ring), string-section swells for chords,
  a wordless aah choir on long notes in the middle third only, the style's soft sub entering
  late and leaving early. Parts fade in and out with vol@ ramps over 4-8 bars; a motif of
  three or four notes with a different ending each time and whole bars of silence between
  phrases; one gentle turn (Bb-Gm-Eb-Ebm-Bb) as the only shadow; loops cleanly; the loudest
  stretch within about 3 LU of the quietest.
- **How it was built:** its own script, `tools/arranger/reading-room.mjs`, started from
  `tools/arranger/lib.mjs` and added to `tests/drift.test.ts`, as the default in
  docs/composing.md prescribes. The plan (lineup, motif, arc) went into the report and the
  song's first comment before the notes.
- **Followed well:** 0 clashes and 0 off-chord with no `# ok` lines; 83% steps on the melody;
  the siblings row shows a lineup no other Ambient song uses (Shimmer guitar lead, String
  section, Choir aah, no kit); the balance check printed no flags after one volume change
  (the sub down from 0.35 to 0.1, it had measured louder than the strings) and one
  `# balance-ok` for the choir's deliberate fade-in; the mix's gated loudness across the
  body (bars 9-120) spans 3.0 LU, measured with an offline render through the real engine;
  the fade-out mirrors the fade-in on the opening Bbadd9, so bar 132 leads into bar 1.
- **Missed at first:** the off-chord report counted 42 guitar colour tones because
  `note.tick` is the written tick (a `+N` offset does not move it), so on-beat 9ths and 11ths
  counted even though they sounded late; fixed by writing every guitar entry a sixteenth
  into its bar (plus its 8-20 tick lag), which is also the human feel the brief asked for.
  The first arc measured 3.6 LU; keeping the full voicings to bar 120 and thinning only for
  the final fade brought it to 3.0. The chord map was reworked on paper before generating:
  Gm keeps no fifth before Eb, Dm no ninth before Gm, and the Bb after the shadow no fifth,
  so no held note smears a half step into the next chord except the shadow's own G-Gb, which
  moves in one voice.
- **Fixed after review (by Claude):** the balance between parts was right, but the whole
  piece played 6-10 dB quieter than Pagoda Rain and Temple Bells (`tools/browser/loudness.mjs`),
  with the track volumes already near 1. Every velocity but the sub's is now lifted x1.7
  (about +7 dB), which brings it level with them. Still 0 clashes, 0 off-chord, no balance
  flags. Its fix for the off-chord count (every guitar note written a sixteenth late) works
  around the check rather than explaining the colour tones with `# ok` lines; it is left as
  it is because the late entries also suit the piece.
- **Credit:** `PI_MODEL` in the run environment read `qwen/qwen4-max`; it is written as
  Qwen 4-Max (family Qwen, version 4-Max) so the app shows `Qwen & SZ`.

### Margin Notes — Muse Ember (2026-11-26)

- **Brief:** a calm lo-fi study beat in the spirit of Nujabes/Kupla but simpler and grittier,
  not jazzy: 74 BPM in Eb major, about 6:00 (112 bars), major with only a borrowed iv (Abm)
  as minor colour, more space and fewer notes than the other Lo-fi songs. Lineup chosen to
  differ from Last Stop, Shortwave and Third Rail: nylon guitar lead, felt grand-piano
  chords (not the FM Rhodes), the muted trumpet only as an answering counter in the B
  sections, string bass, tape pad only in B, rimshot in place of the snare in A. Barely
  builds; loops cleanly; microtiming and a soft 16th swing shared by every part.
- **How it was built:** its own script, `tools/arranger/margin-notes.mjs`, started from
  `tools/arranger/lib.mjs` and added to `tests/drift.test.ts`, as the default in
  docs/composing.md prescribes.
- **Followed well:** the plan (lineup, motif, form) was written in the report and the song's
  first comment before the notes; 0 clashes and 0 off-chord; 61% steps on the melody;
  siblings row shows a lineup no other Lo-fi song uses (Nylon guitar lead, String bass,
  Muted trumpet counter); the balance check printed no flags after one round of volume
  changes (piano and bass down); kit and bass rest in bars 1-12, 37-52 and 101-112.
- **Missed at first:** the bass fifth sat above the bass role's top note, the Eb chord
  symbol did not say maj7 (so its D counted as off-chord), and a passing Ab clashed with
  the bass and pad fifths. Fixed in the script, not in the generated song.
- **Fixed after review (by Claude):** `nylon-guitar` sounds an octave below the written
  note, so the lead was heard at G3-Eb4, inside the piano's chords and under the trumpet; it
  is now written an octave up (heard G4-G5), with its velocities up, the trumpet at vol=0.7
  and the piano at vol=0.6. The same 8-bar phrase also played in all nine A sections; A3's
  second half and A4's first half now sequence it up at the turn (the form already said so),
  A4's second half stretches it to halves, and the outro thins it to fragments. Still
  0 clashes, 0 off-chord and no balance flags. The report's "high register" flag reads the
  written pitch, an octave above what you hear.
- **Credit:** `PI_MODEL` in the run environment read `meta/muse-ember`; the exact display
  name was not certain, so it is written as Muse Ember and flagged here rather than guessed
  at further.

### First Flight — MiMo V2.6 Flash (2026-11-14)

- **Brief:** a bright, soaring film cue about a first flight (John Powell or Joe Hisaishi, not a
  dark trailer or a ballad), 3:30-4:00 at 112 BPM in D major: an FM-brass theme with an aah choir
  doubling its long notes, an analog-synth ostinato on the grid, pizzicato and FM bells for
  sparkle, a pad and bass that rest, and the kit only for swells, hits and rolls; no vox lead (the
  Cinematic style plays it as the overdriven guitar), no lead guitar, and the piano, cello and
  strings out. Form: a sparse opening, the ostinato and a quiet theme, a lift, a pull-back that is
  the quietest moment since the opening, a long build, the climax, and an outro on an open chord.
  With the Cinematic style notes from [song-prompt.md](song-prompt.md).
- **How it ran:** Claude Code wrote the plan and pi ran it on OpenRouter inside a microVM (pi-vm),
  thinking set to low: 55 model calls in about 36 minutes, 8.7M of 9.7M input tokens served from
  the prompt cache. Three calls missed the cache because OpenRouter moved the model between upstream
  providers mid-run; they were 70% of the fresh input and about half the cost. pi-vm has pinned one
  provider per run since.
- **What it wrote:** 3:43 over 104 bars, a change every 8: bells and pizzicato hinting the motif
  (A4-D5-E5, up a fourth and a step), the ostinato and the brass breathing it, the theme quietly,
  the theme again with the bells in its rests, a lift as the pad and bass join, an A pedal under
  `D/A`, `Bm7/A` and `Gadd9` with the choir, a pull-back to bells, pizzicato and two brass bars over
  a borrowed C major, a build on the ostinato and a rising `Em-F#m7-G6-A` sequence, a roll with the
  ostinato in sixteenths, the theme in full on brass and choir, the theme answered higher to C#6,
  and an `Asus4-D` close onto an open D. It is a generator, `tools/arranger/first-flight.mjs`, added
  to `tests/drift.test.ts`.
- **Followed well:** the plan came first, in its report and the song's first comment, as the style
  notes ask; 0 clashes and 0 off-chord notes with no `# ok` lines; 65% steps on the melody; a lineup
  no other Cinematic song uses (`lead: FM brass`, no guitar, piano, cello or strings); the pad and
  bass rest through the opening and the pull-back; the ostinato stays on the grid while the brass,
  choir and kit lean late. It found its own copied helper with `npm run check:generators` and
  rewrote it instead of touching `lib.mjs`. The first balance run printed 11 flags (the ostinato
  buried under the brass, the bass over the kick); one round of fixes printed `No flags.`
- **Missed:** almost every melody bar uses the same dotted-quarter, eighth, half rhythm, so the
  theme develops in pitch but barely in rhythm, though the style notes asked for it to be stretched.
- **Fixed after (2026-11-14):** the pizzicato was buried, 15-19 LU under the brass while playing,
  which the user heard and the balance check of the time missed: it had no rule for `counter`
  parts and judged plucked parts by a whole-section average. Raised about 9 dB (`vol=1` and a
  constant velocity lift, no notes changed) to sit level with the ostinato, 8-11 LU under the
  brass, and kept there with a `# balance-ok` line: closer would crowd the theme.
- **Verdict (2026-11-14):** "overall not bad" once the pizzicato could be heard.
- **Tool changes from it:** `npm run balance` now measures each part's playing loudness (BS.1770
  gated loudness, so the silence between notes doesn't pull a sparse part down) and compares every
  supporting part with the lead both ways, with per-role limits learned from accepted mixes, and a
  song can explain a deliberate exception with `# balance-ok`. Built by MiMo V2.6 Flash through pi
  for about $0.14 over three runs; the first two stopped on mistakes in the plan (a module name that
  already existed, a test tolerance tighter than BS.1770 allows) instead of working around them.
- **Credit:** the brief named the credit, "MiMo V2.6 Flash & SZ", so the model did not have to name
  itself.

### The Gilded Hour — DeepSeek (2026-11-13)

- **Brief:** a slow, bittersweet orchestral concert waltz (a valse lente), 4-5 minutes, 88 BPM in
  3/4, A-flat major with a middle section in F minor: low strings on beat one and harp or pizzicato
  on beats two and three with a Viennese lilt, a string theme answered by the horns, a flute second
  theme, a string pad, an optional soft choir lift and the glockenspiel only as colour, no oboe or
  tubular bells, human microtiming and uneven velocities, and clearly different from The
  Cartographer, Lantern Ward and The Black Coach.
- **What it wrote:** 4:41 over 136 bars: an eight-bar intro that sets the pulse, theme A on the
  strings, theme A again with the horns answering in its rests, a lighter theme B for the flute over
  pizzicato, a 16-bar middle in F minor, a 16-bar build that turns the middle back to the major,
  theme A in full with the choir under its extension, and a 20-bar coda that ritards from 88 to
  64 BPM onto a soft A-flat. It is a generator, `tools/arranger/the-gilded-hour.mjs`, added to
  `tests/drift.test.ts`.
- **Followed well:** 0 clashes and 0 off-chord notes, both on the first full run and after the mix
  changes; a key, tempo, metre and string-led texture unlike the three orchestral siblings; a
  two-bar breath at the end of theme A and another before the middle, plus the coda ramp; the horns
  enter through the theme's rests instead of doubling it, and the choir and glockenspiel stay
  colour. The first `npm run balance` found only level problems (the glockenspiel and choir under
  the lead, the pizzicato under it in one section); raising those parts cleared them and the second
  run printed `No flags.`
- **Reworked (2026-11-14):** re-orchestrated for piano, cello and strings and its themes made
  stepwise, because it sounded like the other Orchestral originals. The strings, horns, flute, harp,
  pizzicato, glockenspiel and timpani are gone: a piano sings the theme over its own left-hand chords
  and a plucked double bass keeps the downbeat, a solo cello answers in the theme's rests, takes
  theme B and carries the F minor middle, a string pad and one soft choir lift sit under the last
  statement, and the music box is a touch of colour in the intro and coda. The form, key, tempo,
  harmony and tempo ramps are unchanged. Both themes are now mostly stepwise (the report reads 69%
  steps, up from 24%) and the mix needed no balance flags.
- **Verdict (2026-11-14):** a dependable craftsman. It followed the brief to the letter, fixed its
  own off-chord notes and balance flags, credited itself without guessing a version, wrote clean,
  reproducible code on `lib.mjs` with no copies, and twice pointed out a mistake in the brief (a
  wrong bar-count range, then a contradiction about who plays theme B) instead of guessing. The
  first version was generic, though: leap-heavy chord-tone themes (66% leaps) and the style's stock
  lineup, which the brief had restated; a glockenspiel turned up to full to satisfy the arp rule
  rather than questioned against "only a touch of colour"; and section names kept after they
  stopped being true. The rework, from a more specific brief, is what gave it its own sound. The
  user found the result better and decent rather than memorable. With this model the brief does
  much of the musical work.
- **Credit:** the harness exposes only `deepseek-flash`, and this run had no model list to name its
  version from, so the credit is the family name, DeepSeek, and the exact version is unknown. The
  app shows the family either way.
- **Tool notes:** the balance check's arp rule compares a sparse colour instrument's peak with the
  lead's, so a glockenspiel meant to be "only a touch of colour" has to be raised almost to the
  lead's peak to clear it, which then reads louder than a soft intro's first string call by
  loudness. A glockenspiel note that rings out across a section boundary is also counted in the
  next section's peak, so a note written in the B section can flag the F-minor middle. Both are
  measured, not heard; a "colour" exemption or a peak window that starts with the note would fit
  the brief better.
- **Ideas for the process:** a per-track balance opt-out (or a softer threshold) for instruments the
  brief calls colour; a balance row for the section's loudest track so a quiet intro is not judged
  by a deliberately soft lead; and a check that a waltz's second and third beats actually carry the
  micro-offsets it claims, since that lilt is the whole brief and no checker sees it.

### The Black Coach — Arena Agent (2026-11-12)

- **Brief:** a driving orchestral scherzo, urgent and a little dark, 144 BPM in 3/4 in G minor,
  about 3:30, with pizzicato and timpani driving a relentless ostinato, horns and low strings on the
  theme, the violins taking the second statement, the flute leading a trio in the relative major,
  harp and glockenspiel only as colour, no oboe and no tubular bells, human microtiming, separated
  registers, and a fix for every balance flag.
- **What it wrote:** 3:27 over 168 bars: timpani-and-pizzicato intro, theme A on the horns, theme A
  an octave up on the violins, a 32-bar development that breaks the tune into three-note fragments
  passed from violins to horns to flute to cellos (with whole bars of silence and a hocket where the
  glockenspiel answers in the holes), a 32-bar trio in B-flat for solo flute over a sustained pad, a
  slow cello and rolled harp chords, a 16-bar quiet build on the ostinato, the scherzo in tutti, and
  a coda ramping 148 to 186 BPM into one hit of G minor. It is a generator,
  `tools/arranger/the-black-coach.mjs`, added to `tests/drift.test.ts`.
- **Followed well:** 0 clashes and 0 off-chord notes, both on the first full run and after the
  rewrite; a key, tempo, metre, form and drum voice (timpani only, no kick-based kit feel) unlike
  Cartographer and Lantern Ward; the trio really does silence the ostinato; every `balance` flag was
  fixed rather than argued with.
- **Verdict (2026-11-14):** the more ambitious composer of the two orchestral runs: a development
  that breaks the theme into fragments with whole bars of silence and a hocket, a trio that stops
  the ostinato dead, and an accelerating coda. It also gave the most useful tooling feedback of any
  run so far; three of its eight suggestions were built (`barTicks` in `sectionBuilder`, `# ok`
  lines in `check:songs`, and the 3/4 and 6/8 notes in `composing.md`), and its lead/`lead2` balance
  idea was tried and dropped because it flagged sound mixes. It needed more cleanup on the rules
  afterwards: a copy of `repeatBar`, and note-text builders that became `noteText` in `lib.mjs`. It
  kept the style's stock lineup, so it shares its sound with the other Orchestral originals.
- **Credit:** the harness exposes only its own name, Arena Agent (Arena's Agent Mode). The run does
  not disclose which model was behind it, so no model id is claimed and the price fields stay "—".
- **Tool notes:** the balance check models the mix by role, but a classical scherzo hands its theme
  to `lead2` for sixteen bars while `lead` is deliberately silent, so the bass is measured against a
  nearly empty violin part and gets flagged "bass over lead". The fix that keeps the music intact is
  lowering those bars' velocities (which the tool suggests), but the report would be clearer if a
  flag said which part is actually carrying the melody. Register, not loudness, also decided the
  cello voicing: keeping the trio's cellos in a tenor register above 150 Hz and letting the timpani
  own the low band is what finally cleared the bass-versus-kick check.
- **Ideas for the process:** a `--dry` mode for `balance` that prints the last table without a
  browser; a per-section "who is the lead" override in a song (a `lead@73-88=horns` style hint) so
  role-based level rules can follow the score; a bar-length assertion helper in `lib.mjs` for songs
  in metres other than 4/4 (every bar here is 2880 ticks, and a 960-tick slip is otherwise only
  caught by the parser); and a `check:songs` report of each section's tessitura, which is how a
  register collision between the pad and the violins shows up before it is heard.

### Velvet Freeway — Arena Agent (2026-11-10)

- **Brief:** a melody-first synthwave song, 3:30-4:30, clearly different from Midnight Arcade
  (98 BPM, E minor) and Sunliner (118 BPM, D major): a hummable saw-lead hook with a motif that
  repeats and develops, a verse melody of its own, a lifting chorus, a bridge or solo, a last
  chorus that lifts, an outro on the motif, human microtiming, and only one extra bank instrument.
- **What it wrote:** 4:19 at 104 BPM in G major, up a whole step to A major for the last chorus,
  with a two-note cell (B-D, B-D) rising to the held tonic as the hook, vi-IV-I-V verses, an
  Am-Bm-C-D pre-chorus, a bridge that walks the cell up C-D-Em on the square lead, a solo that turns
  it into eighths and bends into the new key, and the ooh choir under the last chorus. It is a
  generator, `tools/arranger/velvet-freeway.mjs`, added to `tests/drift.test.ts`.
- **Followed well:** 0 clashes and 0 off-chord notes on the first full run, a distinct key and
  tempo from every other synthwave song, uneven velocities and micro-offsets from the start, and
  both `npm run balance` flags it found were fixed rather than explained away.
- **Tool notes:** the balance check flags a bass "over the lead" in sections where the lead is
  deliberately silent (the intro tease, the kick-less bridge), which reads as a false positive until
  you see the lead's level in that row; the per-section table makes it clear, the flag text doesn't.
  Levelling a melodic lead against a peak-based arp rule is also a squeeze when the lead has a wide
  dynamic range: the fix was to lower the lead's `vol=` as well as raise the arp's velocities,
  because the arp's `vol=` was already at 1.
- **Ideas for the process:** a `--dry` mode for `balance` that prints the level table without
  starting a browser; a per-bar version of the clash report's "explain this one" annotation, so a
  deliberate suspension can be marked in the song instead of the commit message; and a check that a
  new song's hook is not a near-twin of a sibling's (same hook rhythm plus same first three
  intervals), which is the mistake the docs warn about and the clash check can't see.

### Afterglow Avenue — DeepSeek V4.1 Flash (2026-11-10)

- **Brief:** a melody-first synthwave song, 3:30-4:30, clearly different from Midnight Arcade
  (98 BPM, E minor) and Sunliner (118 BPM, D major): a hummable saw-lead hook with a clear motif, a
  verse melody of its own, a chorus that lifts, and a last chorus up a key. Use the Synthwave roles,
  keep the registers apart, add microtiming, and fix every balance flag.
- **Followed well:** A minor at 108, between the two existing synthwave tempos; a 120-bar form
  (intro, verse, pre, chorus, verse, pre, chorus, bridge, build, last chorus, outro); the hook's
  rising fourth A-C-F-A and its descending answer; a separate verse melody; a 3+3+2 stab groove and
  a five-note syncopated FM-pluck arp and the 909 kit in the home mix, with remixes keeping their
  own style's kit; the square lead answers in the gaps and echoes the lead a bar late in the
  bridge; the last chorus up a whole step to B minor; 0 clashes and 0 off-chord.
- **Missed at first:** parse errors from a few bars with a quarter rest where an eighth was needed
  and from a ten-token half-time drum pattern; the balance check then flagged the arp 8-9 dB under
  the lead in the second half.
- **Fixed by itself before handing over:** corrected the bar lengths, named the colour tones in the
  chord map (G6, F6, A6, Dm7, Em7, G7, Am9, F#sus4), dropped the pad chord tone that clashed with
  a held lead note (the fifth of F6, the third of Am9), and raised the arp track and its velocities
  until `npm run balance` printed no flags. The square lead was raised so its answers read above the pad. The song is hand-written,
  so there is no generator and no drift entry.
- **Reworked after listening:** the first version shared Midnight Arcade's saw-pluck arp texture,
  so the arp moved to a brighter bank `fm-pluck-bright` and to a syncopated five-note eighth/rest
  figure (root, fifth, octave, third, ninth). The home-style drums moved from the gated kit to the 909 kit, set
  with `inst.synthwave=909-kit` so other styles keep their own kits. It no longer shares a patch or
  a rhythmic shape with another Synthwave arp; `check:songs` still reports 0 clashes and 0
  off-chord, and `balance` no flags.
- **Credit:** the harness reports `deepseek-flash`; its model list names that id "DeepSeek V4.1
  Flash", so that is the credit. The app shows the family, DeepSeek.

### Sunliner — Arena Agent (2026-11-09)

- **Brief:** the same italo-disco synthwave brief as Starlight Drive: 118 BPM, a major key, 3:45-4:15,
  a wordless vox-lead hook (mostly A3-A4, never above C5) as the star, choir-ooh under the verses and
  choir-aah lifting the choruses and the breakdown, an octave-bouncing eighth-note bass,
  four-on-the-floor gated kit with open hats on the off-beats and claps on 2 and 4, poly stabs, a
  pluck arp, and a saw lead answering between phrases. Sunny and danceable, not moody; clearly
  different from Midnight Arcade (98 BPM, E minor) and Underpass (124 BPM, F minor); pop-dance form
  with a kick-less breakdown and a last chorus up a whole step.
- **Followed well:** D major at 118 on the offbeat-stab side of the style rather than Starlight
  Drive's Bb shimmer; one chord map declared in `# chords:` lines, 0 clashes and 0 off-chord; an
  eleven-section 120-bar form (intro, verse, pre, chorus, verse, pre, chorus, breakdown, build, last
  chorus, outro) with something new every 8 or 16 bars; registers kept apart (bass in octaves 1-2,
  choirs and stabs in the middle, the hook A3-B4 with the saw answers D5-G5); the saw only plays the
  bars the hook rests in, never doubling it; microtiming on the hook, the stabs, the hats and the
  bass's off-beats, uneven hat and arp velocities.
- **Missed at first:** a lot. Three rounds of parse errors from short bars (the held two-bar hooks
  and the saw answers), then 12 off-chord notes where the hook's held colour tones sat over plain
  triads, then the mix: the choirs and pad about 11 dB under the hook, the arp 25 dB under it in the
  breakdown, and the bass a shade loud.
- **Fixed by itself before handing over:** declared the sevenths the hook implies (F#m7, G#m7, Bm7)
  in the chord map instead of flattening the melody, re-voiced the intro pickup and the verse answers
  onto them, raised the pad, both choirs and the arp and dropped the bass, and brought the arp back
  through the breakdown's second half; `npm run balance` then reported no flags.
- **Firsts:** the first song to declare seventh chords in its `# chords:` map (the m7 aliases in
  `src/music/chords.ts` were already there), and the first Synthwave original with a 120-bar form
  built from a bespoke generator under `tools/arranger/`, so it is in `tests/drift.test.ts`. Its own
  `tests/sunliner.test.ts` pins the header, the 120-bar form, the hook's A3-B4 ceiling, the whole-step
  final chorus, the saw's rests and the breakdown, and nothing outside the song. The credit is the
  harness's own name, Arena Agent (Arena's Agent Mode); the run does not disclose which model was
  behind it, so no model id is claimed and the price fields stay "—".

### Starlight Drive — Ling 3.1 Flash (2026-11-09)

- **Brief:** an upbeat italo-disco synthwave track in the spirit of Mitch Murder and early Giorgio
  Moroder: 118 BPM, Bb major, 3:45-4:15, a wordless vox-lead hook (mostly A3-A4) as the star,
  choir-ooh under the verses and choir-aah lifting the choruses and a kick-less breakdown,
  octave-bouncing eighth-note bass, four-on-the-floor gated kit with open hats and claps on 2 and 4,
  poly stabs, a pluck arp, and a saw lead answering between phrases. Pop-dance form with a last
  chorus up a whole step.
- **Followed well:** major-key disco groove, clearly different from Midnight Arcade (98 BPM, E minor,
  moody) and Underpass (124 BPM, F minor, heroic); one chord map declared in `# chords:` lines,
  0 off-chord, 0 clashes; registers kept apart (bass in octaves 1-2, choirs and stabs in the middle,
  the hook Bb3-A4 with the saw answers above it); microtiming on the hook (+14 late phrase starts,
  -4/-6 pushes inside the phrases), stabs (+10 to +24), and hats (-6), a push on the bass's off-beats,
  uneven hat/arp/clap velocities; the claps on their own track so they drag behind the beat while the
  kick stays on the grid; both chorus halves and the repeated choruses are exact copies, so the hook
  stays put.
- **Missed at first:** the mix. The first `npm run balance` had the choirs and pad 11 dB under the
  hook and the arp peaking 14 dB under it.
- **Fixed by itself before handing over:** choirs, pad, and arp up, claps down a touch; the balance
  then reported no flags.
- **Firsts:** the first song to use the bank's choir-aah and choir-ooh, and the first Synthwave
  original to reach bank instruments with `inst=bank:` (the vox lead and both choirs): no style maps
  a local name to them, so plain `inst=vox-lead` in Synthwave would fall back to the style's lead
  patch. The credit is the harness's own model report (PI_MODEL=inclusionai/ling-3.1-flash), written
  as Ling 3.1 Flash; Ling went onto MODEL_FAMILIES in `src/ui/view.ts`.
- **Cost:** about $2, the dearest run per token by far: at $0.045 / $0.135 per 1M it read about
  40M tokens over a very long run. By its own account it read whole files instead of searching
  them, wrote a 500-line generator for the score, threw it away and wrote it again, read the
  1,000-line result in eight chunks, and took two rounds each of test and balance fixes. It also
  dropped the Signal Fire heading from this file (restored).

### Signal Fire — MiniMax M3.1 Flash (2026-11-08)

- **Brief:** a peak-time dance anthem, Techno, 132 BPM, F# minor, 4:00-4:30: a chopped vocal hook
  on the bank `vox-lead`, a rolling off-beat sub, punchy stabs, a dark pad in the breakdowns, a
  909 kit, and a DJ form with two builds and two drops.
- **Cost:** about $0.40.
- **Followed well:** the form (16-bar intro, a groove that adds the stabs, a 16-bar breakdown, an
  8-bar build, a 16-bar drop, an 8-bar breakdown, an 8-bar build, a 32-bar final drop with the
  hook doubled an octave up, a 16-bar outro); one chord map (F#m - D - A - E) for all 136 bars, and
  every pitched part written from it; the hook in octaves 4-5 over a sub in octaves 1-2 and stabs
  and pad in octaves 3-4; 0 clashes; the mix fixed by `npm run balance` before handing over.
- **Missed at first:** the balance. The stabs sat 14 dB under the hook and the pad 12 dB under it,
  and the bass was 3 dB over the hook, so the first mix had the vocal buried under the drums.
- **Fixed by itself before handing over:** stabs and pad up (and the stabs made denser in the
  drops), the bass down to 0.3 so it sits under the kick, the drums down to 0.58, the hook up to
  full velocity; the claps moved to their own track so they can sit behind the beat while the kick
  stays dead on the grid; a test for the song's own notes, form and header.
- **Fixed after:** nothing by me. Later, at SZ's ask: the chord stabs up about 3 dB, and the
  `vox-lead` patch reworked (it sounded like a flute; see Tool changes).
- **Tool changes from it:** a chord-map check (`# chords:` comment lines, and an off-chord count in
  `npm run check:songs`; Signal Fire now declares `F#m D A E` and has 0 off-chord); `npm run
  balance` compares pads and chords on both RMS and peak, so sparse stabs stop reading as buried;
  a song-format line that a group's count is of passes, not bars. Its hook also showed that the
  narrow vowel formants sound like a flute above C5, so `vox-lead` now uses wide soprano bands.
  Left out: section renders or spectrograms (a model can't hear them), a kick-on-grid check, and a
  build-shape check.

### Dusk Over Dunmere — MiMo v2.6 Pro (2026-11-08)

- **Brief:** slow wistful fantasy RPG theme, Chiptune, 88 BPM, 3/4, D minor with Dorian B naturals
  (the same brief as Wayfarer's Rest, written fresh without opening that file).
- **Cost:** about $0.20.
- **Followed well:** the form (arp intro, A, A with the counter, B lifting to F with a light march
  snare, a quiet arp-and-bass bridge ending on a dominant B, the E minor statement, a stepped
  ritardando outro to the lone arp); registers held apart (lead mostly octave 5, counter B4–F#5
  never crossing the lead, arp and pad octave 4, bass octaves 2–3); both early and late
  microtiming on the lead and counter; per-note uneven arp velocities; 0 clashes.
- **Missed:** the triangle bass sat 9–11 dB over the lead until `npm run balance` caught it. Six
  early (−N) microtiming offsets pulled notes under the *previous* bar's held pad tone (an F under
  an E, a B under a Bb) and were turned late to clear the clash check.
- **Fixed by itself before handing over:** bass volume 0.35 → 0.1, lead, arp, and pad up slightly,
  counter and drums trimmed so the lead stays on top.
- **Fixed after:** nothing. The first model song to pass every check as delivered (0 clashes, no
  balance flags, no shared code touched).
- **Tool changes from it:** a parse error that explains a whole-bar shortcut sharing its bar (and a
  song-format line that a new line doesn't start a bar); composing.md notes on early offsets
  clashing with the previous bar's pad and on the open-fifths pad; and a balance flag for an arp
  peaking more than 8 dB under the lead. Its idea of a "safe notes" helper was left for later.

### Wayfarer's Rest — Gemini 3.8 Flash (2026-11-08)

- **Brief:** slow fantasy RPG theme, Chiptune, 88 BPM, D minor/Dorian.
- **Cost:** $1.25, run in pi with the repo cloned.
- **Followed well:** chose 3/4; kept the tempo, key, and the exact form (arp intro, A, A with
  counter, B in F, quiet bridge, E minor climax, ritardando outro); a B7 that sets up the E minor
  lift; credits, README, and test counts right; 0 clashes.
- **Missed:** the balance. The arp that drives the song sat about 23 dB under the lead (12 dB at
  its peaks), and the triangle bass was the loudest track, so it didn't run the balance check or
  ignored it. Microtiming was a uniform late push (+8 to +14 ticks) on phrase starts rather than
  varied. It changed shared code (`tools/browser/cdp.mjs`), against the prompt.
- **Fixed after:** arp velocities ×1.5 and volume 1, bass 0.38 → 0.16, pad 0.72 → 1.
- **Tool changes from it:** `npm run balance` (Gemini asked for a one-shot offline balance check,
  since `tracks.mjs` needs a server, a browser, and well-timed seek points: the likely reason its
  mix went unchecked); bar-length parse errors that list each token's ticks (it lost time to a
  sticky-duration slip); `SONG=` for checking one song; and the `RADIO_URL` override it added to
  `cdp.mjs`, kept and documented. Its idea of a per-bar pitch-class report was left for later.

### Fathom — Qwen3.8 Flash (2026-11-08)

- **Brief:** dub techno.
- **Fixed after:** chord-stab velocities ×1.25, echo up, sub and drums down.
- **Tool changes from it:** Qwen pointed out that RMS reads sparse parts low, so
  `tools/browser/tracks.mjs` now prints each track's peak too. It also flagged that seeking into a
  held note gives silence (documented) and that there are only 6 lane colours for 7+ tracks.

### The Silent Keep — DeepSeek V4 Flash (2026-11-07)

- **Brief:** cinematic metal epic.
- **Fixed after:** string velocities ×1.6 and volume 1, piano and bass down.

### Riverfront — MiMo v2.6 Pro (2026-11-07)

- **Brief:** melodic Detroit-style deep techno (the example brief in song-prompt.md).
- **Cost:** $0.35.
- **Fixed after:** stab velocities up, pad up, melody and bass down, low roots an octave lower for
  a deeper bass, and a new intro so it doesn't open like Night Shift.
- **Tool changes from it:** MiMo's feedback led to the wider clash check (every pitched part against
  the pad and bass, with a per-track breakdown) and the low-band column in `tracks.mjs`.

### Exit Sign — GPT-6.1 (2026-11-07)

- **Cost:** about $3.
- **Fixed after:** the clean guitar was too loud and was brought down.

### Porch Light — Grok (2026-11-07)

- **Cost:** about $5.
- **Fixed after:** reworked with Claude over many rounds into a slow, Ben Folds-style song: new
  guitar tones (the plucked-string guitar voice came from this), 72 BPM, piano, a simpler bass.
  Claude was added to the credits.

### The Cartographer — Kimi (2026-11-06)

- **Cost:** about $3.
- **Later changes:** counter-melody moved to the oboe; violins brought forward.
