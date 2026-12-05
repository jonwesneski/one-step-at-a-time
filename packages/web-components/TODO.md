# Music Notation Attributes List

A categorized reference for all note-level attributes, markings, and techniques for use in a music notation app.

<!---  unchecked: &#x2610;    |  checked &#x2611; --->

---

## 1. Articulations

These define how a note begins, sustains, and ends.

|          | Symbol | Name                 | Description                                          |
| -------- | ------ | -------------------- | ---------------------------------------------------- |
| &#x2611; | `.`    | Staccato             | Short, detached â€” play about half the note's value |
| &#x2611; | `..`   | Staccatissimo        | Very short, even more detached than staccato         |
| &#x2611; | `â€”`  | Tenuto               | Hold the full value; slight emphasis                 |
| &#x2611; | `>`    | Accent (Standard)    | Emphasize the note with a strong attack              |
| &#x2611; | `^`    | Marcato              | Strong accent with a tapering tone; "marked"         |
| &#x2611; | `âˆ§`  | Strong Accent / Hat  | Even stronger than marcato                           |
| &#x2611; | `~`    | Stress Mark          | Broad emphasis, common in orchestral writing         |
| &#x2611; | `-`    | Non-legato / Portato | Slightly separated but not staccato                  |

---

## 2. Dynamics

These control the volume/intensity of a note or passage.

|          | Marking      | Name                     | Meaning                    |
| -------- | ------------ | ------------------------ | -------------------------- |
| &#x2611; | `ppp`        | Pianississimo            | Extremely soft             |
| &#x2611; | `pp`         | Pianissimo               | Very soft                  |
| &#x2611; | `p`          | Piano                    | Soft                       |
| &#x2611; | `mp`         | Mezzo-piano              | Moderately soft            |
| &#x2611; | `mf`         | Mezzo-forte              | Moderately loud            |
| &#x2611; | `f`          | Forte                    | Loud                       |
| &#x2611; | `ff`         | Fortissimo               | Very loud                  |
| &#x2611; | `fff`        | Fortississimo            | Extremely loud             |
| &#x2611; | `fp`         | Forte-piano              | Loud then immediately soft |
| &#x2611; | `sfz` / `sf` | Sforzando                | Sudden, forced accent      |
| &#x2611; | `rfz` / `rf` | Rinforzando              | Reinforced accent          |
| &#x2611; | `fz`         | Forzando                 | Forced emphasis            |
| &#x2611; | `<`          | Crescendo                | Gradually getting louder   |
| &#x2611; | `>`          | Decrescendo / Diminuendo | Gradually getting softer   |

---

## 3. Ornaments

Short melodic decorations applied to a note.

|          | Name                            | Symbol / Notation            | Description                                                                                                                                                                                                                                                          |
| -------- | ------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| &#x2611; | Trill                           | `tr` or `tr~~~`              | Rapid alternation between the note and the one above                                                                                                                                                                                                                 |
| &#x2611; | Trill with ending               | `tr` + turn                  | Trill that resolves with a turn figure                                                                                                                                                                                                                               |
| &#x2610; | Mordent (Lower)                 | `ð†©`                        | Quick lower-neighbor figure (note â†’ below â†’ note)                                                                                                                                                                                                                |
| &#x2610; | Inverted Mordent (Upper)        | `ð†ª`                        | Quick upper-neighbor figure (note â†’ above â†’ note)                                                                                                                                                                                                                |
| &#x2610; | Turn                            | `âˆž` or `ð„Ž`               | Four-note figure: above â†’ note â†’ below â†’ note                                                                                                                                                                                                                  |
| &#x2610; | Inverted Turn                   | Reversed turn symbol         | Below â†’ note â†’ above â†’ note                                                                                                                                                                                                                                    |
| &#x2611; | Appoggiatura                    | Small note (slurred)         | Leaning grace note; takes half the beat value                                                                                                                                                                                                                        |
| &#x2611; | Acciaccatura                    | Small note with slash        | "Crushed" grace note; played almost simultaneously                                                                                                                                                                                                                   |
| &#x2611; | Grace Note (single)             | Small flagged note           | A quick ornamental note before the main note                                                                                                                                                                                                                         |
| &#x2611; | Grace Note (multiple)           | Small beamed notes           | A run of quick ornamental notes                                                                                                                                                                                                                                      |
| &#x2611; | Glissando                       | `gliss.` + line              | Slide between two pitches                                                                                                                                                                                                                                            |
| &#x2610; | Portamento                      | Curved line                  | Smooth, vocal-style slide between pitches                                                                                                                                                                                                                            |
| &#x2611; | Arpeggiated / Rolled Chord      | Wavy vertical line           | Spread a chord bottom→top; arrow variants for direction, square bracket for non-arpeggiate; continuous line across a grand staff; `sempre arpeggiando` passage text; `arpeggio-hairpin` (+ `-from` / `-to`) draws a vertical dynamic-change hairpin left of the sign |
| &#x2611; | Arpeggio as consecutive pitches | Beamed run tied into a chord | `<music-arpeggio>` wrapper: run notes auto-beamed, pitch-matched fanned ties to the chord tones, run consumes no beat time                                                                                                                                           |

---

## 4. Bowing & String Techniques

Specific to stringed instruments (violin, cello, guitar, etc.).

|          | Name                     | Notation                 | Description                                 |
| -------- | ------------------------ | ------------------------ | ------------------------------------------- |
| &#x2610; | Down-bow                 | `âŠ“`                    | Bow moves downward                          |
| &#x2610; | Up-bow                   | `V`                      | Bow moves upward                            |
| &#x2610; | Spiccato                 | Dot below note           | Bouncing bow stroke                         |
| &#x2610; | SautillÃ©                | Marking or indication    | Rapid bouncing bow                          |
| &#x2610; | Col legno                | `col legno`              | Play with the wood of the bow               |
| &#x2610; | Sul ponticello           | `sul pont.`              | Play near the bridge (nasal tone)           |
| &#x2610; | Sul tasto                | `sul tasto`              | Play over the fingerboard (flute-like tone) |
| &#x2610; | Arco                     | `arco`                   | Return to bowing (after pizzicato)          |
| &#x2610; | Pizzicato                | `pizz.`                  | Pluck the string                            |
| &#x2610; | Snap Pizzicato (BartÃ³k) | Circle with line         | Snap string against fingerboard             |
| &#x2611; | Tremolo (bowed)          | Slashes through stem     | Very rapid repeated bowing                  |
| &#x2610; | Double Stop              | Two notes stacked        | Play two strings simultaneously             |
| &#x2610; | Triple/Quad Stop         | Three/four notes stacked | Play three or four strings                  |

---

## 5. Guitar & Fretted Instrument Techniques

|          | Name                | Notation             | Description                                      |
| -------- | ------------------- | -------------------- | ------------------------------------------------ |
| &#x2610; | Hammer-on           | `H` or `h`           | Left-hand finger strikes string without picking  |
| &#x2610; | Pull-off            | `P` or `p`           | Left-hand finger pulls off to sound a lower note |
| &#x2610; | Bend                | `B` + arrow or curve | Push string sideways to raise pitch              |
| &#x2610; | Bend & Release      | `BR`                 | Bend up then return to original pitch            |
| &#x2610; | Pre-bend            | `PB`                 | Bend before picking                              |
| &#x2610; | Vibrato             | `~` or `vib.`        | Oscillate pitch slightly above and below         |
| &#x2610; | Wide Vibrato        | `~~~`                | Exaggerated vibrato                              |
| &#x2610; | Slide Up            | `/`                  | Slide into note from below                       |
| &#x2610; | Slide Down          | `\`                  | Slide into note from above                       |
| &#x2610; | Legato Slide        | `sl.` with line      | Slide without re-picking                         |
| &#x2610; | Palm Mute           | `P.M. -----`         | Rest palm on strings near bridge                 |
| &#x2611; | Natural Harmonic    | Diamond note head    | Lightly touch string at node point               |
| &#x2611; | Artificial Harmonic | Note + diamond above | Fret a note, touch an octave node                |
| &#x2610; | Tapping             | `T`                  | Right-hand finger taps the fretboard             |
| &#x2610; | Whammy Bar Dip      | Notation + arrow     | Depress tremolo bar momentarily                  |
| &#x2610; | Whammy Bar Vibrato  | Notation + wavy      | Vibrato using tremolo bar                        |
| &#x2610; | Rake                | Scratch notation     | Drag pick across muted strings                   |
| &#x2610; | Sweep Picking       | Arpeggio + pick dir. | Pick across strings in one fluid motion          |

---

## 6. Wind & Brass Techniques

|          | Name                        | Notation                                                              | Description                                                            |
| -------- | --------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| &#x2611; | Tongue                      | `t` or `Tu`                                                           | Articulate note with tongue                                            |
| &#x2611; | Double Tongue               | `T-K`                                                                 | Rapid double articulation                                              |
| &#x2611; | Triple Tongue               | `T-K-T`                                                               | Rapid triple articulation                                              |
| &#x2611; | Flutter Tongue              | `flz.` or `flutter`                                                   | Roll the tongue while playing                                          |
| &#x2611; | Growl                       | `growl`                                                               | Sing into instrument while playing                                     |
| &#x2611; | Multiphonics                | Chords of crosses or diamonds, `M` on stem                            | Produce multiple pitches simultaneously                                |
| &#x2611; | Half-valve                  | `half-valve gliss.` (`glissando-label="half-valve"`)                  | Depress valve halfway for microtone/effect                             |
| &#x2611; | Glissando                   | `gliss.`                                                              | Slide between pitches (trombones especially)                           |
| &#x2611; | Quasi Glissando             | `quasi gliss.` (`glissando-label`)                                    | Chromatic pitches written out where a smooth slide isn't possible      |
| &#x2611; | Chromatic Glissando         | `chrom.` (`glissando-label`)                                          | Semitones written in full, as measured or grace notes                  |
| &#x2611; | Pitch Bend / Lip Glissando  | Line after the notehead (`bend`, `bend-to`)                           | Alter the pitch by embouchure or throat                                |
| &#x2611; | Stopped (Horn)              | `+` (`sign="plus"`)                                                   | Hand stops bell (French Horn)                                          |
| &#x2611; | Open (Horn)                 | `o` (`sign="circle"`)                                                 | Remove hand from bell                                                  |
| &#x2611; | Mute                        | `con sord.`                                                           | Use a mute                                                             |
| &#x2611; | Remove Mute                 | `senza sord.`                                                         | Take off the mute                                                      |
| &#x2610; | Sforzando Tongue            | `sfz` + note                                                          | Explosive tongued attack                                               |
| &#x2611; | Breath Mark                 | `✓` (`breath-mark="tick"`)                                            | Break in the sound after the note                                      |
| &#x2611; | Comma Breath Mark           | `’` (`breath-mark="comma"`)                                           | Short pause or lift within a phrase                                    |
| &#x2611; | Unpitched Note              | `unpitched` (`top`, `bottom` or written)                              | A sound with no pitch: no accidental or ledger line                    |
| &#x2611; | Crossed Stem                | `stem-mark="cross"`                                                   | Air through the instrument with the written fingering                  |
| &#x2611; | Phonemes                    | `phonemes="oo>ah>"`                                                   | Vowel shapes in brackets, `>` an arrow to the next                     |
| &#x2611; | Pitch Contour               | `bend-contour`                                                        | Approximate pitches as a freehand line after the note                  |
| &#x2610; | Circle-dot Notehead         | `⊙` (Berio)                                                           | An alternative head for a sung or spoken pitch                         |
| &#x2611; | Harmonic Circle             | `○` (`sign="circle"`)                                                 | A woodwind harmonic; two for a double harmonic                         |
| &#x2611; | Key Slap                    | `+` (`sign="plus"`), or crossed heads                                 | Slap a key, with or without air                                        |
| &#x2611; | Key Trill                   | `tr` with `trill-note` on the written pitch                           | Trill on one pitch with an alternative key                             |
| &#x2611; | Double Trill                | Two wavy lines (`trill-line="double"`)                                | Alternate two keys for one trill                                       |
| &#x2611; | Headless Stem               | `notehead="none"`                                                     | Clapped keys or key clicks: a stem with no head                        |
| &#x2611; | Plain Cross Notehead        | `notehead="x-plain"`                                                  | A cross never circled, for multiphonic pitches                         |
| &#x2611; | Fingering Symbols           | `○ ● ◑` keys (`fingering`)                                            | Open, closed and half-open keys at the note                            |
| &#x2611; | Fingering Reference         | Framed numeral (`fingering-ref`)                                      | A fingering numbered in a chart elsewhere                              |
| &#x2611; | Timbre Circles              | `○ ● ◑` (`sign`)                                                      | Finger for a bright, dark or in-between timbre                         |
| &#x2610; | Transposing Instruments     | Transposed parts / concert pitch                                      | Written pitch and key worked out from the sounding ones                |
| &#x2610; | Fingering Charts            | A chart or preface                                                    | Numbered fingerings defined once for the piece                         |
| &#x2611; | Half-stopped (Horn)         | `⊕` (`sign="circle-plus"`)                                            | Hand partly in the bell                                                |
| &#x2611; | Hand-stopping Line          | `+ ———┐` (`sign-line`)                                                | One sign held over a stopped passage                                   |
| &#x2611; | Hand Positions              | `○→+`, `○+`, `○+ ~~~` (`sign-arrow`, `sign-direction`, `sign-trill`)  | Gradual and sudden changes, and a trill, between covered and uncovered |
| &#x2611; | Rhythm Line Above the Stave | `<music-rhythm-line>`                                                 | Mute or hand positions in their own rhythm over the played notes       |
| &#x2611; | Valve Tremolo               | `valve trem.` (`tremolo-label="valve-trem"`)                          | Alternate fingerings of one pitch                                      |
| &#x2611; | Trombone Slide Positions    | `I`, `II` (`harmonic-series="II"`)                                    | The slide position a passage is played in                              |
| &#x2611; | Harmonic Series Root        | `E♭- - -┐` (`harmonic-series`, `harmonic-series-stop`)                | The fundamental a horn passage is played over                          |
| &#x2611; | Harmonic Glissando          | `harm. gliss.` (`glissando-label="harm"`)                             | A glissando over the harmonic series                                   |
| &#x2611; | Rip                         | Wavy line into the note (`slide-in="up" slide-in-style="wavy"`)       | A fast slide up onto a note                                            |
| &#x2611; | Fall Off                    | Wavy line out of the note (`slide-out="down" slide-out-style="wavy"`) | A slide down away from a note                                          |
| &#x2611; | Scoop / Plop / Doit / Fall  | Curved line into or out of the note (`slide-in`, `slide-out`)         | A short slide from or to an unspecified pitch                          |
| &#x2610; | Open-headed Tuning Arrow    | An arrow with an open head                                            | A tuning adjustment (drawn as the quarter-tone arrow for now)          |
| &#x2610; | Mute Instructions in Parts  | Mute changes laid out in parts and on shared staves                   | Where a part or a shared staff writes its mute changes                 |

---

## 7. Percussion & Keyboard Techniques

|          | Name          | Notation           | Description                           |
| -------- | ------------- | ------------------ | ------------------------------------- |
| &#x2610; | Roll (closed) | `z` on stem        | Sustained tremolo roll                |
| &#x2611; | Roll (open)   | Measured beams     | Measured individual strokes           |
| &#x2610; | Rim Shot      | `x` notehead       | Hit head and rim simultaneously       |
| &#x2610; | Cross Stick   | `x` on staff       | Place tip of stick on head, hit rim   |
| &#x2610; | Dead Stroke   | Parenthesized note | Dampen immediately after striking     |
| &#x2610; | Brush         | `br.`              | Use wire brush instead of stick       |
| &#x2610; | Mallet type   | Indication text    | Soft/hard/brass mallets etc.          |
| &#x2610; | Pedal Down    | `Ped` or `ð„¿`     | Depress sustain pedal (piano)         |
| &#x2610; | Pedal Up      | `*` or `ð„¾`       | Release sustain pedal (piano)         |
| &#x2610; | Half Pedal    | `1/2 Ped`          | Partial pedal depression              |
| &#x2610; | Una Corda     | `u.c.`             | Soft pedal (piano)                    |
| &#x2610; | Tre Corde     | `t.c.`             | Release soft pedal                    |
| &#x2610; | Inside Piano  | Instruction text   | Pluck/strum/mute strings inside piano |

---

## 8. Pitch Modifiers & Microtones

|          | Name                 | Symbol                             | Description                  |
| -------- | -------------------- | ---------------------------------- | ---------------------------- |
| &#x2611; | Sharp                | `â™¯`                              | Raise pitch one semitone     |
| &#x2611; | Flat                 | `â™­`                              | Lower pitch one semitone     |
| &#x2611; | Natural              | `â™®`                              | Cancel previous accidental   |
| &#x2611; | Double Sharp         | `ð„ª`                              | Raise pitch two semitones    |
| &#x2611; | Double Flat          | `ð„«`                              | Lower pitch two semitones    |
| &#x2611; | Quarter-tone Sharp   | `quarter-tone="up"` on a natural   | Raise by a quarter tone      |
| &#x2611; | Quarter-tone Flat    | `quarter-tone="down"` on a natural | Lower by a quarter tone      |
| &#x2611; | Three-quarter Sharp  | `quarter-tone="up"` on a sharp     | Raise by three quarter tones |
| &#x2611; | Three-quarter Flat   | `quarter-tone="down"` on a flat    | Lower by three quarter tones |
| &#x2611; | Pitch Bend (generic) | Line after the note (`bend`)       | Vague directional pitch bend |

---

## 9. Note Duration Modifiers

These alter the rhythmic length of a note.

|          | Name                    | Notation                                 | Description                                                    |
| -------- | ----------------------- | ---------------------------------------- | -------------------------------------------------------------- |
| &#x2611; | Dot                     | `.` after note                           | Adds 50% of note's value                                       |
| &#x2611; | Double Dot              | `..` after note                          | Adds 75% of note's value                                       |
| &#x2611; | Triple Dot              | `...` after note                         | Adds 87.5% of note's value                                     |
| &#x2611; | Tie                     | Curved line                              | Extends note across a barline                                  |
| &#x2611; | Tuplet / Triplet        | Bracket with number                      | Groups of notes in irregular rhythms                           |
| &#x2611; | Beam Over Rests         | `beam-over` on a rest                    | The beam reaches over the rest; a lone note takes stubs        |
| &#x2610; | Irregular Meter Beaming | Quavers beamed 3+2 or 2+3 in 5/8         | Beam groups follow the bar's grouping, not each quaver beat    |
| &#x2611; | Secondary Beam Breaks   | Inner beams broken, primary unbroken     | At each beat, and at each quaver in a beat of 32nds or shorter |
| &#x2611; | Tuplet Note Value       | `note-value` (`5=♩`), `bracket="always"` | The ratio shown as a note value                                |
| &#x2611; | Fermata                 | `ð„`                                     | Hold the note longer than written                              |
| &#x2610; | Short Fermata           | Pointed fermata                          | Shorter than normal fermata                                    |
| &#x2610; | Long Fermata            | Square fermata                           | Longer than normal fermata                                     |
| &#x2610; | Ad libitum              | `ad lib.`                                | At the performer's discretion                                  |

---

## 10. Slurs, Ties & Phrasing

|          | Name                | Notation                | Description                                 |
| -------- | ------------------- | ----------------------- | ------------------------------------------- |
| &#x2611; | Slur                | Tapered arc over notes  | Play notes legato (connected)               |
| &#x2611; | Tie                 | Tapered arc, same pitch | Extends note duration                       |
| &#x2611; | Laissez vibrer      | Open-ended curved line  | Let the note ring (`tie="laissez-vibrer"`)  |
| &#x2611; | Phrase Mark         | Long curved line        | Groups a musical phrase visually            |
| &#x2611; | Hairpin Crescendo   | `<` hairpin             | Get louder over a span of notes             |
| &#x2611; | Hairpin Decrescendo | `>` hairpin             | Get softer over a span of notes             |
| &#x2611; | Dotted Slur         | Dashed curved line      | Editorial phrasing (`slur-style="dotted"`)  |
| &#x2611; | Swell               | `< >` on one note       | Louder to the middle, then softer (`swell`) |
| &#x2611; | Swell Over A Tie    | `swell` on a tie chain  | One `< >` over the whole tied note          |
| &#x2610; | Niente              | `n` or circle at end    | Fade to/from silence                        |

---

## 11. Tempo & Expressive Markings

|          | Marking          | Meaning                                          |
| -------- | ---------------- | ------------------------------------------------ |
| &#x2610; | `accel.`         | Accelerando â€” gradually speed up               |
| &#x2610; | `rit.` / `rall.` | Ritardando / Rallentando â€” gradually slow down |
| &#x2610; | `rubato`         | Flexible tempo                                   |
| &#x2610; | `a tempo`        | Return to original tempo                         |
| &#x2610; | `poco a poco`    | Little by little                                 |
| &#x2610; | `subito`         | Suddenly                                         |
| &#x2610; | `espressivo`     | Expressively                                     |
| &#x2610; | `con fuoco`      | With fire                                        |
| &#x2610; | `dolce`          | Sweetly                                          |
| &#x2610; | `pesante`        | Heavily                                          |
| &#x2610; | `leggiero`       | Lightly                                          |
| &#x2610; | `cantabile`      | In a singing style                               |

---

## 12. Repeat & Structure Symbols

|          | Symbol        | Name                          | Description                                                                                                    |
| -------- | ------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------- |
| &#x2611; | `: :`         | Repeat barlines               | Repeat the enclosed section                                                                                    |
| &#x2611; | `♮♮ ♯`        | Key-signature change          | Cancellation naturals and courtesy key at a barline                                                            |
| &#x2611; | `𝄡` (alto)    | Alto Clef                     | C clef marking middle C on the middle line (`clef="alto"`)                                                     |
| &#x2611; | `𝄡` (tenor)   | Tenor Clef                    | C clef marking middle C on the fourth line (`clef="tenor"`)                                                    |
| &#x2611; | `(𝄞) (♮) (f)` | Repeat warnings and reminders | Clef/key/time reinstated before `:‖`, bracketed reminders at a later ending, reminder accidentals and dynamics |
| &#x2611; | `1. / 2.`     | First/Second Ending           | Different endings for repeats                                                                                  |
| &#x2610; | `D.C.`        | Da Capo                       | Go back to the beginning                                                                                       |
| &#x2610; | `D.S.`        | Dal Segno                     | Go back to the `ð„‹` sign                                                                                      |
| &#x2610; | `Fine`        | Fine                          | The end (used with D.C./D.S.)                                                                                  |
| &#x2610; | `ð„‹`         | Segno                         | Marker for D.S.                                                                                                |
| &#x2610; | `ð„Œ`         | Coda                          | A separated closing section                                                                                    |
| &#x2610; | `al Coda`     | To the Coda                   | Jump to the Coda symbol                                                                                        |
| &#x2611; | `8va`         | Ottava alta                   | Play one octave higher                                                                                         |
| &#x2611; | `8vb`         | Ottava bassa                  | Play one octave lower                                                                                          |
| &#x2611; | `15ma`        | Two octaves higher            | Play two octaves higher                                                                                        |

---

## 13. Special / Extended Techniques

|          | Name             | Context        | Description                                            |
| -------- | ---------------- | -------------- | ------------------------------------------------------ |
| &#x2611; | Multiphonics     | Wind/Voice     | Produce multiple pitches at once                       |
| &#x2610; | Sprechstimme     | Voice          | Half-sung, half-spoken                                 |
| &#x2610; | Cluster          | Keyboard       | Play a dense group of adjacent notes                   |
| &#x2610; | Prepared Piano   | Piano          | Objects placed on strings to alter tone                |
| &#x2611; | Con sordino      | Strings/Brass  | Play with a mute                                       |
| &#x2611; | Senza sordino    | Strings/Brass  | Play without a mute                                    |
| &#x2610; | Sul ponticello   | Strings        | Near the bridge                                        |
| &#x2610; | Sul tasto        | Strings        | Over the fingerboard                                   |
| &#x2611; | Ordinario (ord.) | Any            | Return to normal playing technique                     |
| &#x2611; | Loco             | Any            | Play as written (cancel 8va etc.)                      |
| &#x2610; | Flautando        | Strings        | Flute-like, light bowing                               |
| &#x2610; | JetÃ©            | Strings        | Throw the bow for multiple bouncing strokes            |
| &#x2610; | Flageolet        | Strings/Guitar | Natural harmonic; light airy tone                      |
| &#x2611; | Cue-sized Notes  | Any            | Smaller notes, as sung or optional ones (`size="cue"`) |

# Staff Annotations (Above & Below the Staff) List

In music notation, these are collectively called **Staff Annotations**, **Score Markings**, or **Notation Text**.  
They are broken into two positional zones: **Above Staff** and **Below Staff**, with some markings that can appear in either depending on context or convention.

---

## What Are They Called?

|          | Term                       | Meaning                                                                 |
| -------- | -------------------------- | ----------------------------------------------------------------------- |
| &#x2611; | **Staff Text**             | Any freeform text placed above or below a staff                         |
| &#x2610; | **System Text**            | Text that applies to ALL staves simultaneously (e.g., tempo markings)   |
| &#x2610; | **Expression Text**        | Stylistic/interpretive instructions (e.g., _cantabile_, _espressivo_)   |
| &#x2611; | **Technique Text**         | Performance technique instructions (e.g., _palm mute_, _col legno_)     |
| &#x2610; | **Rehearsal Marks**        | Letters or numbers used to reference sections during rehearsal          |
| &#x2610; | **Chord Symbols**          | Chord names written above or below for harmonic reference               |
| &#x2610; | **Figured Bass**           | Numbers below the bass line indicating harmony (Baroque style)          |
| &#x2611; | **Lyrics / Text Underlay** | Sung text placed beneath notes                                          |
| &#x2610; | **Fingering**              | Numbers indicating which finger to use                                  |
| &#x2610; | **Score Directives**       | Instructions that redirect playback/flow (D.C., D.S., Coda, etc.)       |
| &#x2610; | **Footnotes / Legends**    | Numbered notes or a page explaining symbols (e.g. vowel qualifications) |

---

## ABOVE THE STAFF

### 1. Tempo Markings

Placed at the top of the system, above the first staff. Applies to all parts.

|          | Marking          | Meaning                                          |
| -------- | ---------------- | ------------------------------------------------ |
| &#x2610; | `â™©= 120`       | Metronome mark â€” exact BPM                     |
| &#x2610; | `Allegro`        | Fast and lively (~120â€“168 BPM)                 |
| &#x2610; | `Andante`        | Walking pace (~76â€“108 BPM)                     |
| &#x2610; | `Moderato`       | Moderate speed                                   |
| &#x2610; | `Adagio`         | Slow and stately                                 |
| &#x2610; | `Largo`          | Very slow and broad                              |
| &#x2610; | `Presto`         | Very fast                                        |
| &#x2610; | `Prestissimo`    | As fast as possible                              |
| &#x2610; | `Vivace`         | Lively and fast                                  |
| &#x2610; | `Grave`          | Slow and solemn                                  |
| &#x2610; | `Lento`          | Slow                                             |
| &#x2610; | `accel.`         | Accelerando â€” gradually speed up               |
| &#x2610; | `rit.` / `rall.` | Ritardando / Rallentando â€” gradually slow down |
| &#x2610; | `a tempo`        | Return to original tempo                         |
| &#x2610; | `Tempo I`        | Return to the very first tempo                   |
| &#x2610; | `rubato`         | Flexible, expressive tempo                       |
| &#x2610; | `Tempo giusto`   | Strict, exact tempo                              |

---

### 2. Rehearsal Marks

Used for navigation during rehearsal. Usually large and boxed or circled.

|          | Type                       | Example                     | Description                            |
| -------- | -------------------------- | --------------------------- | -------------------------------------- |
| &#x2610; | Letter                     | `A`, `B`, `C`               | Sequential alphabetical markers        |
| &#x2610; | Number                     | `1`, `2`, `3`               | Sequential numerical markers           |
| &#x2611; | Measure number             | `m. 32`                     | Refers to a specific bar number        |
| &#x2610; | Section name               | `Verse`, `Chorus`, `Bridge` | Informal or popular-music style labels |
| &#x2610; | Rehearsal number in box    | `[5]`                       | Standard orchestral style              |
| &#x2610; | Rehearsal letter in circle | `â’¶`                       | Alternative style                      |

---

### 3. Expression & Style Text

Placed above the staff to guide the character of the performance.

|          | Marking                   | Meaning                                   |
| -------- | ------------------------- | ----------------------------------------- |
| &#x2610; | `espressivo` / `espress.` | Expressively                              |
| &#x2610; | `cantabile`               | In a singing style                        |
| &#x2610; | `dolce`                   | Sweetly                                   |
| &#x2610; | `con fuoco`               | With fire                                 |
| &#x2610; | `grazioso`                | Gracefully                                |
| &#x2610; | `leggiero`                | Lightly                                   |
| &#x2610; | `pesante`                 | Heavily                                   |
| &#x2610; | `scherzando`              | Playfully, jokingly                       |
| &#x2610; | `semplice`                | Simply                                    |
| &#x2610; | `tranquillo`              | Calmly                                    |
| &#x2610; | `agitato`                 | Agitated                                  |
| &#x2610; | `misterioso`              | Mysteriously                              |
| &#x2610; | `furioso`                 | Furiously                                 |
| &#x2610; | `maestoso`                | Majestically                              |
| &#x2610; | `animato`                 | Animated, lively                          |
| &#x2610; | `con brio`                | With vigor                                |
| &#x2610; | `con moto`                | With motion                               |
| &#x2610; | `poco a poco`             | Little by little                          |
| &#x2610; | `subito` (sub.)           | Suddenly                                  |
| &#x2610; | `sempre`                  | Always (e.g., _sempre forte_)             |
| &#x2610; | `molto`                   | Very (e.g., _molto rit._)                 |
| &#x2610; | `meno`                    | Less (e.g., _meno mosso_ â€” less motion) |
| &#x2610; | `piÃ¹`                    | More (e.g., _piÃ¹ forte_)                 |
| &#x2610; | `assai`                   | Very, quite (e.g., _allegro assai_)       |

---

### 4. Technique Directives (Above Staff)

Instructions for how to physically produce the sound. These are specific to the instrument or part they appear above.

|          | Marking                  | Context        | Meaning                                  |
| -------- | ------------------------ | -------------- | ---------------------------------------- |
| &#x2611; | `arco`                   | Strings        | Return to bowing                         |
| &#x2611; | `pizz.`                  | Strings        | Pluck the string                         |
| &#x2611; | `col legno`              | Strings        | Play with the wood of the bow            |
| &#x2611; | `sul pont.`              | Strings        | Bow near the bridge                      |
| &#x2611; | `sul tasto`              | Strings        | Bow over the fingerboard                 |
| &#x2611; | `flautando`              | Strings        | Light, flute-like bowing                 |
| &#x2611; | `con sord.`              | Strings/Brass  | With mute                                |
| &#x2611; | `senza sord.`            | Strings/Brass  | Without mute                             |
| &#x2611; | `ord.` / `ordinario`     | Any            | Return to normal technique               |
| &#x2611; | `flutter` / `flz.`       | Wind           | Flutter tongue                           |
| &#x2610; | `palm mute` / `P.M.----` | Guitar         | Mute strings with palm near bridge       |
| &#x2610; | `let ring` / `L.R.----`  | Guitar         | Allow strings to sustain                 |
| &#x2611; | `tap` / `T`              | Guitar         | Right-hand tapping                       |
| &#x2611; | `w/ pick`                | Guitar         | Use a plectrum                           |
| &#x2611; | `w/ fingers`             | Guitar         | Fingerpick                               |
| &#x2611; | `harmonics`              | Guitar/Strings | Play harmonics                           |
| &#x2611; | `straight mute`          | Brass          | Specific mute type                       |
| &#x2611; | `cup mute`               | Brass          | Specific mute type                       |
| &#x2611; | `harmon mute`            | Brass          | Specific mute type (wah effect)          |
| &#x2611; | `open`                   | Brass          | Remove mute / open bell                  |
| &#x2611; | `loco`                   | Any            | Cancel 8va â€” play as written           |
| &#x2611; | `ad lib.`                | Any            | At performer's discretion                |
| &#x2611; | `sim.` / `simile`        | Any            | Continue in the same manner              |
| &#x2611; | _e sim._ in upright text | Any            | Inline italics in technique text (`_…_`) |

---

### 5. Octave Lines (8va, 15ma)

Horizontal lines with a text indicator that shift pitch by octaves.

|          | Marking            | Direction   | Meaning                             |
| -------- | ------------------ | ----------- | ----------------------------------- |
| &#x2611; | `8va -------`      | Above staff | Play one octave higher than written |
| &#x2611; | `8vb -------`      | Below staff | Play one octave lower than written  |
| &#x2611; | `15ma -------`     | Above staff | Play two octaves higher             |
| &#x2611; | `15mb -------`     | Below staff | Play two octaves lower              |
| &#x2610; | `8` (with bracket) | Above/below | Shorthand for the same              |

---

### 6. Score Directives & Navigation Marks

These redirect the performer to another part of the score.

|          | Marking               | Name              | Meaning                               |
| -------- | --------------------- | ----------------- | ------------------------------------- |
| &#x2610; | `D.C.`                | Da Capo           | Go back to the beginning              |
| &#x2610; | `D.C. al Fine`        | Da Capo al Fine   | Go back to start, end at _Fine_       |
| &#x2610; | `D.C. al Coda`        | Da Capo al Coda   | Go back to start, jump to Coda        |
| &#x2610; | `D.S.`                | Dal Segno         | Go back to the `ð„‹` sign             |
| &#x2610; | `D.S. al Fine`        | Dal Segno al Fine | Go to Segno, end at _Fine_            |
| &#x2610; | `D.S. al Coda`        | Dal Segno al Coda | Go to Segno, jump to Coda             |
| &#x2610; | `Fine`                | Fine              | The end                               |
| &#x2610; | `ð„‹`                 | Segno             | Target marker for D.S.                |
| &#x2610; | `ð„Œ`                 | Coda symbol       | The separated ending section          |
| &#x2610; | `To Coda` / `al Coda` | To the Coda       | Jump to the Coda section              |
| &#x2610; | `Tacet`               | Tacet             | Instrument is silent for this section |
| &#x2610; | `Tacet al fine`       | Tacet to the end  | Silent from here to the end           |
| &#x2610; | `V.S.`                | Volti Subito      | Turn the page quickly                 |

---

### 7. Trills & Trill Extensions

Text and lines that extend above the staff.

|          | Marking    | Description                                |
| -------- | ---------- | ------------------------------------------ |
| &#x2611; | `tr`       | Trill â€” placed above the note            |
| &#x2611; | `tr~~~~`   | Trill with wavy extension line             |
| &#x2611; | `tr (â™¯)` | Trill with an accidental on the upper note |
| &#x2610; | `t.r.`     | Trill abbreviation                         |

---

### 8. Volta Brackets (Repeat Endings)

Horizontal brackets above the staff indicating different endings.

|          | Marking | Name             | Meaning                             |
| -------- | ------- | ---------------- | ----------------------------------- |
| &#x2611; | `1.`    | First ending     | Play this on the first pass         |
| &#x2611; | `2.`    | Second ending    | Play this on the repeat             |
| &#x2611; | `3.`    | Third ending     | Play on third pass                  |
| &#x2611; | `1.-3.` | Combined bracket | Play these measures on passes 1â€“3 |

---

## BELOW THE STAFF

### 9. Chord Symbols

The most common below-staff (or sometimes above-staff) element in popular music, jazz, and contemporary notation.

|          | Type            | Example            | Description                       |
| -------- | --------------- | ------------------ | --------------------------------- |
| &#x2610; | Major triad     | `C`, `G`, `D`      | Just the letter = major chord     |
| &#x2610; | Minor triad     | `Cm`, `Am`, `Em`   | Lowercase `m` = minor             |
| &#x2610; | Dominant 7th    | `G7`, `C7`         | Major triad + minor 7th           |
| &#x2610; | Major 7th       | `Cmaj7`, `CM7`     | Major triad + major 7th           |
| &#x2610; | Minor 7th       | `Dm7`, `Am7`       | Minor triad + minor 7th           |
| &#x2610; | Half-diminished | `BÃ¸7`, `Bm7â™­5`  | Minor triad + diminished 7th      |
| &#x2610; | Diminished 7th  | `BÂ°7`, `Bdim7`    | Fully diminished                  |
| &#x2610; | Augmented       | `C+`, `Caug`       | Raised 5th                        |
| &#x2610; | Suspended       | `Csus2`, `Csus4`   | No 3rd; 2nd or 4th instead        |
| &#x2610; | Added tones     | `Cadd9`, `Gadd11`  | Extra tone without full extension |
| &#x2610; | Extended        | `C9`, `G11`, `F13` | Dominant + extensions             |
| &#x2610; | Altered         | `G7alt`, `G7â™¯11` | With altered tensions             |
| &#x2610; | Slash chord     | `G/B`, `C/E`       | Chord over a specific bass note   |
| &#x2610; | Power chord     | `C5`               | Root + 5th only                   |
| &#x2610; | No 3rd          | `Cno3`             | Omit the 3rd                      |
| &#x2610; | Polychord       | `F/C` (stacked)    | Two chords stacked vertically     |

---

### 10. Figured Bass

Used in Baroque music below the bass staff to indicate harmony.

|          | Figure        | Meaning                               |
| -------- | ------------- | ------------------------------------- |
| &#x2610; | `6`           | First inversion (6/3 chord)           |
| &#x2610; | `6/4`         | Second inversion                      |
| &#x2610; | `7`           | Seventh chord                         |
| &#x2610; | `6/5`         | First inversion 7th chord             |
| &#x2610; | `4/3`         | Second inversion 7th chord            |
| &#x2610; | `4/2`         | Third inversion 7th chord             |
| &#x2610; | `â™¯` / `â™­` | Raise or lower the indicated interval |
| &#x2610; | `6/`          | Raised 6th                            |

---

### 11. Lyrics / Text Underlay

Sung text placed directly below the notes it corresponds to.

|          | Element        | Description                                      |
| -------- | -------------- | ------------------------------------------------ |
| &#x2611; | Syllable       | Single syllable per note                         |
| &#x2611; | Hyphen `-`     | Connects syllables of the same word across notes |
| &#x2611; | Underscore `_` | Extends a syllable across multiple notes         |
| &#x2611; | Melisma line   | A line showing one syllable spans many notes     |
| &#x2610; | Verse numbers  | `1.`, `2.` to indicate multiple verse texts      |
| &#x2610; | Chorus label   | `Cho.` or inline label                           |

---

### 12. Pedal Markings (Keyboard)

Appear below the grand staff for piano/keyboard.

|          | Marking              | Name                  | Meaning                            |
| -------- | -------------------- | --------------------- | ---------------------------------- |
| &#x2610; | `Ped` / `ð„¿`        | Pedal down            | Depress sustain pedal              |
| &#x2610; | `*` / `ð„¾`          | Pedal up              | Release sustain pedal              |
| &#x2610; | `Ped. simile`        | Continue same         | Keep using pedal in same pattern   |
| &#x2610; | Bracket line `âŒ Â¬` | Modern pedal notation | More precise sustain pedal marking |
| &#x2610; | `Â½ Ped`             | Half pedal            | Partial depression                 |
| &#x2610; | `u.c.`               | Una corda             | Depress soft pedal                 |
| &#x2610; | `t.c.`               | Tre corde             | Release soft pedal                 |
| &#x2610; | `sost.`              | Sostenuto             | Depress sostenuto pedal            |

---

### 13. Guitar-Specific Below-Staff Markings

|          | Marking                   | Description                                |
| -------- | ------------------------- | ------------------------------------------ |
| &#x2610; | `P.M.----`                | Palm mute â€” extends to show duration     |
| &#x2610; | `T`                       | Tap (right-hand)                           |
| &#x2610; | Fret numbers (TAB)        | Numbers on lines indicating fret positions |
| &#x2610; | String numbers in circles | `â‘ â‘¡â‘¢` etc. for classical guitar      |
| &#x2610; | Position markers          | `CII`, `CVII` â€” barre chord position     |
| &#x2610; | `w/bar`                   | With tremolo/whammy bar                    |
| &#x2610; | Whammy notation           | Shows dip/raise amount (e.g., `1/2 step`)  |

---

### 14. Rhythm Notation & Slash Notation

Used in rhythm section parts (guitar, piano, bass, drums) to indicate rhythmic feel without specifying exact notes.

|          | Element                      | Description                                    |
| -------- | ---------------------------- | ---------------------------------------------- |
| &#x2610; | Slash noteheads `/`          | Play rhythm freely in the indicated style      |
| &#x2610; | Rhythmic slashes with stems  | Specific rhythms but free pitch choice         |
| &#x2610; | `comp` or `comping`          | Chord instrument â€” comp freely               |
| &#x2610; | `cont. rhythm`               | Continue the established rhythm pattern        |
| &#x2610; | `cont. simile`               | Continue in the same rhythmic style            |
| &#x2610; | `vamp`                       | Repeat a pattern until cued                    |
| &#x2610; | `N.C.`                       | No Chord â€” play melody/bass only, no harmony |
| &#x2610; | `tacet`                      | Rest â€” do not play                           |
| &#x2610; | `play 4x`                    | Repeat this bar 4 times                        |
| &#x2610; | `%`                          | Repeat the previous bar                        |
| &#x2610; | `ð„Ž` (two-bar repeat)       | Repeat the previous two bars                   |
| &#x2610; | Written chords above slashes | Chord names with rhythmic slashes below        |

---

### 15. Fingering Notations

Small numbers placed above or below notes.

|          | Type                       | Context                       | Description                   |
| -------- | -------------------------- | ----------------------------- | ----------------------------- |
| &#x2610; | `1 2 3 4 5`                | Piano / keyboard              | Thumb = 1, pinky = 5          |
| &#x2610; | `0 1 2 3 4`                | Guitar (left hand)            | Open = 0, index = 1           |
| &#x2610; | `p i m a`                  | Classical guitar (right hand) | Pulgar, indice, medio, anular |
| &#x2610; | String numbers `â‘ â€“â‘¥` | Guitar                        | Which string to play          |
| &#x2610; | Position numbers           | Guitar/Strings                | `Pos. II`, `CIV`, etc.        |
| &#x2610; | Thumb `T` or `+`           | Cello/Guitar                  | Use thumb                     |

---

### 16. Bowing & Bow Direction (Strings)

Can appear above or below depending on the instrument/score.

|          | Marking | Name                   |
| -------- | ------- | ---------------------- |
| &#x2610; | `âŠ“`   | Down-bow               |
| &#x2610; | `V`     | Up-bow                 |
| &#x2610; | `WB`    | Whole bow              |
| &#x2610; | `LH`    | Lower half             |
| &#x2610; | `UH`    | Upper half             |
| &#x2610; | `MB`    | Middle of the bow      |
| &#x2610; | `Pt.`   | Point (tip) of the bow |
| &#x2610; | `Fr.`   | Frog (heel) of the bow |

---

## POSITIONING QUICK REFERENCE

|          | Category                      | Typical Position                                      |
| -------- | ----------------------------- | ----------------------------------------------------- |
| &#x2610; | Tempo markings                | Above â€” system-wide                                 |
| &#x2610; | Rehearsal marks               | Above â€” system-wide                                 |
| &#x2610; | Expression text               | Above staff                                           |
| &#x2611; | Technique text                | Above staff                                           |
| &#x2611; | 8va / 15ma                    | Above staff                                           |
| &#x2610; | Chord symbols                 | Above staff (lead sheets) / Below staff (some styles) |
| &#x2611; | Trill marks                   | Above staff                                           |
| &#x2611; | Volta brackets                | Above staff                                           |
| &#x2610; | Score directives (D.C., Coda) | Above staff                                           |
| &#x2611; | Dynamics                      | Below staff (usually)                                 |
| &#x2611; | Lyrics                        | Below staff                                           |
| &#x2610; | Figured bass                  | Below staff                                           |
| &#x2610; | Pedal markings                | Below staff                                           |
| &#x2610; | Rhythm/slash notation labels  | Below or within staff                                 |
| &#x2610; | Fingering                     | Above or below depending on direction                 |
| &#x2610; | TAB                           | Below the standard staff                              |

---

## Known limits and not-planned work

Behaviour that is deliberately not implemented, or limited, moved here from `CLAUDE.md`. Entries marked "Not planned" are optional or conditional practices in the reference material.

- **Chord value parsing**: Parsing a chord name from the `value` attribute into constituent notes is partially implemented
- **Stems — limits.** A standalone note or chord has no stave to measure against, so it always draws the base length and has no direction context. Optional beam practices from the reference are not implemented: widening beam spacing so three beams can slope less than a space, keeping a whole passage in one stem direction for visual reasons, and keeping equal-count two-pitch groups level (they slope). All-up or all-down editions have no staff-level option; set `stem-direction` per note. A cue-sized voice takes its voice's direction like any other.
- **Tremolos — what is not done.** Not planned, because the reference marks them optional or conditional: steeper strokes, or beam-thickness strokes parallel to the beam, in beamed groups; tuplet numerals above the stave to match surrounding numerals; semibreve tremolo beams moved close to the noteheads; detached beams moved closer to the noteheads than attached ones. A row of repeated articulation marks reserves no horizontal room, so a wide row under a short note can reach its neighbours. Tremolo beams outside the stave reserve no vertical room (like other notes far outside the stave). Authoring advice the library can't judge (when to abbreviate, writing a tuplet out first) is left to the author.
- **Unisons — what is not done.** Two voices on one staff position are laid out by `rules/unisonRules.ts` (see Voices). Not planned, because the reference marks them optional or conditional: reversed head order so a semibreve is never beside a stem, displace-before-chord, the cramped layouts, and auto-splitting overlapping semibreves.
- **Pitch bends — limits.** Ties, slurs and beams don't avoid a target. An octave line the composition continues into a later measure stops at its last note, not its bend's target.
- **Quarter-tones — what is not done.** Not planned, because the reference gives each only as an alternative to the arrowed accidental: an arrow with no accidental, fixed microtone symbols, and microtones other than quarter-tones; public API for them is a separate decision. `quarter-tone` fixes an arrow's meaning, so a composer's own definition of one would need its own attribute; the definition itself can be written as `technique-text`. Accidentals are tracked by letter, not octave, so a note an octave from an altered one draws a natural the reference omits (TODO: revisit with octave-specific tracking).
- **Wind notation — what is not done.** Verbal instructions (`legato`; "double-tongue", "t–k", "soft-tongued", a general `ord.`) are `technique-text`. Not planned: a warning for a slur over a repeated pitch (brass and strings use it legitimately, and the library has no instrument family); breath timing ("subtracted from the previous note" is a playback rule); a caesura and other pause marks, whose reference page isn't in hand (the comma takes the tick's placement); accents outside a slur that encloses its notes' marks (a fermata stands over it; see Signs). `tremolo-label="ord"` cancels flutter-tonguing only; a general `ord.` is `technique-text="ord."`. Glissandos: text rotated along the line and parallel lines between chords by default (put `glissando` on each slotted tone instead); there is only the downward `dip`. Writing a chromatic glissando out in full, and choosing enharmonic spellings, is up to the author. From the special-techniques pages: footnotes and legends (footnotes qualifying a vowel, a page of performance instructions; TODO: revisit when footnotes or a legend ship); the spoken part and qualifying text sounds, whose pages aren't in hand (TODO: revisit when added; a sung multiphonic already works as a chord); Berio's circle-dot notehead and upright staff labels (the user's choice); uneven contours (`bend-contour` spaces its pitches evenly, so a freehand line matches in shape, not point for point); a staff-wide setting for an accidental on every note (`accidental-reminder="plain"` per note); a warning for an unexplained notehead (crosses and diamonds are ordinary in percussion and harmonics); short text centred over its notes (text starts at the head); text at the figures' larger size (labels stay `TECHNIQUE_LABEL_FONT_SIZE_PX`). A note can't both end one glissando and start the next, so a hummed line of three pitches, or a hand-stopped glissando from open to stopped and back, draws only its first glissando. From the other woodwind pages: transposition is left out, by the user's choice (transposing staves, concert-pitch scores, transposed key signatures and their enharmonic choice, keyless respelling, transposed cues; authors write the written pitch and key; TODO: revisit if the app needs part extraction); fingering charts and prefaces (TODO: revisit when a preface or legend ships); the interval brackets of the enharmonic-spelling examples, which annotate the book, not the music; defining `M` at its first use, which is the author's `technique-text`; signs below the note (every figure puts them above, a rhythm line's aside); `a niente` as a circle at a hairpin's end (written as text, which stands above the hairpin, not under it); a fermata over a headless stem stays where it would be for a head, below with the stem up, where the figure puts it over the beam. From the brass pages: the open-headed arrow a horn part uses for a tuning adjustment is drawn as the quarter-tone arrow (`quarter-tone="up"`), by the user's choice (TODO: revisit when a reference defines the open head); mute instructions laid out in parts and on staves two players share (TODO: revisit when those reference pages are added); advice such as changing mute as early as possible, which has no warning; a lip glissando's `gliss.` among the notes (text below goes under the stave); the beat's secondary-beam break inside a glissando run of 32nds, which the figure beams whole.
- **Voice 3 has no manual stem-direction override**: its direction is always the `resolveMiddleVoiceDirection` heuristic (see Voices above) — no attribute lets an author force it either way. This may change if the heuristic proves to pick the wrong side often enough to matter.
- **A second voice's trill sign does not avoid colliding with another voice's notehead/stem.** Each voice's trill sign/line/notch/written-note/finish-slur renders correctly using that voice's own geometry (a trill in voice 2 alone renders correctly with nothing in voice 1), but there is no vertical-collision detection between two voices' trill decorations. Follow-up only if real usage shows it happening often enough to matter.
- **A measure with both a brace/bracket group connector and a staff `label` reserves margin space additively, not jointly tuned.** `:host(.has-group-connector.has-staff-label)`'s `margin-left` (`measure.ts`) is the sum of the two individual reservations, and `#renderStaffLabels()` positions the label past the bracket's own width in that case so the two don't overlap — functionally correct, but the exact gap sizes (`STAFF_LABEL_LEFT_MARGIN_PX` etc.) are starting values, not visually optimized the way a real engraver would tighten the combined layout. Revisit if this combination looks noticeably loose in practice.
- **Nothing reserves vertical room for notes far outside the stave.** A triangle placed above a high run (or any note with several ledger lines) can paint over the staff above it in a composition; the per-row vertical-space reservations cover connectors, tuplet brackets and gap clearance, not noteheads.
- **Note clusters (Cowell-style black-key/white-key/chromatic notation) are not implemented.** A general-purpose notation, not keyboard-specific, that appears frequently in keyboard writing — tracked as its own unstarted row in `TODO.md` §13 "Special / Extended Techniques".
- **Cross-staff tuplets (`tuplet-group`) limits.** A nested tuplet (inside, or containing, another `<music-tuplet>`) and a group whose members also carry `beam-group` are warned and dropped back to per-staff tuplets — a cross-staff-_beamed_ tuplet keeps its numeral per staff (`crossStaffTupletBeamY`); merging one numeral for a beamed group whose members span both staves is not done. A `gap`-layout bracket steps around a gap-side octave line like the beam does (see the octave-sign bullet in Keyboard / Cross-Staff Notation).
- **Hairpins with double-stemmed beams — limits.** Angling depends on where the shared beam lands: a group that rises then falls gets one flat beam low in the gap (the engraved alternative bends the beam at its peak, which `resolveDoubleStemmedBeamLine` doesn't do), leaving no room under it, so the hairpin falls back; and since a sloped beam's rise is clamped (`resolveDoubleStemmedBeamLine`), a narrower layout leaves less room under its high end, so one passage can angle at one width and fall back at another — `DoubleStemmedBeamWithAngledHairpin` angles from roughly an 850px-wide composition and falls back below that (e.g. in a Storybook canvas beside the sidebar). The fallback is deliberate: it matches what Dorico, MuseScore, Sibelius and LilyPond do by default (keep the hairpin level and move it clear), and none of them angle automatically — a per-hairpin opt-in to force or forbid the angle is the natural follow-up if needed. A hairpin crossing a barline is never angled (only a shared one is placed in the gap there), and a cross-measure shared hairpin's end dynamic joins it only when the end is itself `dynamic-shared`. On a staff with no `<music-measure>` sibling, a shared hairpin falls back to the staff's own row while a shared marking draws nothing.
- **Octave signs in the gap — limits.** Only the double-stemmed beam and a `gap` tuplet bracket widen the gap for a gap-side octave sign; a shared hairpin or marking that finds no clear row beside one keeps its existing fallback. The `(loco)` reminder's width is estimated (`OCTAVE_LOCO_ESTIMATED_WIDTH_PX`), not measured.
