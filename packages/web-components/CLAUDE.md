# Music Notation — Project Context

## Overview

`@one-step-at-a-time/web-components` is a Web Components library for rendering music notation in the browser. All musical elements are custom HTML elements built with TypeScript and SVG. There are no framework dependencies — it runs natively in any browser or framework (React types are declared for JSX compatibility).

## Framework Property Writes

React 19 sets a custom element's property, not its attribute, when the element has a property of that name, and writes `undefined` when a prop is cleared. So a setter whose property shares its attribute's name (every unhyphenated one) treats `undefined` like `null` (`value == null` removes the attribute) and accepts the attribute's string form (`sign` takes its comma-separated string).

## Composable and Standalone Elements

Elements are designed to be used **in isolation or composed together**. You do not need the full hierarchy to use any given element. **"Standalone" means an element is used without its usual parent element** — e.g. a staff without a `<music-composition>`, or a note without a staff:

- `<music-note>`, `<music-chord>`, `<music-drum-note>` and `<music-drum-chord>` can be used standalone, outside any staff, measure, or composition
- `<music-staff>`, `<music-staff-guitar-tab>`, `<music-staff-vocal>`, and `<music-staff-percussion>` can be used without a `<music-measure>` or `<music-composition>`
- `<music-clef>` can be used standalone (renders just its glyph) or inside a `<music-staff>`'s note stream to mark a mid-piece clef change
- `<music-measure>` can be used without a `<music-composition>`

Some features may be unavailable or degraded when elements are used outside their normal parent context (for example, attribute inheritance from parent elements won't apply, and layout-driven sizing from minimum-width events requires a `<music-measure>` parent). The goal is to keep that list of exceptions small.

## Custom Element Hierarchy

```
<music-composition>          — composition.ts
  └─ <music-measure>         — measure/measure.ts
      ├─ <music-staff clef="treble"|"bass"|"alto"|"tenor">   — staff/staff.ts
      │   ├─ <music-rhythm-line>  — rhythmLine/rhythmLine.ts (optional, at most one: a line of rhythm above the stave for hand or mute positions; not a voice — see Voices below)
      │   ├─ <music-voice>        — voice/voice.ts (optional: one contrapuntal voice's own note/chord/rest/tuplet/arpeggio/clef subtree; a staff with only one voice omits it — see Voices below)
      │   ├─ <music-note>        — note/note.ts
      │   ├─ <music-chord>       — chord/chord.ts
      │   │   └─ <music-note>    (children)
      │   ├─ <music-tuplet>      — tuplet/tuplet.ts (wraps notes/chords/rests as a tuplet)
      │   ├─ <music-tremolo>     — tremolo/tremolo.ts (two-note/multi-note tremolo: members written at the full value share it)
      │   ├─ <music-barline>     — barline/barline.ts (mid-bar barline; zero beat-duration, drawn through every staff of the measure)
      │   ├─ <music-arpeggio>    — arpeggio/arpeggio.ts (written-out arpeggio: a run of notes tied into a final chord; run consumes no beat time. NOT the `arpeggio` wavy-line attribute)
      │   └─ <music-clef>        — clef/clef.ts (mid-stream clef change; zero beat-duration)
      ├─ <music-staff-guitar-tab>  — staffGuitarTab/staffGuitarTab.ts
      ├─ <music-staff-percussion>  — staffPercussion/staffPercussion.ts (same wrappers as <music-staff>: voice, tuplet, tremolo, barline)
      │   ├─ <music-drum-note>   — drumNote/drumNote.ts (positioned by `instrument`)
      │   └─ <music-drum-chord>  — drumChord/drumChord.ts
      │       └─ <music-drum-note>  (children)
      └─ <music-staff-vocal>  — staffVocal/staffVocal.ts
          └─ <music-lyrics>    — staffVocal/lyrics.ts
```

Attributes flow **down**: Composition → Measure → Staff → Note. Each level can override parent settings.

## Folder Structure

Source is in `src/`, one folder per element (`note/`, `chord/`, `staff/`, `measure/`, `composition/`, …), plus:

- `rules/` — pure music-theory and layout functions (`<feature>Rules.ts`), no DOM or SVG.
- `utils/svgCreator/` — one file per rendered symbol or feature.
- `utils/` — `consts.ts` (tag and event names, option arrays), `notationDimensions.ts` (every pixel constant), `parsers.ts` (`parseX` validators), `connectorsBuilder.ts`.
- `types/` — `theory.ts` (domain types), `elements.ts` (`INoteElement` / `IChordElement`).
- `staffBase.ts` / `staffNotationBase.ts` — the staff base classes; `index.ts` registers every element; `react.d.ts` is the published `/react` subpath.
- `scripts/extract-glyphs.mjs` — author-time-only SMuFL outline extractor; the committed `*_PATH_D` constants in `svgCreator/` are what ships.

## Code Organization Pattern

Each notation feature follows a three-layer pattern. `staffNotationBase.ts` is a thin orchestrator — it wires these layers together but contains no domain logic itself.

| Layer         | Location                            | Purpose                                                   |
| ------------- | ----------------------------------- | --------------------------------------------------------- |
| Domain rules  | `src/rules/<feature>Rules.ts`       | Pure functions — music theory computation, no DOM/SVG     |
| SVG rendering | `src/utils/svgCreator/<feature>.ts` | Builds SVG elements from computed data                    |
| Orchestration | `staffNotationBase.ts`              | Calls rules + SVG, sets element properties, positions DOM |

**Existing examples:**

- Accidentals: rules in `rules/accidentalRules.ts` (key sig lookup, per-note resolution, per-measure orchestration), SVG in `svgCreator/sharp.ts`, `flat.ts`, `natural.ts`, `doubleSharp.ts`, `doubleFlat.ts`, `accidentalArrow.ts`
- Beams: rules in `rules/beamRules.ts` (stem directions, kneed-beam choice) and `rules/beamPlacementRules.ts` (beam height and slope), SVG in `svgCreator/beams.ts`

**When adding a new feature** (e.g. ledger lines, ornaments, dynamics):

1. Low-level music theory logic → `src/rules/<feature>Rules.ts`
2. SVG drawing → `src/utils/svgCreator/<feature>.ts`
3. Wire-up only in `staffNotationBase.ts` — call the rule functions and pass results to SVG creators

Rule functions take explicit parameters (keySig, timeSig, a `noteToYCoordinate` callback, etc.) instead of `this`, making them independently testable.

## Adding a Feature

Use this as a **menu, not a mandatory sequence** — most features skip several steps. A typical
Type A feature touches ~8 of these; a boolean or type-reusing attribute far fewer. Each step
below leads with its **when-trigger**; the ones marked **(near-universal)** apply to virtually
every note/chord attribute, everything else fires only on its trigger. The goal is to add the
feature _and leave the surrounding code at least as clean_ — so watch for refactor
opportunities as you go (step 17).

Features land in one of two shapes; steps are tagged accordingly:

- **`[A]` note/chord attribute** (e.g. articulations, accent, fermata): element-local, drawn
  inside the note/chord SVG. Does **not** touch `src/rules/`, the staff base classes,
  `notationDimensions.ts`, or `src/index.ts`.
- **`[B]` staff-orchestrated span** (e.g. dynamics, hairpins): needs cross-note layout, so it
  adds a rules file, a `notationDimensions.ts` block, an event constant, and wiring in
  `staffNotationBase.ts`; the element dispatches an event instead of only re-rendering.

1. `[A][B]` **Standalone vs in-parent support** — _when: always; decide before writing code._
   Decide whether the feature should work when the element is used **standalone** (without its
   usual parent — see "Composable and Standalone Elements" above) as well as inside the full
   hierarchy. Supporting both is the ideal, but it doesn't always make sense — some features
   inherently depend on a parent (attribute inheritance, measure-driven min-width layout). At
   minimum _consider_ it: if the feature degrades or is absent standalone, make that a
   deliberate choice and add it to the "Standalone degraded features" bullet in Known
   Incomplete Areas.
2. `[A][B]` **Domain type** — _when: the feature adds a new enumerated value set; skip for a
   boolean attribute or one that reuses an existing type._ Add the value union to
   `src/types/theory.ts`. Ref: `DynamicMarking`, `ArticulationType`, `StressType`.
3. `[A][B]` **Runtime options / event const** — _when: value is enumerated → options array;
   Type B or cross-element notify → event key._ Add the options array to `src/utils/consts.ts`
   (`DYNAMICS`, `ARTICULATIONS`, `STRESSES`). Type B only: add a key to `NOTE_EVENTS` (e.g.
   `DYNAMIC_ATTRIBUTE_CHANGE`).
4. `[A][B]` **Getter validation** — _parser optional; a judgment call._ Three styles coexist,
   in increasing weight: plain cast with a default (`get duration`), inline validation
   (`get octave` checks `OCTAVES.includes`), or a shared `parseX` helper in
   `src/utils/parsers.ts` (`get articulation`). **Add a `parseX` function only when you both
   want to reject invalid values _and_ the same check is used in ≥2 places (note + chord).**
   For a simple cast-with-default used in one spot, inline it — a parser file is overkill.
5. `[A][B]` **Element interface** — _when: it's a consumer-facing note/chord property; skip for
   staff-only or purely-internal features._ Add the `| null` field to `INoteElement` /
   `IChordElement` in `src/types/elements.ts` (enforced via `implements`).
6. `[A][B]` **Element wiring (near-universal for note/chord attrs)** — in `src/note/note.ts`
   and `src/chord/chord.ts`: add to `observedAttributes` (lowercase), add getter/setter
   (attribute-backed via `parseX`, or `#field`-backed), handle in `attributeChangedCallback`.
   Type A: pass into the svgCreator call. Type B: dispatch the event from
   `attributeChangedCallback`. Note which elements apply — some features are note-only or
   chord-only. Ref: the `tie` / `dynamic` / `articulation` get/set blocks in `note.ts`.
7. `[A][B]` **Check React JSX decls + element JSDoc** — check whether `src/react.d.ts` needs
   updating; if the feature adds a consumer-facing prop, add the optional prop to the
   `'music-note'` and `'music-chord'` declarations (+ import the type). This file is _not_
   enforced by `implements`, so it silently drifts — check it explicitly. In the same pass,
   update the element class's `@attr` JSDoc line (the `@customElement` block above the class
   in `note.ts` / `chord.ts` / etc.) — kept in sync with `react.d.ts` and the source of the
   generated `custom-elements.json`. For a new consumer-facing **event**, add a row to the
   events table in `src/guides/FrameworkIntegration.mdx`.
8. `[A]` **SVG (note-local)** — new `src/utils/svgCreator/<feature>.ts`, re-export from
   `svgCreator/index.ts`, and accept the prop in `svgCreator/note.ts` + `svgCreator/chord.ts`.
   Ref: `svgCreator/articulations.ts`.
9. `[B]` **Rules** — _when: there's real cross-note theory/layout computation; a trivial span
   may skip this._ New `src/rules/<feature>Rules.ts` with pure functions (explicit params, no
   `this`). Ref: `rules/dynamicsRules.ts`.
10. `[B]` **SVG (staff-drawn)** — new `svgCreator/<feature>.ts` + re-export. Ref:
    `svgCreator/dynamics.ts`.
11. `[A][B]` **Pixel constants** — _when: new rendering needs new sizing/offsets; skip if it
    reuses existing dimensions._ Add a section to `src/utils/notationDimensions.ts`. Ref: the
    "Dynamics" block.
12. `[B]` **Orchestration** — in `src/staffNotationBase.ts`: add a container, register the
    event listener in `connectedCallback` / remove in `disconnectedCallback`, add `#renderX()`
    and wire it into the render pass. Ref: `#renderDynamics`.
13. **Inherited-attr variant** — if the feature is instead an _inherited staff attribute_, the
    wiring differs: add to `COMMON_ATTRIBUTES`, to `observedAttributes` (a static, per-concrete-class
    member — there's no shared list), add an `#effectiveX` field + `resolveInheritedValue()` calls
    (see Staff Class Hierarchy below), and the descendant push loops in `composition.ts` and
    `measure.ts` (each calls `refreshInheritedAttrs()` on its staves when its own value changes;
    neither copies its value onto children, so staves always resolve the live one). Two
    variants: `key-sig`/`mode` are **classical-only** inherited attrs, still wired on
    `StaffNotationElementBase` exactly as before. `time` is different — it's inherited by
    **every** staff type via `StaffElementBase` (see below), so a new attribute that should apply
    universally (not just to classical staves) belongs there instead, following `time`'s pattern:
    `StaffGuitarTabElement` adds its own `observedAttributes`/`attributeChangedCallback` override
    that re-resolves the inherited base field, since each concrete class declares its own
    `observedAttributes`.
14. `[A][B]` **Stories (near-universal)** — one `.stories.ts` = one sidebar leaf (see Storybook
    Stories below). A note/chord attribute that renders standalone extends `note.stories.ts` /
    `chord.stories.ts`; a staff/composition-rendered feature gets its own
    `Universal Notations/<Feature>` file (colocated with its `rules`/`svgCreator` code), added
    to the `storySort` order in `.storybook/preview.ts` — **not** appended to `staff` /
    `composition`. Use option arrays from `../utils` and strong types from `../types/theory`.
    Prefer extending an existing story in the right leaf over adding a new one.
15. `[A][B]` **Tests (near-universal; tiers are conditional)** — Type A: `note.test.ts` +
    `chord.test.ts`. Type B: new `rules/<feature>Rules.test.ts` + `staffNotationBase.test.ts`.
    Add a `*.browser-test.ts` **only when** resize, reflow or state-changing behaviour is involved,
    never for a static length or distance.
16. `[A][B]` **Tick TODO.md (near-universal)** — check whether the feature completes any row(s)
    in `TODO.md` (the master notation-features tracker) and flip that row's checkbox from
    `&#x2610;` to `&#x2611;`. A feature often satisfies several rows across sections (e.g. an
    articulation ticks a base row _and_ its combination forms).
17. `[A][B]` **Refactor pass (do this, don't skip)** — look for consolidation the feature
    exposed: near-duplicate get/set blocks across `note.ts`/`chord.ts` that could share a
    helper; a `parseX` duplicating an existing parser shape; an svgCreator glyph overlapping an
    existing one (new articulation glyphs belong in the existing `svgCreator/articulations.ts`,
    not a new file — as `accent`/`fermata` did); repeated pixel math that should be a named
    constant in `notationDimensions.ts`; and any place the new code copies a rule instead of
    calling the existing pure function in `src/rules/`. Prefer extending an existing file over
    adding a parallel one.
18. `[A][B]` **Regenerate the manifest** — run `npx nx run web-components:analyze` and commit
    the updated `custom-elements.json` (CI fails if it is stale). This is what feeds
    Storybook's element descriptions and editor autocomplete.
19. `[A][B]` **Format & test** — run `npx nx format:write`, then `npx nx test web-components`.

**Common trap:** a plain new note/chord attribute does **not** touch `src/index.ts` or the
staff base classes (`staffBase.ts`) — don't go looking for wiring there. It **does** need a
drum decision: add it to `DRUM_*_ATTRIBUTES` or `PITCH_ONLY_*_ATTRIBUTES` in
`rules/percussionRules.ts` (the drum element tests fail until every attribute is in exactly
one), read it through `readAttribute`/`readsAttribute`, never `getAttribute`, and match
note/chord elements with `isNoteNodeName`/`isChordNodeName` or `NOTE_TAGS`/`CHORD_TAGS`,
never one tag (see Drum elements).

## Key Architecture Concepts

### Shadow DOM

All components use shadow DOM (`attachShadow({ mode: 'open' })`). Style encapsulation is intentional. Slots connect light DOM notes/chords to shadow DOM staff renderers.

### SVG Coordinate System

- Y-coordinates come from static maps keyed by note name + octave (`'C4'`); each staff subclass defines its own `noteYCoordinateMap` for its clef range.
- **X-spacing is proportional and append-stable.** An entry's x is its cumulative beat offset (tuplet-scaled, arpeggio-run notes zeroed: `durationContribution`, `rules/beatRules.ts`) as a fraction of the measure's **fixed** beat capacity (from the effective time signature), scaled by the staff's real available width, less a constant `LAST_ENTRY_GAP_PX` before the end barline (`layOutBar`, `computeMeasureProportionalOffsets` in `rules/spacingRules.ts`). Neither the capacity nor the width depends on entry count, so a full measure fills the staff at any width, resizing reflows every entry together, and appending an entry never moves a placed one. A `MIN_NOTE_WIDTH` floor applies against the previous entry only (never looking ahead, so append-only holds). The exception is a crowded bar: when an entry's proportional place leaves less than the room everything after it needs (`computeRoomAfterEntries`), earlier beats are squeezed together proportionally; only then can appending move a placed entry. A bar asks for the width that avoids this (Measure Width).
- **Layout works on the measure's beat columns, not one staff's entries.** An entry pushed right (to clear the one before it, or by its own accidental at the bar start) pushes its beat's whole column (`computeColumnOffsets`). Each staff reports its voices' needs (`ownVoiceRooms`) and the measure hands every staff, tab included, the others' (`measureVoiceRooms`, synced on `NOTES_POSITIONED`), so same-beat entries align across voices and sibling staves at any width.
- A tuplet's notes space out within its compressed span by the same formula; its true beat time drives where the next entry lands. `computeSpacingWeights` / `PIXELS_PER_BEAT` feed only the measure's sizing preference, not entry position.
- SVG rendering lives entirely in `utils/svgCreator/`.

### Semitone System

Notes are mapped to semitones 0–11 (A=0, Bb=1, B=2, C=3, …, Ab=11). Chord formulas are stored as semitone interval arrays from root (e.g., major = `[4, 7]`). This enables enharmonic equivalents and chord note computation.

### Accidentals & Quarter-tones

`rules/accidentalRules.ts#computeNoteAccidentals` decides per measure which accidentals show, from the key signature and what the bar has already shown on that letter (any octave).

**Quarter-tones** (`quarter-tone="up|down"`, with `grace-`, `trill-`, `trill-finish-` and `bend-to-` companions) are a separate attribute, never a spelling inside `note`. `pitchAccidental` resolves them to an arrowed `AccidentalType` that goes through the same in-bar state as any other: a repeated arrow is hidden, an ordinary accidental cancels one, a changed arrow restates the whole symbol. `baseAccidental` / `quarterToneOf` take a symbol apart. `svgCreator/accidentalArrow.ts` extends one of the glyph's own strokes into the arrow inside the glyph's viewBox; the glyph's box stays the plain accidental's, and the arrow's overhang (`accidentalArrowOverhangs`) is counted by `accidentalInkRect`, chord accidental columns, reminder parentheses and the vertical budgets (`#arrowAndBendReachY`). A quarter-tone note is never auto-combined; drum notes have none.

### Measure Width

Each staff reports two widths, both from `rules/staffWidth.ts`:

- **strut min width** — the collision floor: the describe area, `LEADING_NOTE_GAP_PX`, `noteCount × MIN_NOTE_WIDTH`, leftward overhangs, rightward room (including each later entry's minimum advance, `computeMinimumEntryAdvance`, which mirrors the clamps in `#spaceElements()`), markers, the end-barline reserve and any end-warning width. A vocal staff also takes the lyric width (`currentStrutInputs`).
- **natural width** — the strut plus the beat-proportional slack the entries want (`Σ computeSpacingWeights`), or the **uncrowded width** if that is more: the least at which no entry is moved to fit what follows it (`computeUncrowdedWidth`).

All are at least what the bar's columns need, every voice's and staff's together and the last entry's ink included (`StaffNotationElementBase#contentWidths`).

**Add any new left-of-entry decoration to `StaffNotationElementBase#entryLeftwardExtent(element)`**, not at call sites: both the strut min-width in `#renderNotes()` and the barline constraint in `#spaceElements()` (`x ≥ describeEndX + NOTES_AREA_LEFT_MARGIN + extent`) call it. `describeEndX` is where the clef/key/time area ends.

`StaffElementBase#reportStaffWidths` dispatches `STAFF_EVENTS.STAFF_MIN_WIDTH` with `{ minWidth, naturalWidth, uncrowdedWidth }`. A staff with no `<music-measure>` sets its own `min-width` (`--staff-strut-width`) and, as a row flex item, its basis (`--staff-uncrowded-width`; `utils/isRowFlexItem.ts`). `<music-measure>` keeps the per-staff max of each and sets `flex: maxNatural 1 maxNaturalpx` (grow equals basis, so measures on a row share it in proportion to musical content) and `min-width: max(maxMin, MEASURE_MIN_WIDTH_PX)`. `min-width` is kept apart from the basis so a crowded measure can shrink toward its strut before the row wraps.

### Responsive Layout

`<music-composition>` is a `flex-wrap: wrap` flexbox, so measures reflow into rows as the container changes; a row holds as many measures as their natural widths fit under `.composition-wrapper`, then they stretch to fill it (no fixed measures-per-row). `max-width` (px or `none`, default `COMPOSITION_MAX_WIDTH_PX`) caps the wrapper. A `ResizeObserver` on the composition schedules `#scheduleRedraw()` (debounced to one `requestAnimationFrame`).

**Invariant:** any change that affects which measure is first in a row (resize, measure insertion or removal) must trigger `#scheduleRedraw()` so `#updateDescribeVisibility()` and `#updateClefContinuity()` re-run.

**`:host { display: block; width: 100% }` on `<music-composition>` matters.** In a flex or grid parent without an explicit width, a `flex-wrap` container's max-content is its widest single child, so the composition would shrink to one measure and wrap the rest; `width: 100%` keeps the `ResizeObserver` firing and measures sharing rows.

On each redraw, in order:

1. **Note x-spacing** — each staff's `StaffResizeObserver` runs `onStaffResize()`, re-running `#spaceElements()` and re-emitting `STAFF_EVENTS.NOTES_POSITIONED`.
2. **Beams** — redrawn with `#renderNotes()` / `onStaffResize()` inside each staff.
3. **Connectors** — `#redrawConnectors()` redraws the vertical barlines; `#reserveRowOverlaySpace()` then reserves room on every measure of a row when a connector rises above or dips below it (`rules/verticalSpaceRules.ts#computeBandOverflow`), redrawing once more if a margin changed.
   - **Vertical space reservations are source-keyed** (`utils/verticalSpace.ts#VerticalSpaceReservations`). A host's `margin-top`/`margin-bottom` has one owner; each independent source reserves `{ top, bottom }` under its own key and the largest per side wins. A source's reservation _replaces_ its previous one, and every source re-reports on each recompute (releasing with `{0, 0}` when it draws nothing), so the margin always reflects current content. Keys in use: `'transcription'`, `'standalone-overlay'`, `'overlay'`, `'row-overlay'`, `'gap-clearance'`, `'row-alignment'`, `'ending'`. A new notation that draws past its host adds its own key instead of writing margins directly.
   - **Staves line up across a row.** `composition.ts#alignRowStaffSpace()` (first in the redraw rAF) gives the Nth staff of every measure in a row the largest `contentVerticalSpace` (every reservation but `'row-alignment'`) any needs. Reading content headroom rather than the applied margin keeps the next pass identical. Staves sit in a one-column grid (`.measure-content`) so margins add instead of collapsing; the barline, brace/bracket and staff labels are placed from each staff's margins (`measure.ts#staffSlotTopsPx`), re-laid on `STAFF_EVENTS.VERTICAL_SPACE_CHANGE`.
4. **Describe (clef/key/time) visibility** — `#updateDescribeVisibility()` runs in the same rAF as connectors, **before** them. It groups measures into visual rows (`#computeMeasureRows()`, 5px tolerance on `getBoundingClientRect().top`, snapshotted in one pass before any DOM writes) and sets `showDescribe` (a JS property) on each staff: true for a row's first measure. Hiding the describe area re-lays a staff out synchronously and can change widths, so `composition.ts` then calls `respaceToCurrentWidth()` on every staff, and only afterwards draws connectors, hairpins, trills and octave signs, so a frame never paints them from stale positions. Staves default to `showDescribe = true`, so standalone staves show the clef.
5. **Clef continuity** — `#updateClefContinuity()` compares every adjacent measure pair (not only row-boundary pairs) via `effectiveStartClef` / `effectiveEndClef`; when they differ the incoming staff's `clefChangeAtBoundary` makes its clef still render, and at a row wrap the outgoing staff warns of it in its end-of-measure area.
6. **Time-signature continuity** — `#updateTimeSignatureContinuity()` sets `timeChangeAtBoundary` on a staff whose time differs from the previous measure's.
7. **Key-signature continuity and end warnings** — `#updateKeySignatureContinuity()` compares `effectiveKeySignature` (`keySignatureEquals`, so C major equals A minor) and sets `keyChangeAtBoundary`. Mid-row the describe area draws the cancellation naturals, then the new key, then any changed time, after any changed clef; at a row wrap the outgoing staff gets the change as an end warning instead (`#assignEndWarnings()`, `mergeEndWarnings`), drawn right to left from its end barline. A row-wrap courtesy reserves no width (`reservesWidth: false`), since growing the measure could move the wrap and remove it. Inside a `<music-measure>` every staff leaves the widest warning area (`measureEndWarningSpace`) so beat columns stay aligned. The repeat-continuity pass runs before steps 5–7 and the three passes skip any component it holds (see Barlines & Repeats).

When adding or changing this code, keep the `*.browser-test.ts` files passing and add new ones for new logic.

## Important Types (`types/theory.ts`)

Read the unions in `types/theory.ts` rather than copying them here. Things the types don't say:

- A dotted duration is its own `DurationType` value (`dotted-quarter`), not an attribute.
- `AccidentalType`'s quarter-tone forms (`sharp-up`, …) are resolved only, never authored; a `Note` stays a conventional pitch.
- A bare `swell`, `unpitched` and `accidental-reminder` each have a default shape (`both`, `written`, `bracketed`).
- `Chord` is a discriminated union of `NormalChord` and slash chords.

## Key Utility Maps (`rules/theoryConsts.ts`)

Compare `durationToBase[duration]`, never the raw duration string: anything that picks a glyph (notehead fill, stem, tails, rest shape) keys off the base, so a dotted value silently misses a raw comparison. `durationToFactor` (dots included) is the one source of a duration's length, shared by bar-fit, beam grouping and spacing through `durationContribution` in `rules/beatRules.ts`. `utils/consts.ts` holds tag and event name constants (`STAFF_EVENTS`, …).

Entry x position (`computeMeasureProportionalOffsets`) and the measure's sizing preference (`computeSpacingWeights`, `PIXELS_PER_BEAT`) are separate concerns; see SVG Coordinate System and Measure Width.

## Staff Class Hierarchy

```
StaffElementBase              (staffBase.ts)         — shadow DOM, staff lines, resize observer, template-method lifecycle, group/groupId, time (value + inheritance)
├── StaffNotationElementBase (staffNotationBase.ts) — key sig, time sig glyph, note Y-coords, beam/note rendering, clef-segment resolution
│   ├── StaffElement          (staff/staff.ts)              — `clef` attribute (treble/bass/alto/tenor), data from rules/clefRules.ts
│   ├── StaffVocalElement     (staffVocal/staffVocal.ts)     — vocal clef, 6 vocal types, lyrics
│   └── StaffPercussionElement (staffPercussion/staffPercussion.ts) — neutral clef, treble positions; `isPitched` false
└── StaffGuitarTabElement     (staffGuitarTab/staffGuitarTab.ts) — 6-line tab staff; has a real inherited `time` that is never drawn
```

**Clefs.** `StaffElement` draws every clef through `rules/clefRules.ts`'s `CLEF_DEFINITIONS` / `getClefRenderData()`; C clefs share one glyph (`svgCreator/clefs.ts#createCClefSvg`, `referenceLineIndex`). An unknown `clef` warns and draws treble. `<music-staff-vocal>`'s `alto`/`tenor` are vocal ranges, not clefs.

**Stream markers.** A `<music-clef>` and a mid-bar `<music-barline>` are the two stream markers. `StaffNotationElementBase` tracks them as `#streamMarkers` (never merged into the note array) and resolves the active clef per entry by beat (`#activeClefAt()`). A marker takes effect at the end of the voice-1 entry it follows (`streamMarkerRules.ts#markerBeat`), occupies horizontal space but no beat duration, and shifts the entries at or after it in every voice, so same-beat entries stay aligned. Sibling staves stay aligned through `<music-measure>#syncMarkerBeats` (first in its `STAFF_MIN_WIDTH` handler: gathers each staff's `ownMarkerBeats`, merges them with `mergeMarkerBeats`, one slot per kind per beat, and sets each staff's `measureMarkerBeats`) and `#syncNotesStartX` (the widest `ownNotesStartX` becomes every staff's `measureNotesStartX`). A guitar-tab staff linked with `tab-for` reserves the same room; an unlinked tab gets only barline markers. Both setters ignore an unchanged value, so the re-render settles.

**`StaffElementBase`** owns the shadow DOM, `staffContainer`, `transcribeContainer` and `staffResizeObserver` (all `protected readonly`). Subclasses implement the template-method hooks (`staffLineCount`, `onConnectedCallback`, `onHandleSlotChange`, `onStaffResize`, `onDisconnectedCallback`). `time` resolves through `protected resolveInheritedValue(attributeName, defaultValue)` (own attribute → closest `<music-measure>` → closest `<music-composition>` → default) and `resolveTimeSignature()`, which skips with a warning any value not in `TIMES`, so a typo can't turn spacing into NaN. These are `protected`, not `#private`, so subclasses can reach them (see Conventions).

**`StaffNotationElementBase`** is the thin orchestrator over the rules and SVG layers; it owns key signature and time signature glyph rendering, note Y lookup and resize-aware spacing. Subclasses implement `yCoordinates`, `octaves`, `getKeyYCoordinates()` and `clefSvg`. An optional `protected get isPitched()` (default true) lets `StaffPercussionElement` return false, which resolves its key to C major, drops slotted `<music-clef>` markers with a warning, takes only drum notes and chords (`flattenStaffSlotElements`'s `noteFamily`: the other family is hidden with one warning, and pitched staves do the same to drum elements), and never auto-combines voices.

**Drum elements.** `<music-drum-note>` / `<music-drum-chord>` subclass the exported `NoteElement` / `ChordElement` (on `utils/maybeHTMLElement.ts`), so every rule, beam and connector lays them out unchanged. Two seams make that work: (1) every read of a note/chord's own attributes goes through `protected readAttribute` / `readsAttribute`, and the drum subclasses return null/false for anything outside `DRUM_NOTE_ATTRIBUTES` / `DRUM_CHORD_ATTRIBUTES` (`rules/percussionRules.ts`), warning once on connect about authored ones; (2) `note`/`octave`/`ownNotehead` fall back to `protected get staffPosition()`, which a drum note fills from `instrument` via `PERCUSSION_INSTRUMENT_MAP`. The engine never compares a single note/chord tag: use `isNoteNodeName` / `isChordNodeName` / `isDrumNodeName`, `NOTE_TAGS` / `CHORD_TAGS` and the `noteSelector` / `chordSelector` builders in `utils/consts.ts`.

## Note Editing — Out of Scope

This library renders notation and reports interaction (`note-click`, `note-pointerdown`/`note-pointerup`, layout events); it does not implement drag-to-repitch or reorder. A host app owns editing, using those events plus the public `noteToYCoordinate(note, octave?, elementIndex?)` on the staff. Each note SVG has a transparent `head-hit-zone` ellipse behind `.head`; grace notes strip it (`.grace-head`). `apps/ui`'s `compositionForm/useEntryDrag.ts` is the reference implementation.

## Stems

Stem rules live in `rules/stemRules.ts` (pure), beam geometry in `rules/beamPlacementRules.ts`, beam grouping in `rules/beamStructureRules.ts` / `BeamsBuilder#scan`; sizes are in `utils/notationDimensions.ts`.

**Terminology:** in engraving references, "double-stemmed writing" means two voices on one staff. Here a "double-stemmed beam" (`beam-group`) is a cross-staff beam. "Outward" means a stem pointing away from the stave's middle line.

- **Direction precedence**, highest first: triangle notehead, the note/chord's own `stem-direction`, cross-staff `beam-group` or tuplet role, voice policy, pitch and context (`determineStemDirections`). A forced direction counts as clear context for neutral neighbours.
- **A tail never shortens to fit.** When tails would reach a head, the stem lengthens (`flagStemExtensionPx`, `unbeamedStemExtensionPx`).
- **A beam never crosses** a rest, a mid-bar barline, a cue/full-size change, a tremolo/plain change or a triangle; a tuplet is beamed on its own and a written-out arpeggio's run never breaks one.
- **Kneed beams** are pitch-driven only: never with a forced member, a voice policy, a clef change inside the group, a tremolo member or a cue group.
- **Beams over rests** (`<music-rest beam-over>`) are same-staff only; only notes place the beam and vote on stems.
- **`stemExtension` is relative to the base length and may be negative.** An unbeamed chord's value is measured from the head nearest the open end; a beamed chord's value already includes the spread. Cross-staff (`beam-group`) members skip all of the above: the ancestor `<music-measure>` writes their length.
- **Weight.** Stems use `STEM_STROKE_WIDTH_PX`, thinner than a stave line; `STEM_WIDTH` in `svgCreator/note.ts` is head geometry only.
- **Tremolo strokes** lengthen a stem (see Tremolos).

Voices with identical rhythm auto-combine onto one stem (`rules/voiceCombineRules.ts`) unless they sound the same pitch (a unison, see Voices).

## Noteheads

`notehead` on `<music-note>`/`<music-chord>` (`NoteheadType`) and the per-grace `grace-notehead` list. The values are shape names on purpose: one shape carries several meanings (an x-head is a dead note on guitar, a cross-stick on drums, spoken text for voice). `rules/noteheadRules.ts#resolveNoteheadGlyph` maps notehead + duration to a glyph; outlines are in `svgCreator/noteheads.ts`.

- **The stem column never moves.** `svgCreator/note.ts#noteHeadGeometry` translates a glyph so its stem anchor lands on the ellipse head's stem line, so beams, shared stems, double-stemmed beams and tuplet anchors need no notehead awareness. `noteHeadCenter` / `computeYHeadOffset` take an optional `notehead` and are the one source for the head's centre.
- **Wider heads reach further left.** `noteHeadLeftOverhangPx` (`headLeftOverhangPx` on note/chord) shifts accidentals, arpeggio signs and grace notes; `#entryLeftwardExtent` adds it.
- **Displaced heads** (`chordRules.ts#adjacentHeadOffset`, `voiceRules.ts#secondOffset`) stand where the head a step away ends, so wide heads never overlap.
- **A non-normal notehead is never auto-combined**, and a slotted `<music-note>`'s `notehead` overrides its chord's for that tone.
- **Triangles** (highest/lowest pitch) are staff-placed by `StaffNotationElementBase#placeTriangles`, which runs twice per pass because voice 3's direction heuristic reads their Ys before stems exist. A triangle is never beamed, has no ledger lines or accidental, forces its stem away from the tip and ignores `stem-direction` with a warning; on a chord or grace note it falls back to `normal` with a warning. `beamGroup` reads null on one.
- **Unpitched** (`unpitched="top|bottom|written"`) sets its own staff Y (`resolveUnpitchedStaffY`) before stems and beams read it; no accidental or ledger line; `trill`, `octave-shift` and `bend-to` read as unset; never combined or shared in a unison; drums withhold it.
- **Headless** (`notehead="none"`) keeps the head's geometry but draws no head, ledger line, accidental, dot or arpeggio, and stays out of the bar's accidental state. A semibreve or longer draws nothing and warns.

## Augmentation Dots

Dots are part of the duration value, not an attribute; `DURATIONS` lists all 36 longest first and `BASE_DURATIONS` the 9 undotted. Grace notes stay undotted (`GraceDuration`).

- Placement is pure (`rules/augmentationDotRules.ts`); drawing is `svgCreator/augmentationDots.ts`. Each element exposes `augmentationDotsRightEdgePx`, and every right-of-entry decoration (written trilling notehead, trill-finish notes, an octave line's end, a tie's start) starts after the dots.
- Across voices `resolveCrossVoiceDotRows` writes the non-attribute `augmentationDotRows` and `augmentationDotShiftPx`; `computeCrossVoiceDisplacements` places the parts (see Voices).
- Standalone, a lone note's dot sits level with its head, since line/space placement needs a staff Y.

## Tremolos

Single-note tremolos are note/chord attributes drawn by the element; two-note tremolos are a `<music-tremolo>` wrapper the staff (or, across two staves, the measure) beams. Rules in `rules/tremoloRules.ts` and `rules/crossStaffTremoloRules.ts`, SVG in `svgCreator/tremolo.ts`.

- **Strokes lengthen the stem.** The staff sizes it (`canLengthenStem: true`) and the element draws from the stem it got (`false`); standalone, the element lengthens its own. A beam run breaks wherever notes change between tremolo and plain, except inside a flutter-tongue passage.
- **Labels** (`tremolo-label`, including `flz`/`flt`/`frull` and the cancelling `ord`/`nat`/`norm`) go through the shared technique-label pipeline (`svgCreator/techniqueLabel.ts`, `#layoutTechniqueLabels`). `rules/flutterTongueRules.ts#resolveFlutterPassages` decides which notes are flutter-tongued; `composition.ts#updateFlutterPassages` carries a passage across barlines.
- **`<music-tremolo>`**: `flattenTremolo` (`utils/slotElements.ts`) checks structure and warns once, flattening plainly on failure. Each of N members takes 1/N of its written value (`beatRules.ts#computeTremoloScaleByIndex`); a member's `tremolo`, `beam-group` and `shared-stem-for` getters return null and a tie on a member warns. Tremolo beams live in `BeamsBuilder` as a `TremoloGroupRenderer`; slurs treat `.tremolo-beam` as an obstacle.
- **Between two staves** (`tremolo-group`) needs a `<music-measure>`: `measure.ts#redrawCrossStaffTremolos` resolves pairs, pushes `crossStaffTremoloRoles` (top stems down, bottom up, beneath authored `stem-direction`) and draws into `.cross-staff-tremolos-overlay`.
- **Dotted ties** (`tie-style="dotted"`, set on the tie's start) are styled with `setCurveDotted`; `composition.ts#markDottedTiesAcrossBarlines` makes a barline-crossing end show its accidental again.

## Wind Articulation & Breath Marks

Slurs over articulated notes, phrasing marks, breath marks and the single-note swell. Flutter-tonguing lives with the labels under Tremolos.

- **Tie and slur shape.** Every smooth connector is a tapered arc: `svgCreator/curve.ts#createCurveSvg` draws the filled `.connector-ink` round the undrawn `.connector-spine`, whose `d` callers and tests read. A straight line (a slide) and a dotted curve are even-weight lines.
- **A slur encloses the marks and notes it covers.** An endpoint anchor moves past its own note's articulation ink (`clearOwnArticulations`), and a same-staff slur's arc passes outside every interior entry's marks, heads and accidentals; slurs draw innermost first (`nestingLevel`) and an outer slur clears the arcs it encloses. A split slur answers only to what is in each half's own row. The same-staff side is `connectorPlacementRules.ts#pickSlurSide`.
- **`slur-style="dotted"`** goes on the slur's start (or any `slur-group` member); on a non-start it warns once.
- **Breath marks** (`breath-mark`) draw in a per-voice `.breath-marks-container` after the note; a breath mark under a slur warns once. They are obstacles for cross-staff slurs and shared hairpins.
- **Dynamics row.** One per voice and side (`dynamicsRules.ts#dynamicsRowY`): its usual distance from the stave, or past the real ink there. A hairpin or swell over a barline shares one row per system (`composition.ts#shareHairpinRows`); `ownDynamicsRowY` never reads the shared row, so the passes settle.
- **Lyrics line.** Two spaces below the stave, or under the lowest ink; `composition.ts#alignLyricsRows` puts every bar of a system on the lowest line. Beside voices, `<music-lyrics>` stays a child of the staff and the first voice with notes carries the words.
- **Key and double trills.** A key trill is a `trill` whose `trill-note` is its own letter; `trill-line="double"` draws two wavy lines and continues over ties, barlines and system breaks.
- **Swell** (`swell`, `SwellShape`) covers its note's tie chain (`swellChain`); of two swells on one chain the earlier wins, and a hairpin on any entry of the chain wins over it. A chain inside one bar is the staff's (`#staffSwells`); one running past its bar is `composition.ts#drawCrossBarSwells`'. Auto-combine requires equal `swell`, `dynamic-end` and `breath-mark`. Standalone, a swell draws nothing, like hairpins.
- **`dynamic-end`** is a second marking at the end of the entry's span or its swell's chain; **`dynamic-text`** is italic text after the dynamic's letters and needs `dynamic` (one warning); both are layout attributes (`NOTE_Y_CHANGE`) and the text must match to combine.
- **Hairpins stand level with the letters** (`HAIRPIN_AXIS_RISE_PX`); linked hairpins part at the shared note by `HAIRPIN_JOINT_GAP_PX`.

## Signs

`sign` (note, chord, drums too; `NoteSign[]`, comma-separated) stacks small signs above the note, nearest first. Rules in `rules/signRules.ts` and the shared stack in `rules/markStackRules.ts` (see Fingering); glyphs in `svgCreator/signs.ts`, lines in `svgCreator/signLine.ts`.

- **Above the note, always**, at least `SIGN_STAFF_CLEARANCE_PX` clear of the top line. An articulation above the head stays nearest and the signs stack outside it; a stress mark goes outside the signs and a fermata outermost (`markStackRules.ts#splitArticulationForSigns`).
- **A short slur stays at the heads** (`slurStaysAtHeads`): it anchors at the heads as if the signs weren't there, and `#layoutMarks` lifts both ends' signs clear of its predicted curve. A longer slur, or one with an entry between, encloses the signs.
- **Orchestration.** `StaffNotationElementBase#layoutMarks` (after beamed stems are reconciled) writes each element's non-attribute `markPlacement`; the element draws its own stack. Labels, trill lines, breath marks, dynamics rows and budgets count marks through `#entryInkY` / `#markReachY`. Slurs enclose `.signs`; ties don't.
- On a chord's own note `sign` is ignored with a warning (set it on the chord). An entry with signs, a fingering diagram or a fingering reference is never auto-combined.
- **Hand positions** (`sign-line`, `sign-arrow`, `sign-direction="horizontal"`, `sign-trill`) are layout attributes, ignored on a chord's own note with a warning, never auto-combined. `signRules.ts#signLineSpans` pairs a line's start and end per voice and warns on an unpaired one; `composition.ts#updateSignLineContinuations` and `#drawSignArrows` carry lines and arrows over barlines, and over a system break a line stops with no hook and the next system restates the top sign plainly. Beside `trill`, only the trill draws.
- On a `<music-rhythm-line>` the signs stand below its heads instead (see Voices). Standalone, the element draws its stack a gap above its own ink.

## Fingering

Key symbols at a note, and a numbered fingering from a chart; note and chord, pitch-only (drums withhold them). Rules in `rules/fingeringRules.ts`, SVG in `svgCreator/fingering.ts`.

- `fingering` (`o` open, `x` closed, `h` half, `|` starting a group) and `fingering-ref` (a circled label, framed so it isn't read as a rehearsal mark); `fingering-placement="below"` puts the diagram nearest the stave, with text below, phonemes and the dynamics row moving past it.
- **One stack.** Signs, diagram and reference share `rules/markStackRules.ts` (`resolveNoteMarks` builds the read-only `marks`; `levelStackRows` levels neighbours' rows). A diagram or reference wider than the head reserves half its width each side.

## Glissandos & Pitch Bends

A line between two notes is a `glissando` pair, a line after one note is a `bend`, and text above the stave is a `glissando-label`. Rules in `rules/glissandoRules.ts` and `rules/glissandoLabelRules.ts`, SVG in `svgCreator/glissando.ts`; all pitch-only, so drum notes have none.

- **`glissando` is a `ConnectorKind`** (see Keyboard / Cross-Staff Notation); a start reserves its line's room through `#rightwardFootprint` (`#glissandoReserve`), so it also dispatches `NOTE_Y_CHANGE`. A note can't both end one glissando and start the next.
- **Pitch bends** (`bend`, `bend-to`, `bend-to-quarter-tone`) stay inside the note's own duration. `resolveBend` gives shape and target; `layoutBends` places the lines; the staff draws them in `.bends-container`. With no room the bend is left out with one warning. A `glissando="start"`, a `<music-tremolo>` member, a triangle and (for `bend-to`) a chord draw none, with a warning; a bend is never auto-combined. The target note is drawn by `svgCreator/writtenNote.ts` (shared with the written trilling note) and never changes the bar's accidental state.
- **Bend contours** (`bend-contour`) are parsed by `bendContourRules.ts#parseBendContour` (a bad entry is skipped with one warning); `bend` beside one is ignored with a warning and `bend-to` becomes its last point. `#arrowAndBendReachY` counts the contour's extremes in the vertical budgets.
- **Glissando labels** are technique text: a named value gets fixed text and style, any other text is drawn as written. Unlike a tremolo label, one clears everything under its whole width, and a labelled entry is never auto-combined.

## Harmonic Series

`harmonic-series` (note, chord; `HarmonicSeriesRoot`) names the root a passage is played on; `harmonic-series-stop` closes it. Pitch-only; ignored on a chord's own note with a warning; never auto-combined; layout attributes (`NOTE_Y_CHANGE`). Rules in `rules/harmonicSeriesRules.ts`, SVG in `svgCreator/harmonicSeries.ts`.

- The label is the fourth label of `#layoutTechniqueLabels` (kind `'series'`). A line draws only when a stop closes the passage (`harmonicSeriesSpans`: a new root while one is open ends it with no line; a stop with nothing open warns).
- Over barlines `composition.ts#updateHarmonicSeriesContinuations` hands each staff `harmonicSeriesContinuations`; over a system break the line stops with no hook and the next system restates the label in brackets.

## Jazz Slides

`slide-in` / `slide-out` (`SlideDirection`) with `slide-in-style` / `slide-out-style` (`SlideStyle`); note and chord, pitch-only, never auto-combined, layout attributes. Rules in `rules/slideRules.ts`, SVG in `svgCreator/slides.ts`. Slide length is written as text (`technique-text="long|fall off"`).

- A slide in reserves its width on the left (`#entryLeftwardExtent`), a slide out on the right (`slideReservePx`); a slide out with too little room shortens, and below `SLIDE_MIN_FRACTION` is dropped with one warning.
- **Dropped with one warning** (`slideDrops`): a slide out beside a `bend`, `bend-contour` or `glissando="start"`, or on a note whose tie runs on; a slide in on a note tied into or beside `glissando="end"`; either on a `<music-tremolo>` member or a headless note.
- Technique text on a note with a slide in starts at the slide's left end.

## Technique Text

`technique-text` (note, chord, rest, drums too) is free text over or under one entry: `|` breaks a line, `technique-text-placement="below"`, `technique-text-style="italic"`, and `_…_` switches style inside a line (`inlineTextRules.ts#parseInlineStyles`; `\_` is a literal underscore; asterisks stay literal). Rules in `rules/techniqueTextRules.ts`, drawn as a technique label (`svgCreator/techniqueLabel.ts`).

- **Above** it is the third label of `#layoutTechniqueLabels`, after a tremolo label and a glissando label.
- **Run-on.** It may pass its own barline up to the row's last barline; past that it shifts left, then wraps. `composition.ts#updateTechniqueTextRunOn` (redraw rAF, after the respace and before octave continuation) gives each text its limit. Re-rendering every staff in that frame froze the Storybook preview, so only a staff holding a `dynamic-text` is re-laid out. A text never crosses a system break.
- **Below** (`#layoutBelowTexts`) sits nearest the stave of what goes under it; the dynamics row, bassa octave rows and the bottom budget move past it.
- A labelled entry is never auto-combined, and its width never widens a bar. Standalone, an element draws its own text with no run-on.

## Phonemes

`phonemes` (note and chord; drums withhold it) is parsed by `rules/phonemeRules.ts#parsePhonemes`: `,` separates, `>` or `→` links to the next note's first phoneme (past rests), and a trailing `>` leads on. A run ends `closed`, `dangling` (one warning) or `open`. A layout attribute (`NOTE_Y_CHANGE`); never auto-combined.

- Placement is `staffNotationBase.ts#layoutPhonemes`, after the text below and before the budgets: one row per voice in its own `.phonemes-container`, below every voice's ink. The dynamics row goes below the phonemes.
- Over a barline, `composition.ts` (redraw rAF after the swell hand-off) resolves runs per track and voice and hands each staff `phonemeContinuations`; arrows over a barline are drawn in the connectors overlay. A vocal staff places them under the lyrics (`phonemeFloorY`, `relayPhonemes`).
- Standalone, a note or chord draws its own phonemes below its ink, runs bracketed, an arrow out of it dropped.

## Cue-Sized Notes

`size="cue"` (`NoteSize`; note, chord and `<music-voice>`, drums too). `utils/parsers.ts#resolveNoteSize` takes an element's own `size`, else its closest voice's. On a chord's own note it is ignored with a warning; rests stay full size.

- **Model**: a cue note is the full-size one drawn at `CUE_SCALE` about the head's left edge and centre (`svgCreator/note.ts#scaleOriginX`), so its head keeps its stave position and the stem column is unchanged. Every geometry helper takes a `scale`; the staff reads it per entry (`entryScale`), never from a constant.
- **A cue note never beams with a full-size one**, never knees, and its beams aren't hung on stave lines. A cue and a full-size part never share a unison head; auto-combine requires equal size.
- **Grace notes** on a cue note draw at `GRACE_SCALE × CUE_SCALE` through the same ratio.
- A double-stemmed beam, a shared stem and a cross-staff tremolo refuse a cue member with one warning.
- Ties, slurs, hairpins, dynamics, lyrics, text, rests, tuplets and glissando lines keep their size.

## Grand Staff / Part Connectors

A grand staff is two `<music-staff>` siblings inside one `<music-measure>`; there is no wrapper component. `<music-measure>` always draws a plain vertical barline (`.staff-connector`) through every staff; a brace or bracket is an additional, system-start decoration spanning a subset.

- `group` (`'grand' | 'bracket'`) marks a staff as wanting a connector. `group="grand"` always pairs with the next sibling (exactly two staves); `group="bracket"` does the same unless `group-id` is set, when every staff sharing it (contiguous siblings) joins one bracket.
- `part` names the part a staff carries; `tab-for` on `<music-staff-guitar-tab>` names the `part` of the notation staff in the same measure that the tab mirrors (`rules/tabMirrorRules.ts#resolveTabMirrors`; warns unless exactly one notation sibling matches). A `part`/`tab-for` change dispatches `STAFF_EVENTS.TAB_LINK_ATTRIBUTE_CHANGE`.
- `rules/staffGroupRules.ts#resolveStaffGroups` is the pure resolution, kept out of `measure.ts` because jsdom's `ResizeObserver` polyfill never fires, so `measure.ts`'s rendering only runs in `*.browser-test.ts`. It warns and skips a `group="grand"` with no next sibling or whose next sibling declares its own `group`, or a non-contiguous `group-id` run.
- `measure.ts#renderGroupConnectors()` draws the glyphs (`svgCreator/staffGroup.ts`) only on the first measure of each visual row, and toggles `.has-group-connector` so the host reserves the room itself, with or without a composition.
- A `group`/`group-id` change dispatches a bubbling `STAFF_EVENTS.GROUP_ATTRIBUTE_CHANGE` (`staffBase.ts#dispatchGroupAttributeChange`) that `measure.ts` and `composition.ts` listen for; the staff's own shadow DOM never renders differently based on it.

## Barlines & Repeats

Each staff draws its own barlines; `measure.ts#refreshGroupBarlines` carries them through the gaps between the staves of a brace or bracket (not between two vocal staves, where lyrics stand).

- **End barline** — `StaffElementBase#endBarline` (`ResolvedEndBarline`). A plain `single` stays the container's 1px `border-right`; anything else hides the border and draws in the right-anchored `.end-barline` SVG. `#spaceElements()` spaces entries over the width minus `endBarlineReserve`, and the strut adds it.
- **Start repeat** — `StaffElementBase#startRepeat` (`none` | `full` | `shared-thick`) extends `#ownDescribeEndX`, so `measureNotesStartX` absorbs it.
- **Who sets them** — `<music-measure>` owns the authored values (`barline`, `repeat-start`). Standalone it pushes them to its staves; inside a composition `#updateBarlineJunctions()` (redraw rAF, after the describe/clef/time/key continuity passes, since a boundary-change glyph decides the junction) resolves each adjacent pair with `rules/barlineRules.ts#resolveBarlineJunction`.
- **Mid-bar barlines** — a `<music-barline>` is a stream marker (see Staff Class Hierarchy); every staff of the measure draws the glyph, and the measure syncs one x for it across staves (`syncBarlineSlots`). A beam never crosses one.
- **Validation** — `composition.ts#validateRepeats()` pairs repeat events (`resolveRepeatSpans`) and warns once when a section doesn't hold whole bars.
- **Endings** — `<music-measure>`'s `ending` and `ending-label`. `rules/endingRules.ts#resolveEndings` groups consecutive bars; `composition.ts#updateEndings()` (redraw rAF, after the validation) hands each bar its `EndingSegment`, and each measure draws its piece in `.endings-overlay`. The bracket line sits at a fixed `ENDING_LINE_Y_PX` so every bracket in a row is level; the measure reserves margin under `'ending'` to make room.
- **Repeat warnings** — `composition.ts#resolveRepeatContinuity()` (redraw rAF, right after `#updateDescribeVisibility`, before the clef/time/key continuity passes) compares clef, key and time at the section's start with those at the `:‖`, and reinstates whatever differs before the barline (through `endWarnings`, or a warning clef in a mid-bar barline's slot). A component the next bar continues in as warned is held back from the adjacency passes. Warnings are generated, never hand-written, because rows reflow and a bar can't know its section's start state locally.
- **Reminders** — `accidental-reminder` shows the accidental already in force (parenthesised for bare/`bracketed`, plain without); `dynamic-reminder` draws `dynamic` in brackets. Every accidental or dynamic width estimate goes through `accidentalSymbolWidth` / `dynamicTextHalfWidth`.

## Measure Numbers

`<music-measure>`'s `number` attribute is plain data; whether it renders is a whole-composition policy, `<music-composition>`'s `measure-numbers` (`'none'` default | `'all'` | `'row-start'` | `'row-end'` | `'odd'` | `'even'`). It lives only on the composition because `row-start`/`row-end` describe wrapping across the whole piece, so a standalone `<music-measure>` never shows its number.

- **Endings** — `ending-numbering` (`'consecutive'` | `'duplicate'`) on the composition: `#renumberMeasures` runs `rules/endingRules.ts#resolveEndingNumberLabels` and writes `number`, plus the non-attribute `numberLabel` and `forceNumberDisplay`. A forced number shows whenever `measure-numbers` isn't `none`.
- **Read live, not pushed down.** A measure reads the composition's `measure-numbers` fresh on every redraw (`measure.ts#renderMeasureNumber`); a change on the composition calls `refreshMeasureNumberDisplay()` on every descendant measure.
- **Absolutely positioned overlay.** `.measure-numbers` is `position: absolute`, like `.group-connectors` and `.staff-labels`, so it can never change `:host`'s flow height and shift the staves. The system barline, brace/bracket and staff labels are placed from each staff's real `.staff-container` box (`measure.ts#staffLineBands`), not fixed offsets.

## Voices

A `<music-voice>` (`voice/voice.ts`) groups one contrapuntal voice's note/chord/rest/tuplet/arpeggio subtree within a `<music-staff>`; not to be confused with `VocalType`, the soprano/alto/tenor range selector on `<music-staff-vocal>`.

- **Implicit vs. explicit.** A staff has zero `<music-voice>` children (one implicit voice) or two or three, wrapping every active voice. Voice number is derived from sibling position (`utils/slotElements.ts`), never authored. Max 3.
- **Stems are policy-driven for voices 1 and 2, contextual for voice 3.** Voice 1 stems up, voice 2 down, unconditionally; voice 3 leans away from the nearer concurrent neighbour (`voiceRules.ts#resolveMiddleVoiceDirection`, majority-voted, ties down). Voice 3 has no manual override.
- **Beat offset is the shared coordinate** for cross-voice comparison (`computeBeatOffsets`, `rules/beatRules.ts`), since each voice keeps its own element array.
- **A mid-stream `<music-clef>` lives only in voice 1.** A clef found in voice 2/3 or as a bare child once multi-voice is active is hidden with a warning. It applies to every voice from the end of the voice-1 entry it follows.
- **Tie chains.** `tie="continue"` marks the middle of a chain; `pairConnectors` reads it as an end then a start and every other reader goes through `rules/tieRules.ts` (`tiesOn`, `tiedInto`). Guitar tab ties keep `start`/`end` only.
- **Ties pair by pitch** (`tieRules.ts#matchTieStart`), so a chord tied tone by tone never crosses its ties; slurs stay last-in-first-out.
- **Ties and slurs go on their voice's side** (`connectorPlacementRules.ts#voiceCurveSide`): voice 1 above, voice 2 below, voice 3 by its stem. `connectorsBuilder.ts#voiceSideOf` takes it from whichever of the curve's notes shares its staff with another voice.
- **Opposite-stem seconds and crossed parts are offset** by `rules/voiceRules.ts#computeCrossVoiceDisplacements`; dots take part in both decisions.
- **Unisons** (two voices on the same letter and octave at one beat) are authored only as separate voices and laid out by `rules/unisonRules.ts#resolveUnisonPair`, called from `computeCrossVoiceDisplacements`. Parts share one head only when their stems point opposite ways, at most one is a chord, and accidental, dot count, notehead glyph and head class match (black durations share in any mix, half only with half, whole never); a head that moves draws none of its own (`unisonPart.omitsHead`). Otherwise the upper part stays on the beat and the lower moves right. Stemless parts differing by an accidental run flat to sharp and get a square bracket. `#reserveUnisonRoom` reserves a moved part's room on every voice's entry at that beat so columns stay aligned. A unison is never auto-combined (`voiceCombineRules.ts#hasUnison`). The staff resets cross-voice state (`resetCrossVoiceState`) on elements once they leave the cross-voice pass.
- **Auto-combine and rest-sparseness are separate.** `rules/voiceCombineRules.ts` merges rhythmically identical simultaneous notes onto one stem; `rules/voiceRestRules.ts` displaces a voice's own rest away from another voice's notehead or stem. A reminder (`accidental-reminder`) is never combined.
- **The rhythm line is not a voice.** A `<music-rhythm-line>` (at most one, directly inside a `<music-staff>`) writes hand or mute positions as their own rhythm above the stave; `flattenRhythmLine` returns it as a separate stream of notes, rests and tuplets (anything else hidden with a warning). It stays out of voice combining, rest displacement, unisons, clef and accidental resolution, ledger lines and stem votes, but fills the bar like a voice. Its notes are `pitchless` (a non-attribute property) and read only what `rhythmLineRules.ts#rhythmLineDraws` lists, warning once about the rest. Over barlines its ties pair on their own track (`TrackKey`).
- **Two overlapping identical figures do not auto-merge across repeats.**

## Keyboard / Cross-Staff Notation

Slurs, ties and dynamics that reach across two sibling staves of a grand staff. The brace/bracket connector (Grand Staff / Part Connectors) and the cross-staff arpeggio span (`arpeggio-for`) are the precedents these follow.

- **Connector drawing escalates staff → measure → composition, and each level supersedes the one below.** A `slur`/`tie` pair (or any `ConnectorKind`) is paired by the same root-parameterised functions in `utils/connectorsBuilder.ts` at whichever level owns it: a lone `<music-staff>` draws its own, unless a `<music-measure>` or `<music-composition>` ancestor exists, which then draws for all its staves, the only level that sees both. Exactly one level draws a given pair.
- **`glissando` is a `ConnectorKind`** drawn by `connectorsBuilder.ts#buildGlissandoSvgs` (see Glissandos & Pitch Bends).
- **`dynamic-shared` dynamics and hairpins are drawn once, by the measure, never by either staff** (`measure.ts#redrawMeasureDynamics()`, in `.shared-dynamics-overlay`, centred in the gap and clear of beams, noteheads and tuplet brackets; `resolveSharedHairpinY`). The pass decides first and pushes `crossStaffDynamicsOverrides` to the staves, then re-resolves from fresh geometry. It reads only the staff's own default placement (`hairpinDefaultsForMeasure()`) so it cannot oscillate. It runs after beams and cross-staff tuplets and before connectors; `composition.ts#redrawHairpins` draws only those crossing a barline. A one-hand hairpin under a double-stemmed group is angled or moved clear of the shared beam (`resolveAngledHairpinRoute`).
- **A plain attribute change and a full re-layout dispatch different events.** `STAFF_EVENTS.STAFF_MIN_WIDTH` fires only when a staff re-lays-out its notes; toggling `tie`/`slur` dispatches `NOTE_EVENTS.CONNECTOR_ATTRIBUTE_CHANGE` and `dynamic`/`dynamic-shared` dispatches `NOTE_EVENTS.DYNAMIC_ATTRIBUTE_CHANGE`. A measure-level pass must listen for whichever can trigger it, or an attribute-only change won't redraw until the next resize.
- **`label`** (`StaffElementBase`, every staff type) is free text left of a staff; `|` breaks lines. First-in-row only, reserving margin through `.has-staff-label`; the label column is as wide as the system's widest label (`--staff-label-width`). Reactivity mirrors `group`/`group-id` (`LABEL_ATTRIBUTE_CHANGE`).
- **Cross-staff slur placement** (`rules/connectorPlacementRules.ts`, wired by `connectorsBuilder.ts#buildCrossStaffSlurSvgs`) applies to every slur whose endpoints sit on different staves (including `slur-group` segments) and to every slur whose endpoints share a resolved `beam-group`. (1) **Side**: the majority staff's side by entry count between the endpoints, above on a tie (`pickCrossStaffSlurSide`). (2) **Anchors** on that side (`slurAnchorKind`): at the notehead when it faces the side, past the stem tip and beam when the stem points toward it, at the stem end for an inner-voice member. (3) **Shape** (`rules/crossStaffSlurRules.ts#resolveCrossStaffSlurShape`): a cubic that keeps `SLUR_OBSTACLE_CLEARANCE_PX` from every other entry's glyphs and every beam's real outline. The route (which entries it passes inside or outside of) is decided on a copy of the passage at a standard column spacing, so it is the same at any width; the curve is then the flattest along that route. **Don't replace this with a search for the flattest curve clear of everything:** it switches routes, and sides, as entries slide past. A slur across a barline on one staff is not cross-staff (`crossesStaves`).
- **`slur-group="<id>"`** (note/chord only) marks every breakpoint of one phrase, so a note can be both an end and a start, which the single-valued `slur` and `pairConnectors`' LIFO stack can't express. `collectPhraseSlurPairs` connects consecutive members in measure order, then real x order (the staff first in the DOM doesn't always hold the temporally-first breakpoint, and x restarts per system). A group whose members all sit on one staff, none with a `beam-group`, takes the same-staff path and is the outer slur over every ordinary slur starting and ending within it (`nestPhraseSlurs`).
- **`stem-direction="up|down"`** forces one element's stem without joining a `beam-group`, through the same element-keyed override seam as `crossStaffBeamStemOverrides` (`authoredStemOverrides`). A direction forced on any member of a same-staff beam group applies to the whole group; conflicting forced directions warn and the first wins.
- **`beam-group` (double-stemmed beams) resolves in two passes, both driven by `measure.ts#redrawDoubleStemmedBeams()`.** It is a plain string shared by every note/chord/rest across two adjacent staves (a group spanning anything else, or with fewer than two non-rest members, is warned and dropped; `doubleStemmedBeamRules.ts#resolveDoubleStemmedBeamGroups`). Pass 1 pushes stem directions (top staff down, bottom up) onto each staff via `crossStaffBeamStemOverrides`, dirty-checked **by content**: the map is rebuilt fresh each call, so a reference check would re-render, and re-dispatch `STAFF_MIN_WIDTH`, forever. Each staff's `BeamsBuilder` excludes these indices from same-staff grouping (`externallyBeamedIndices`) but still reports `isBeamed()`. Pass 2 measures each member's real stem tip (`#stemRect()`), resolves the shared line (`resolveDoubleStemmedBeamLine`), and writes each member's `stemExtension` directly before drawing into `.double-stemmed-beams-overlay`.
  - **Two traps.** `staffNotationBase.ts`'s `#buildVoiceRenderState` and `#spaceElements()` both rewrite `stemExtension` on every re-render, so both must skip `externallyBeamedIndices` or a staff's next resize wipes the bridging. And re-running the bridging must not re-measure its own previous output: each pass reads the member's currently applied `stemExtension` and un-shifts the measured tip to its zero-extension baseline, or repeated passes never converge.
  - `beam-group` slur placement needs the beam polygon drawn first: `measure.ts` runs beams before connectors and re-triggers connectors on `NOTES_POSITIONED` / `BEAM_GROUP_ATTRIBUTE_CHANGE`; `composition.ts`'s redraw is rAF-deferred, so it follows.
  - A tuplet whose notes carry `beam-group` keeps its own staff's bracket; `crossStaffTupletBeamY` hands it a real-px **delta** (beam Y minus the member's own zero-extension stem tip), not an absolute Y, because the staff's render origin can't be recovered from bounding boxes without duplicating its CSS layout.
  - An inner-voice member (`#isInnerVoiceMember`: its staff has 2+ voices and it isn't the first) puts articulations at its own stem-beam junction (`stemBeamJunctionPosition()`) via the non-attribute `articulationStemAnchorBeamLevels`, since the notehead-relative default lands on the outer voice. The raw stem tip is inside the beam polygon, so the junction walks back by the hidden overlap.
- **An octave sign in the gap stays next to its own staff; what else sits in the gap moves around it.** An octave sign applies only to its own stave, so it keeps its ordinary row even under a double-stemmed beam. `measure.ts#octaveSignRects` reads those shapes, and every gap pass steps around them: the beam line translates (slope kept) by `resolveDoubleStemmedBeamClearance`, the `gap` tuplet bracket and shared-hairpin obstacles include them, and any shortfall widens the gap through `#applyGapClearance` under `'gap-clearance'` (as `applied margin + deficit`, so the next pass reserves the same amount and there is no feedback loop). A one-hand octave line breaks around the other hand's notes of a shared beam (`crossStaffOctaveBreaks`), so they aren't read as transposed; the measure warns when the other hand sounds on the same beat as a spanned note unless that staff carries `loco`. A line continuing from an earlier measure is drawn by `composition.ts`, which hands each measure the elements it covers and the drawn rects (`applyOctaveContinuationCoverage`, `applyOctaveContinuationRects`).
- **An octave line crossing a barline is one straight line per system.** Only the composition sees a whole staff track, so `composition.ts#applyOctaveRowHeights` gives each span one row per system (the most outward of each measure's `octaveRowY`); the starting staff draws its part through `octaveContinuations`, continuations draw at the same staff-local row, and at a system break the next row restates the sign. Inside a composition the staff leaves the "no matching octave-stop" warning to the composition's track-wide pass.
- **`tuplet-group` joins one `<music-tuplet>` per staff into a single tuplet spanning both hands, with no shared beam.** Each staff keeps its own wrapper, holding its notes plus `<music-rest hidden>` spacers for the other hand's beats (a `hidden` rest keeps its beat time but draws nothing, and `collectEntryObstacles` skips it). `measure.ts#redrawCrossStaffTuplets()` resolves pairs (`crossStaffTupletRules.ts#resolveCrossStaffTupletGroups`: exactly two adjacent staves, one wrapper each, same ratio and duration, notes on both, no nesting, no `beam-group` members; otherwise warned and dropped) and picks a `gap`, `above` or `below` layout from each member's onset; `placement` on either wrapper overrides it. The measure hands each staff a `crossStaffTupletRoles` entry per wrapper. Both measure passes that write staff bridge properties share one re-entry guard (`#guardedRedraw`).

## Known Incomplete Areas

Backlog and not-planned work is in `TODO.md` ("Known limits and not-planned work"). The entries below are traps that cause real bugs.

- **Standalone degraded features.** Min-width-driven flex layout and attribute inheritance need a `<music-measure>` or `<music-composition>` and are silently absent without one. A standalone measure never renders its number. Ledger lines and grace-note accidentals need a staff-provided Y. `<music-tuplet tuplet-group>` and `<music-tremolo tremolo-group>` need a `<music-measure>` ancestor; without one each wrapper renders as an ordinary single-staff one. A standalone `<music-arpeggio>` renders plain elements with no beaming, ties or bar-fit exemption. `tie="laissez-vibrer"` draws its curve only from a staff or composition connector pass. A standalone triangle draws at its own local position.
- **Cross-measure trill continuation is not voice-aware, and this is a real bug.** `composition.ts#redrawTrills()` concatenates one staff track across measures with the plain `flattenSlotElements`, which can't recurse into `<music-voice>`, so it mis-flattens any staff that uses one, even with a single voice. The fix is to use the voice-aware `flattenStaffSlotElements` and run the per-track resolution once per voice.
- **Cross-voice arpeggio spans within one staff are not supported.** `rules/arpeggioRules.ts#resolveArpeggioSpans` rejects same-`staffIndex` pairings by design; it only expresses cross-staff spans.
- **SMuFL glyph extraction.** `scripts/extract-glyphs.mjs` (`pnpm --filter @one-step-at-a-time/web-components extract-glyphs -- <glyphName>[:rotate90] ...`) derives glyph outlines from `smufl/Bravura.otf`; it is author-time-only and `opentype.js` is a dev dependency. Prefer it to hand-computing a new glyph. The checked-in `bravura_metadata.json` has drifted from the `.otf`, so the script reads the outline directly. `svgCreator/` source comments deliberately avoid naming SMuFL or Bravura.

## Storybook Stories

Story files are colocated with the code they exercise (`src/note/note.stories.ts`,
`src/utils/svgCreator/beams.stories.ts`). **One `.stories.ts` file = one `title` = one sidebar
leaf.** The sidebar tree is entirely the `/`-delimited `title` path plus the `storySort` order
in `.storybook/preview.ts` — there is no `Components/` wrapper. A feature is organised by _what
it is_, not by which element renders it in the example: a feature that only draws inside a
staff/composition pass (ties, slurs, dynamics, hairpins, beams, tuplet brackets, arpeggio
signs, grace notes, clef changes) lives under `Universal Notations/…` in its own file; a
feature that renders standalone on a note/chord (articulations, stress, fermata, single
accidentals) stays in that element's file.

**Finding a leaf's file:** grep the `title`, e.g. `grep -rl "title: 'Universal Notations/Ties'" src`. Sidebar order is the `storySort` list in `.storybook/preview.ts`; add a new leaf there. What a leaf shows is in its meta JSDoc. Where the files sit:

- Element leaves: `src/note/note.stories.ts` → `Note`.
- Feature leaves that only draw inside a staff pass: `src/utils/svgCreator/<feature>.stories.ts` → `Universal Notations/<Feature>` (`barlines.stories.ts` is `Repeats`).
- Instrument leaves: `src/<family>.stories.ts` → `Instruments/<Family>` (`windsBrass.stories.ts` is `Winds & Brass`).
- `Composition` is a flat leaf with no sub-path; its cross-system stories cluster by a `Cross System - ` name prefix, not a hierarchy node.

**Standard imports:**

```ts
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import '../index'; // registers all custom elements
import { DURATIONS, NOTES, OCTAVES } from '../utils'; // for control option arrays
```

**Meta shape:** nested `title` path (e.g. `'Universal Notations/Ties'`), `component:
'<tag-name>'` where one element dominates (gives the Docs tab that element's description from
`custom-elements.json`; controls come only from the story's own `args`/`argTypes`, since `.storybook/preview.ts` turns off `extractArgTypes`), `tags: ['autodocs']`, optional global `render`/`argTypes`/`args`.

**Consumer guides** are MDX under `src/*.mdx` / `src/guides/*.mdx` (`Introduction`,
`Getting Started`, `Framework Integration`, `Concepts`). `.storybook/preview.ts` loads the
manifest via `setCustomElementsManifest`. The whole Storybook is deployed to GitHub Pages by
`.github/workflows/docs.yml`.

**Story naming conventions:** `Standalone`, `InStaff`, key-signature variants (`CMajor`, `GMajor`, …), feature combos (`WithChords`, `WithAccidentals`, `NoteToNote`, etc.).

**No decorators or play functions** — stories are self-contained `render` functions using Lit `html` tag.

**Always use existing constants and types** — import `DURATIONS`, `NOTES`, `OCTAVES` from `'../utils'` for `options` arrays; use `DurationType`, `Note`, `Octave`, `TimeSignature` from `'../types/theory'` for typed values rather than raw strings.

### Writing good stories

Storybook is a gallery of interactions and layouts, not a value table; every story has to earn its place.

1. **Justify each story.** It shows elements interacting or a layout concern (collision,
   spacing, wrapping over a system break). A story that shows one element with one value changed
   is not justified. State rules and value tables belong in unit tests. Aim for a few stories per
   feature.
2. **Control, gallery or separate story?**
   - One value varies and seeing the values together adds nothing → **one story with a `select`
     control** (`Standalone` with `DURATIONS` options).
   - The rule is only visible by comparing values side by side (stem direction flipping with
     pitch, notehead shapes) → **one gallery story** with labelled cells (`NoteheadGallery`).
   - Two stories only when the structure or layout differs (different elements, a voice
     added, a system break), never when only a value differs.
3. **Before adding, search the leaf.** If an existing story already shows the same elements,
   extend it. A new story must differ in structure, not in a value.
4. **Readability.**
   - The name states the concept (`StemFlipsAtMiddleLine`), never `Planned`, `Reference`, `Misc`
     or a bare glyph name.
   - One idea per story. If the render needs more than ~50 lines of markup, split it by concept
     or pull repeated markup into a file-local helper (`articulatedGroup`).
   - Label the cells of a gallery with a short caption so the reader knows what each shows.
5. **Describe every story (and the meta) with JSDoc.** Storybook shows `/** */` on the Docs tab
   and ignores `//`. Shape:

   ```ts
   /**
    * One or two sentences on what interaction or layout this shows and why it matters.
    *
    * How the attributes interact:
    * - `beam-attach` on `<music-tremolo>` overrides the stem-side default of its notes.
    * - `arpeggio-for` is ignored unless the target note is in the same measure.
    */
   ```

   The meta JSDoc is the leaf's attribute-relationship overview: which attributes depend on,
   override or conflict with others, on the same or other elements. Do not restate what the canvas
   shows and do not paste value tables; explain _why_ attributes interact.

6. **No planned, TODO or placeholder stories.** Stories show implemented behaviour only.
7. Instrument-specific techniques go under `Instruments/<family>`, not `Universal Notations`.

**Discovery:** `.storybook/main.ts` globs `../src/**/*.@(mdx|stories.@(js|jsx|ts|tsx))`; Vite + `@storybook/web-components-vite`.

---

## Test Organization

Three tiers — choose based on what you're testing:

| Tier             | File suffix                     | Runner                | When to use                                                                                                |
| ---------------- | ------------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------- |
| Standalone unit  | `*.test.ts` in component folder | Jest + jsdom          | Single-element behavior: registration, default props, shadow DOM structure, attribute handling             |
| Integration      | `staffNotationBase.test.ts`     | Jest + jsdom          | Parent-staff ↔ child coordination: slot mechanics, Y-positioning, error handling across hierarchy          |
| Browser / layout | `*.browser-test.ts`             | Playwright + Chromium | Responsive layout, ResizeObserver, CSS flex sizing, state changes after render, multi-measure coordination |

### Standalone unit tests

- `@jest-environment jsdom` directive at the top of every test file
- Import component's `index.ts`, create element with `document.createElement(TAG_CONST)`, append to `document.body`
- Access `el.shadowRoot` for shadow DOM assertions; query with `.querySelector()`
- `afterEach(() => { document.body.innerHTML = ''; })` cleanup in every file
- Files live next to their component: `src/note/note.test.ts`, `src/rest/rest.test.ts`, etc.
- **Always use existing constants and types**: tag name constants (`MUSIC_NOTE`, `MUSIC_REST`, etc.) from `utils/consts`; strong types (`DurationType`, `Note`, `Octave`, `TimeSignature`, `Chord`) from `types/theory.ts` and `types/elements.ts` — never raw strings like `'music-note'` or `'quarter'`

### Integration tests

Integration tests for notes, chords, and rests live in their **component's own test file** under a `describe('staff integration', ...)` block:

| File                  | Integration describe block | What to test here                                                                    |
| --------------------- | -------------------------- | ------------------------------------------------------------------------------------ |
| `note/note.test.ts`   | `'staff integration'`      | Y-repositioning on note/octave change, stem direction, flag/beam state, double-whole |
| `chord/chord.test.ts` | `'staff integration'`      | Chord top position, stem direction, staff Y coordinates                              |
| `rest/rest.test.ts`   | `'staff integration'`      | Rest Y positioning per duration, double-whole overflow                               |

- Pattern: import `'../staff/index'` to register the staff, create staff → set `TIME_SIG` → `slot.assignedElements = () => [...]` → `slot.dispatchEvent(new Event('slotchange'))`
- Use `jest.spyOn(console, 'warn')` to assert overflow/validation conditions (the library uses `console.warn` exclusively for non-fatal validation issues)

`staffNotationBase.test.ts` retains only **cross-cutting** `StaffNotationElementBase` behaviour that doesn't belong to a single element type (measure overflow/validation).

**Per-staff test scope** — each staff's own `*.test.ts` file is intentionally narrow:

| File                            | What to test here                                                                                                                                           |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `staff/staff.test.ts`           | Clef glyph present per `clef` value; note Y-coordinates match the active clef's table; mid-stream `<music-clef>` behavior (`'clef changes'` describe block) |
| `staffVocal/staffVocal.test.ts` | Vocal clef / vocal-type variants; lyrics rendering and positioning                                                                                          |
| `rules/clefRules.test.ts`       | `getClefRenderData()` reproduces the exact Y-coordinate/key-signature tables per clef (regression-locks against silent pitch shifts)                        |

### Browser tests

- Runner: Playwright (`@playwright/test`), completely separate from Jest
- Config: `playwright.config.ts` matches `*.browser-test.ts`; starts Vite dev server on port 5179
- Existing files: `measure/measure.browser-test.ts`, `staff/staff.browser-test.ts`, `composition/composition.browser-test.ts`
- **Add a browser test when the feature involves**: responsive resizing, CSS `style.flex` values, state changing after render, multi-measure coordination that only runs in a real browser, or `ResizeObserver`-driven layout changes. A length or distance on a static render doesn't get a browser test; cover it with a unit test if it needs one
- Helpers in `test-fixtures/helpers.ts`: `waitForRedrawCycle`, `waitForStaffNotesPositioned`, `buildStandaloneStaff`, `buildComposition`, `resizeHost`
- All DOM interaction via `page.evaluate()` (runs in real browser); all assertions are async

---

## Conventions

- Use TypeScript `#` private fields for custom element internals. **Exception**: state a subclass needs direct access to must use plain TypeScript `protected` (no `#`) instead — ECMAScript `#private` fields are not inheritable at all, only accessible within the exact class body that declares them. `staffBase.ts` mixes both: `#lastStaffWidth`/`#standaloneConnectorsOverlay` are `#`-private (base-only), while `staffContainer`/`transcribeContainer`/`staffResizeObserver`/`effectiveTimeSig`/`resolveInheritedValue`/`convertTotimeInts` are `protected` (subclasses read/call them directly). When moving state from a subclass onto a shared base specifically so other subclasses can use it, drop the `#` — keeping it silently breaks the subclass that used to own it.
- Guard all custom element registration with `typeof window !== 'undefined'`
- An element that an ancestor writes non-attribute JS properties onto (staves, notes, chords, rests) calls `utils/upgradeShadowedProperties.ts#upgradeShadowedProperties(this)` in its `connectedCallback`. With markup parsed via `innerHTML`, a `<music-measure>` redraw can reach a child before the child upgrades; the write then becomes a plain own property that hides the setter for good. A new element that receives such writes needs the same call.
- Use `SVG_NS` in `src/utils/consts.ts` with `createElementNS()` for all SVG creation
- CSS custom properties: `--flex-staff-basis`, `--flex-staff-minw` for layout overrides (`--flex-staff-minw` replaces a standalone staff's own minimum; `--staff-strut-width`, `--staff-uncrowded-width` and `--measure-decoration-width` are internal)
- `currentColor` used in SVG so staff color inherits from CSS
- **Whenever a custom element's attributes change — added, renamed, removed, or retyped, on any element, not just note/chord — update `src/react.d.ts` AND the element's `@attr` JSDoc block in the same change, then run `nx run web-components:analyze`.** Neither is enforced by `implements` like `IXxxElement` in `types/elements.ts`, so they drift silently otherwise; CI's stale-manifest check catches a missed `analyze` but not a missed `react.d.ts`.
- Use full words when defining variables, functions, and classes; no abbreviations or uncommon acronyms
- In test files (both `*.browser-test.ts` and `*.test.ts`), always use strong types from `types/theory.ts` and `types/elements.ts` instead of primitives — e.g. `DurationType` instead of `string` for durations, `Note` instead of `string` for note values like `'C'`
