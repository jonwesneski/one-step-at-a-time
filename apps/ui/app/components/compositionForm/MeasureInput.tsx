import '@one-step-at-a-time/web-components';
import { useFormContext } from 'react-hook-form';
import { ArpeggioInput } from './ArpeggioInput';
import { ArpeggioRunInput } from './ArpeggioRunInput';
import { arpeggioCandidate } from './arpeggiosHelpers';
import { BarlineEntryInput } from './BarlineEntryInput';
import { beamGroupCandidate } from './beamGroupHelpers';
import { BrassSlideInput } from './BrassSlideInput';
import { ClefEntryInput } from './ClefEntryInput';
import { useCompositionFormSession } from './CompositionFormSessionContext';
import { ConnectorInput } from './ConnectorInput';
import { isConnectableSelection, isTieEndpoint } from './connectorsHelpers';
import { crossStaffArpeggioCandidate } from './crossStaffArpeggioHelpers';
import { CrossStaffArpeggioInput } from './CrossStaffArpeggioInput';
import { CrossStaffBeamInput } from './CrossStaffBeamInput';
import { canShareDynamic, sharedStemCandidate } from './crossStaffHelpers';
import { DockedTabPanel } from './DockedTabPanel';
import { EntryEditInput } from './EntryEditInput';
import { flattenEntryOrder } from './entryLocationHelpers';
import { GraceInput } from './GraceInput';
import { GuitarNoteEditInput } from './GuitarNoteInput';
import { MeasureBasicInput } from './MeasureBasicInput';
import {
  availableForDuration,
  fittingDurations,
  remainingDuration,
  staffOfEntryId,
} from './measureCapacityHelpers';
import { NoteheadInput } from './NoteheadInput';
import { isOctaveSpanMember, octaveSpanCandidate } from './octaveHelpers';
import { OctaveInput } from './OctaveInput';
import {
  phraseSlurCandidate,
  phraseSlurMemberIds,
  selectedPhraseSlurId,
} from './phraseSlurHelpers';
import { PhraseSlurInput } from './PhraseSlurInput';
import { RepeatInput } from './RepeatInput';
import { SharedStemInput } from './SharedStemInput';
import { StaffGroupInput } from './StaffGroupInput';
import { StaffInput } from './StaffInput';
import { CrossStaffTremoloInput, TremoloGroupInput } from './TremoloGroupInput';
import { TremoloInput } from './TremoloInput';
import {
  crossStaffTremoloCandidate,
  tremoloCandidate,
} from './tremolosHelpers';
import { TrillInput } from './TrillInput';
import { TupletInput } from './TupletInput';
import { crossStaffTupletCandidate, tupletCandidate } from './tupletsHelpers';
import type { CompositionFormValues } from './types';
import {
  isSingleEntrySelection,
  rhythmLineIdOf,
  staffStreamIds,
} from './types';
import {
  useCompositionStructure,
  useMeasureKeys,
  useMeasureTimeSignatures,
} from './useCompositionStructure';
import { staffEntryIds } from './voiceHelpers';
import { WindsBreathInput } from './WindsBreathInput';
import { WindsFingeringInput } from './WindsFingeringInput';
import { isBreathUnderSlur } from './windsHelpers';
import { WindsPitchInput } from './WindsPitchInput';
import { WindsTechniqueInput } from './WindsTechniqueInput';

interface MeasureInputProps {
  measureId: string;
}

export function MeasureInput({ measureId }: MeasureInputProps) {
  const { watch } = useFormContext<CompositionFormValues>();
  const measure = watch(`measuresById.${measureId}`);
  const { session, selectMeasure, registerMeasureRef, setConnector } =
    useCompositionFormSession();
  const structure = useCompositionStructure();
  const timeSignature =
    useMeasureTimeSignatures().get(measureId) ?? structure.timeSig;
  const measureKey = useMeasureKeys().get(measureId);

  const isMeasureSelected = session.selection.measureIds.includes(measureId);
  // Overfull is checked per voice: each voice has its own capacity budget
  // (measureCapacityHelpers.ts).
  const isOverfull = measure.staffIds.some((sid) => {
    const staff = structure.stavesById[sid];
    return (staff ? staffStreamIds(staff) : []).some(
      (voiceId) =>
        remainingDuration(
          staff.voicesById[voiceId].entryIds.map(
            (id) => structure.entriesById[id]
          ),
          timeSignature,
          structure
        ) < -1e-9
    );
  });

  const selectedStaffIdsInMeasure = measure.staffIds.filter((id) =>
    session.selection.staffIds.includes(id)
  );
  const isGroupableSelection =
    selectedStaffIdsInMeasure.length === session.selection.staffIds.length &&
    selectedStaffIdsInMeasure.length >= 2;

  // A tie/slur editor is shown by the measure that holds the selection's start
  // endpoint, so a cross-barline selection gets exactly one panel.
  const selectionEndpoints = isConnectableSelection(
    session.selection,
    structure
  );
  const connectorEndpoints =
    selectionEndpoints &&
    measure.staffIds.some((sid) => {
      const staff = structure.stavesById[sid];
      return (
        staff !== undefined &&
        staffEntryIds(staff).includes(selectionEndpoints.startEntryId)
      );
    })
      ? selectionEndpoints
      : null;

  // The edit panel shows for a lone selected entry, mounted by the measure that
  // actually contains it (mirrors how the connector panel binds to its start).
  const selectedEntryId = isSingleEntrySelection(session.selection)
    ? session.selection.entryIds[0]
    : null;
  const editableEntry =
    selectedEntryId &&
    measure.staffIds.some((sid) => {
      const staff = structure.stavesById[sid];
      return (
        staff !== undefined && staffEntryIds(staff).includes(selectedEntryId)
      );
    })
      ? structure.entriesById[selectedEntryId]
      : null;
  // For the "Move to Voice" control — which staff/voice the editable entry
  // currently lives in (entry ids are globally unique, so a plain global
  // lookup is fine; no need to re-derive this measure-scoped).
  const editableEntryVoiceContext = editableEntry
    ? staffOfEntryId(structure, editableEntry.id)
    : null;

  // A drum staff takes none of the pitch-only notation, and a rhythm line's
  // note only its rhythm, connectors, signs, notehead, size, text above and
  // articulation.
  const isDrum = editableEntryVoiceContext?.staff.type === 'percussion';
  const isRhythmLine =
    editableEntryVoiceContext !== null &&
    editableEntryVoiceContext.voiceId ===
      rhythmLineIdOf(editableEntryVoiceContext.staff);
  const isDrumEntry = (entryId: string) =>
    staffOfEntryId(structure, entryId)?.staff.type === 'percussion';

  // A tuplet groups entries within one staff — offered by the measure holding
  // that staff.
  const tupletTarget = tupletCandidate(session.selection, structure);
  const crossStaffTupletTarget = crossStaffTupletCandidate(
    session.selection,
    structure
  );
  const tremoloTarget = tremoloCandidate(session.selection, structure);
  const crossStaffTremoloTarget = crossStaffTremoloCandidate(
    session.selection,
    structure
  );
  const arpeggioTarget = arpeggioCandidate(session.selection, structure);
  const showTuplet =
    (tupletTarget !== null &&
      measure.staffIds.includes(tupletTarget.staffId)) ||
    crossStaffTupletTarget?.measureId === measureId;

  // An octave line can cross barlines — offered by the measure holding its
  // start, like the connector panel.
  const octaveRange = octaveSpanCandidate(session.selection, structure);
  const showOctave =
    octaveRange !== null &&
    !isDrumEntry(octaveRange.startEntryId) &&
    measure.staffIds.some((sid) => {
      const staff = structure.stavesById[sid];
      return (
        staff !== undefined &&
        staffEntryIds(staff).includes(octaveRange.startEntryId)
      );
    });

  const beamCandidate = beamGroupCandidate(session.selection, structure);
  const showCrossStaffBeam = beamCandidate?.measureId === measureId;
  const measureHoldsEntry = (entryId: string) =>
    measure.staffIds.some((sid) => {
      const staff = structure.stavesById[sid];
      return staff !== undefined && staffEntryIds(staff).includes(entryId);
    });

  // A phrase slur crosses staves and barlines — offered by the measure
  // holding its first selected note (or, to remove an existing phrase, its
  // first selected member).
  const phraseCandidate = phraseSlurCandidate(session.selection, structure);
  const existingPhraseId = selectedPhraseSlurId(session.selection, structure);
  const phraseAnchorId =
    phraseCandidate?.startEntryId ??
    (existingPhraseId
      ? session.selection.entryIds.find((id) =>
          phraseSlurMemberIds(structure, existingPhraseId).includes(id)
        )
      : undefined);
  const showPhraseSlur =
    phraseAnchorId !== undefined && measureHoldsEntry(phraseAnchorId);

  const sharedStemPair = sharedStemCandidate(session.selection, structure);
  const showSharedStem = sharedStemPair?.measureId === measureId;

  const crossStaffArpeggioPair = crossStaffArpeggioCandidate(
    session.selection,
    structure
  );
  const showCrossStaffArpeggio =
    crossStaffArpeggioPair?.measureId === measureId;

  const tabs = [];
  if (isMeasureSelected) {
    tabs.push({
      label: 'Measure',
      content: (
        <MeasureBasicInput
          measureId={measureId}
          measure={measure}
          timeSignature={timeSignature}
          isFirstMeasure={structure.measureOrder[0] === measureId}
        />
      ),
    });
    tabs.push({
      label: 'Repeats',
      content: (
        <RepeatInput
          measureId={measureId}
          measure={measure}
          structure={structure}
        />
      ),
    });
  }
  if (isGroupableSelection) {
    tabs.push({
      label: 'Group Staves',
      content: (
        <StaffGroupInput
          measureId={measureId}
          staffIds={selectedStaffIdsInMeasure}
        />
      ),
    });
  }
  if (showCrossStaffBeam && beamCandidate) {
    tabs.push({
      label: 'Cross-staff Beam',
      content: (
        <CrossStaffBeamInput candidate={beamCandidate} structure={structure} />
      ),
    });
  }
  if (showPhraseSlur) {
    tabs.push({
      label: 'Phrase Slur',
      content: (
        <PhraseSlurInput
          candidate={phraseCandidate}
          existingSlurGroupId={existingPhraseId}
        />
      ),
    });
  }
  if (
    showCrossStaffArpeggio &&
    crossStaffArpeggioPair &&
    !session.selection.entryIds.some(isDrumEntry)
  ) {
    tabs.push({
      label: 'Cross-staff Arpeggio',
      content: (
        <CrossStaffArpeggioInput
          pair={crossStaffArpeggioPair}
          structure={structure}
        />
      ),
    });
  }
  if (showSharedStem && sharedStemPair) {
    tabs.push({
      label: 'Shared Stem',
      content: <SharedStemInput pair={sharedStemPair} structure={structure} />,
    });
  }
  if (connectorEndpoints) {
    tabs.push({
      label: 'Connections',
      content: (
        <ConnectorInput
          endpoints={connectorEndpoints}
          selectionEntryCount={session.selection.entryIds.length}
          structure={structure}
          onSetConnector={setConnector}
        />
      ),
    });
  }
  if (editableEntry?.type === 'clef') {
    tabs.push({
      label: 'Clef',
      content: <ClefEntryInput entry={editableEntry} />,
    });
  } else if (editableEntry?.type === 'guitar-note') {
    tabs.push({
      label: 'Edit',
      content: (
        <GuitarNoteEditInput
          entry={editableEntry}
          durationOptions={fittingDurations(
            availableForDuration(structure, timeSignature, editableEntry.id),
            editableEntry.duration
          )}
        />
      ),
    });
  } else if (editableEntry?.type === 'barline') {
    tabs.push({
      label: 'Barline',
      content: <BarlineEntryInput entry={editableEntry} />,
    });
  } else if (editableEntry) {
    tabs.push({
      label: 'Edit',
      content: (
        <EntryEditInput
          entry={editableEntry}
          durationOptions={fittingDurations(
            availableForDuration(structure, timeSignature, editableEntry.id),
            editableEntry.duration
          )}
          staffId={editableEntryVoiceContext?.staff.id ?? null}
          voiceOrder={editableEntryVoiceContext?.staff.voiceOrder ?? []}
          currentVoiceId={editableEntryVoiceContext?.voiceId ?? null}
          canShareDynamic={canShareDynamic(structure, editableEntry.id)}
          canTakeLoco={!isOctaveSpanMember(structure, editableEntry.id)}
          isTieEndpoint={isTieEndpoint(structure, editableEntry.id)}
          isDrum={isDrum}
          isRhythmLine={isRhythmLine}
        />
      ),
    });
    const isBreathUnderSlurHere = isBreathUnderSlur(
      structure,
      editableEntry.id,
      flattenEntryOrder(structure)
    );
    if (editableEntry.type !== 'rest') {
      const pitchOnly = <T,>(tab: T): T[] =>
        isDrum || isRhythmLine ? [] : [tab];
      const notOnRhythmLine = <T,>(tab: T): T[] => (isRhythmLine ? [] : [tab]);
      tabs.push(
        ...pitchOnly({
          label: 'Grace',
          content: <GraceInput entry={editableEntry} />,
        }),
        {
          label: 'Notehead',
          content: <NoteheadInput entry={editableEntry} isDrum={isDrum} />,
        },
        ...notOnRhythmLine({
          label: 'Tremolo',
          content: <TremoloInput entry={editableEntry} />,
        }),
        ...pitchOnly({
          label: 'Trill',
          content: <TrillInput entry={editableEntry} />,
        }),
        ...pitchOnly({
          label: 'Arpeggio',
          content: <ArpeggioInput entry={editableEntry} />,
        }),
        ...notOnRhythmLine({
          label: 'Winds: Breath',
          content: (
            <WindsBreathInput
              entry={editableEntry}
              isUnderSlur={isBreathUnderSlurHere}
              isDrum={isDrum}
            />
          ),
        }),
        ...pitchOnly({
          label: 'Winds: Pitch',
          content: <WindsPitchInput entry={editableEntry} />,
        })
      );
    }
    tabs.push({
      label: 'Winds: Technique',
      content: (
        <WindsTechniqueInput
          entry={editableEntry}
          isDrum={isDrum}
          isRhythmLine={isRhythmLine}
        />
      ),
    });
    if (editableEntry.type !== 'rest') {
      tabs.push({
        label: 'Winds: Fingering',
        content: (
          <WindsFingeringInput
            entry={editableEntry}
            isDrum={isDrum}
            isRhythmLine={isRhythmLine}
          />
        ),
      });
      if (!isDrum && !isRhythmLine) {
        tabs.push({
          label: 'Brass: Slides',
          content: <BrassSlideInput entry={editableEntry} />,
        });
      }
    }
  }
  if (showOctave && octaveRange) {
    tabs.push({
      label: 'Octave',
      content: <OctaveInput range={octaveRange} structure={structure} />,
    });
  }
  if (tremoloTarget && measure.staffIds.includes(tremoloTarget.staffId)) {
    tabs.push({
      label: 'Tremolo Group',
      content: (
        <TremoloGroupInput candidate={tremoloTarget} structure={structure} />
      ),
    });
  }
  if (crossStaffTremoloTarget?.measureId === measureId) {
    tabs.push({
      label: 'Cross-staff Tremolo',
      content: (
        <CrossStaffTremoloInput
          candidate={crossStaffTremoloTarget}
          structure={structure}
        />
      ),
    });
  }
  if (
    arpeggioTarget &&
    measure.staffIds.includes(arpeggioTarget.staffId) &&
    structure.stavesById[arpeggioTarget.staffId].type !== 'percussion'
  ) {
    tabs.push({
      label: 'Written-out Arpeggio',
      content: (
        <ArpeggioRunInput candidate={arpeggioTarget} structure={structure} />
      ),
    });
  }
  if (showTuplet) {
    tabs.push({
      label: 'Tuplet',
      content: <TupletInput structure={structure} />,
    });
  }

  return (
    <music-measure
      ref={(el: HTMLElement | null) => registerMeasureRef(measureId, el)}
      key-sig={measureKey?.keySig}
      mode={measureKey?.mode}
      repeat-start={measure.repeatStart || undefined}
      barline={measure.barline ?? undefined}
      ending={measure.ending?.join(',')}
      ending-label={measure.endingLabel ?? undefined}
      className={`cursor-pointer rounded transition-shadow ${
        isMeasureSelected ? 'rainbow-selected' : ''
      } ${isOverfull ? 'outline-2 outline-danger' : ''}`}
      onClick={() => selectMeasure(measureId)}
    >
      {isOverfull && (
        <div className="text-danger text-xs px-2 pt-1 select-none">
          More notes than fit this time signature — trailing notes are hidden.
        </div>
      )}
      {measure.staffIds.length === 0 && (
        <div className="text-fg-subtle text-sm px-3 py-4 select-none">
          Tap or click here and use the dropdown to add a staff
        </div>
      )}
      {measure.staffIds.map((staffId) => (
        <StaffInput
          key={staffId}
          staffId={staffId}
          measureId={measureId}
          timeSignature={timeSignature}
        />
      ))}
      {tabs.length > 0 && <DockedTabPanel tabs={tabs} />}
    </music-measure>
  );
}
