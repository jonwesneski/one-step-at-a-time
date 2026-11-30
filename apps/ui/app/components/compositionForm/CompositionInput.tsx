import { Button } from '@/design-system';
import { useUndoRedo } from '@/hooks/useUndoRedo';
import '@one-step-at-a-time/web-components';
import type {
  StaffGroupType,
  TimeSignature,
  TupletRatio,
} from '@one-step-at-a-time/web-components';
import { useCallback, useEffect } from 'react';
import {
  FormProvider,
  useForm,
  useFormContext,
  useWatch,
} from 'react-hook-form';
import { BasicInfoInput } from './BasicInfoInput';
import {
  CompositionFormSessionProvider,
  useCompositionFormSession,
} from './CompositionFormSessionContext';
import {
  connectorBetween,
  removeConnector,
  upsertConnector,
} from './connectorsHelpers';
import { applyEntryUpdate } from './entryEditsHelpers';
import { sanitizeEntryMarkings } from './markingsHelpers';
import { MeasureInput } from './MeasureInput';
import { pruneInvalidNotationLinks } from './notationLinksHelpers';
import { rebar } from './rebarHelpers';
import {
  moveEntryInVoice,
  moveEntryToVoice as moveEntryToVoiceInStructure,
} from './reorderHelpers';
import { SelectionCanvas } from './SelectionCanvas';
import { findGroupMembers } from './staffGroupsHelpers';
import type { NewStaff } from './staffSettingsHelpers';
import { staffSettingsOf } from './staffSettingsHelpers';
import { TimeSignatureChangeDialog } from './TimeSignatureChangeDialog';
import { setTuplet as setTupletInStructure } from './tupletsHelpers';
import type {
  CompositionFormValues,
  CompositionStructure,
  ConnectorKind,
  DraftMusicEntry,
  MusicEntry,
  NormalizedStaff,
} from './types';
import { isSelectionEmpty } from './types';
import {
  addVoiceToStaff,
  createDefaultVoice,
  removeVoiceFromStaff,
} from './voiceHelpers';

const firstMeasureId = crypto.randomUUID();

const REBAR_VOICE_COUNT_REASON =
  'Could not rewrite the music for this time signature — a staff has a different number of voices across the affected measures. No change was made.';

function isEditableTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable)
  );
}

function CompositionFormBody({
  undo,
  redo,
  canUndo,
  canRedo,
}: {
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}) {
  const { control } = useFormContext<CompositionFormValues>();
  const keySig = useWatch({ control, name: 'keySig' });
  const timeSig = useWatch({ control, name: 'timeSig' });
  const mode = useWatch({ control, name: 'mode' });
  const measureNumbers = useWatch({ control, name: 'measureNumbers' });
  const maxWidth = useWatch({ control, name: 'maxWidth' });
  const doubleBarBeforeRepeat = useWatch({
    control,
    name: 'doubleBarBeforeRepeat',
  });
  const endingNumbering = useWatch({ control, name: 'endingNumbering' });
  const measureOrder = useWatch({ control, name: 'measureOrder' });
  const measuresById = useWatch({ control, name: 'measuresById' });
  const lastMeasureStaffCount =
    measuresById[measureOrder[measureOrder.length - 1]]?.staffIds.length ?? 0;

  const { session, deleteSelected, addMeasure } = useCompositionFormSession();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      if (mod && !e.shiftKey && key === 'z') {
        e.preventDefault();
        undo();
        return;
      }
      if (mod && ((e.shiftKey && key === 'z') || key === 'y')) {
        e.preventDefault();
        redo();
        return;
      }
      if (
        (e.key === 'Backspace' || e.key === 'Delete') &&
        !isEditableTarget(e.target) &&
        !isSelectionEmpty(session.selection)
      ) {
        e.preventDefault();
        deleteSelected();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo, deleteSelected, session.selection]);

  // The docked editor panel covers the bottom of the window while anything
  // is selected; this lets the last row of the score scroll above it.
  const dockPadding = isSelectionEmpty(session.selection)
    ? ''
    : 'pb-[25vh] md:pb-[40vh]';

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="p-3 bg-surface rounded border border-line shadow-sm">
        <BasicInfoInput />
      </div>

      <div className="flex gap-2">
        <Button onClick={undo} disabled={!canUndo}>
          Undo
        </Button>
        <Button onClick={redo} disabled={!canRedo}>
          Redo
        </Button>
        <Button
          onClick={deleteSelected}
          disabled={isSelectionEmpty(session.selection)}
        >
          Delete Selected
        </Button>
      </div>

      <SelectionCanvas className={dockPadding}>
        <music-composition
          key-sig={keySig}
          mode={mode}
          time={timeSig}
          measure-numbers={measureNumbers}
          max-width={maxWidth ?? undefined}
          double-bar-before-repeat={doubleBarBeforeRepeat || undefined}
          ending-numbering={endingNumbering}
        >
          {measureOrder.map((measureId) => (
            <MeasureInput key={measureId} measureId={measureId} />
          ))}
          <Button
            className="place-self-center ml-2"
            disabled={measureOrder.length > 0 && lastMeasureStaffCount === 0}
            onClick={addMeasure}
          >
            Add Measure
          </Button>
        </music-composition>
      </SelectionCanvas>

      <TimeSignatureChangeDialog />
    </div>
  );
}

export function CompositionInput() {
  const methods = useForm<CompositionFormValues>({
    defaultValues: {
      title: '',
      keySig: 'C',
      mode: 'major',
      measureNumbers: 'none',
      maxWidth: null,
      doubleBarBeforeRepeat: false,
      endingNumbering: 'consecutive',
      timeSig: '4/4',
      measureOrder: [firstMeasureId],
      measuresById: { [firstMeasureId]: { id: firstMeasureId, staffIds: [] } },
      stavesById: {},
      entriesById: {},
      connectorsById: {},
      connectorOrder: [],
      tupletsById: {},
      octaveSpansById: {},
      tremolosById: {},
      arpeggiosById: {},
    },
  });

  const getStructure = useCallback(
    (): CompositionStructure => ({
      timeSig: methods.getValues('timeSig'),
      measureOrder: methods.getValues('measureOrder'),
      measuresById: methods.getValues('measuresById'),
      stavesById: methods.getValues('stavesById'),
      entriesById: methods.getValues('entriesById'),
      connectorsById: methods.getValues('connectorsById'),
      connectorOrder: methods.getValues('connectorOrder'),
      tupletsById: methods.getValues('tupletsById'),
      octaveSpansById: methods.getValues('octaveSpansById'),
      tremolosById: methods.getValues('tremolosById'),
      arpeggiosById: methods.getValues('arpeggiosById'),
    }),
    [methods]
  );

  const setStructure = useCallback(
    (s: CompositionStructure) => {
      methods.setValue('timeSig', s.timeSig);
      methods.setValue('measureOrder', s.measureOrder);
      methods.setValue('measuresById', s.measuresById);
      methods.setValue('stavesById', s.stavesById);
      methods.setValue('entriesById', s.entriesById);
      methods.setValue('connectorsById', s.connectorsById);
      methods.setValue('connectorOrder', s.connectorOrder);
      methods.setValue('tupletsById', s.tupletsById);
      methods.setValue('octaveSpansById', s.octaveSpansById);
      methods.setValue('tremolosById', s.tremolosById);
      methods.setValue('arpeggiosById', s.arpeggiosById);
    },
    [methods]
  );

  const { record, undo, redo, canUndo, canRedo } = useUndoRedo(
    getStructure,
    setStructure
  );

  function addMeasure() {
    const s = getStructure();
    const newId = crypto.randomUUID();
    const lastMeasure =
      s.measuresById[s.measureOrder[s.measureOrder.length - 1]];
    if (!lastMeasure) {
      record({
        ...s,
        measureOrder: [...s.measureOrder, newId],
        measuresById: {
          ...s.measuresById,
          [newId]: { id: newId, staffIds: [] },
        },
      });
      return;
    }
    // Copying the staff structure from the last measure — same voice count,
    // each voice starts empty (never the previous measure's own entries).
    const newStaffEntries = lastMeasure.staffIds.map((sid) => {
      const newSid = crypto.randomUUID();
      const srcStaff = s.stavesById[sid];
      const emptyVoices = srcStaff.voiceOrder.map(() => createDefaultVoice());
      return {
        newSid,
        staff: {
          ...staffSettingsOf(srcStaff),
          id: newSid,
          voiceOrder: emptyVoices.map((v) => v.id),
          voicesById: Object.fromEntries(emptyVoices.map((v) => [v.id, v])),
        },
      };
    });
    record({
      ...s,
      measureOrder: [...s.measureOrder, newId],
      measuresById: {
        ...s.measuresById,
        [newId]: { id: newId, staffIds: newStaffEntries.map((x) => x.newSid) },
      },
      stavesById: {
        ...s.stavesById,
        ...Object.fromEntries(newStaffEntries.map((x) => [x.newSid, x.staff])),
      },
    });
  }

  function addStaff(measureId: string, newStaff: NewStaff) {
    const s = getStructure();
    const newSid = crypto.randomUUID();
    const voice = createDefaultVoice();
    record({
      ...s,
      measuresById: {
        ...s.measuresById,
        [measureId]: {
          ...s.measuresById[measureId],
          staffIds: [...s.measuresById[measureId].staffIds, newSid],
        },
      },
      stavesById: {
        ...s.stavesById,
        [newSid]: {
          ...newStaff,
          id: newSid,
          voiceOrder: [voice.id],
          voicesById: { [voice.id]: voice },
          group: null,
          groupId: null,
        } satisfies NormalizedStaff,
      },
    });
  }

  function setStaffGroup(
    measureId: string,
    staffIds: string[],
    groupType: StaffGroupType | null
  ) {
    const s = getStructure();
    const measure = s.measuresById[measureId];

    // Clear group/groupId for any staff currently grouped with one of the
    // target staves, so reassigning a subset doesn't leave a stale partial
    // group behind.
    const idsToClear = new Set<string>();
    staffIds.forEach((id) => {
      findGroupMembers(measure.staffIds, s.stavesById, id).forEach((memberId) =>
        idsToClear.add(memberId)
      );
      idsToClear.add(id);
    });

    const stavesById = { ...s.stavesById };
    idsToClear.forEach((id) => {
      stavesById[id] = { ...stavesById[id], group: null, groupId: null };
    });

    if (groupType === 'grand') {
      // Implicit pairing: only the first (lowest-index) staff carries group="grand".
      const firstId = staffIds[0];
      stavesById[firstId] = {
        ...stavesById[firstId],
        group: 'grand',
        groupId: null,
      };
    } else if (groupType === 'bracket') {
      const newGroupId = crypto.randomUUID();
      staffIds.forEach((id) => {
        stavesById[id] = {
          ...stavesById[id],
          group: 'bracket',
          groupId: newGroupId,
        };
      });
    }

    record({ ...s, stavesById });
  }

  function addVoice(staffId: string) {
    record(addVoiceToStaff(getStructure(), staffId));
  }

  function removeVoice(staffId: string, voiceId: string) {
    record(removeVoiceFromStaff(getStructure(), staffId, voiceId));
  }

  function moveEntryToVoice(
    staffId: string,
    entryId: string,
    fromVoiceId: string,
    toVoiceId: string
  ) {
    const s = getStructure();
    const next = moveEntryToVoiceInStructure(
      s,
      staffId,
      entryId,
      fromVoiceId,
      toVoiceId
    );
    if (next !== s) {
      record(next);
    }
  }

  function addEntry(
    measureId: string,
    staffId: string,
    entry: DraftMusicEntry,
    voiceId?: string
  ) {
    const s = getStructure();
    const staff = s.stavesById[staffId];
    // A clef change or mid-bar barline is staff-wide but only ever authored in voice 1 (the
    // canonical timeline every other voice's position is judged against) —
    // enforced here regardless of which voice was passed in.
    const targetVoiceId =
      entry.type === 'clef' || entry.type === 'barline'
        ? staff.voiceOrder[0]
        : voiceId ?? staff.voiceOrder[0];
    const targetVoice = staff.voicesById[targetVoiceId];
    const newEid = crypto.randomUUID();
    record({
      ...s,
      stavesById: {
        ...s.stavesById,
        [staffId]: {
          ...staff,
          voicesById: {
            ...staff.voicesById,
            [targetVoiceId]: {
              ...targetVoice,
              entryIds: [...targetVoice.entryIds, newEid],
            },
          },
        },
      },
      entriesById: {
        ...s.entriesById,
        [newEid]: { ...entry, id: newEid },
      },
    });
  }

  function updateEntry(entry: MusicEntry) {
    const s = getStructure();
    const next = applyEntryUpdate(s, entry);
    if (next !== s) {
      record(next);
    }
  }

  function reorderEntry(
    staffId: string,
    voiceId: string,
    entryId: string,
    toIndex: number
  ) {
    const s = getStructure();
    const next = moveEntryInVoice(s, staffId, voiceId, entryId, toIndex);
    if (next !== s) {
      record(next);
    }
  }

  // `family` scopes a clear (kind === null) to just tie/slur or just hairpins,
  // so removing the slur over a pair leaves its crescendo alone.
  function setConnector(
    startEntryId: string,
    endEntryId: string,
    kind: ConnectorKind | null,
    family: ConnectorKind[]
  ) {
    const s = getStructure();
    if (kind === null) {
      const existing = connectorBetween(s, startEntryId, endEntryId, family);
      if (!existing) {
        return;
      }
      record(removeConnector(s, existing.id));
      return;
    }
    record(
      sanitizeEntryMarkings(upsertConnector(s, startEntryId, endEntryId, kind))
    );
  }

  function setTuplet(entryIds: string[], ratio: TupletRatio | null) {
    record(
      pruneInvalidNotationLinks(
        setTupletInStructure(getStructure(), entryIds, ratio)
      )
    );
  }

  // A time signature change either re-bars the affected region (`rewrite`) — one
  // undo step covering the whole reflow — or applies "signature only", leaving
  // the notes as they are (now-overfull measures are flagged in the editor,
  // nothing is lost).
  function setCompositionTimeSignature(
    timeSig: TimeSignature,
    rewrite: boolean
  ) {
    const s = getStructure();
    const withTimeSignature = { ...s, timeSig };
    if (!rewrite) {
      record(withTimeSignature);
      return;
    }
    const { structure, rebarred, reason } = rebar(withTimeSignature, 0);
    if (!rebarred) {
      window.alert(reason ?? REBAR_VOICE_COUNT_REASON);
      return;
    }
    record(structure);
  }

  function setMeasureTimeSignature(
    measureId: string,
    timeSig: TimeSignature | null,
    rewrite: boolean
  ) {
    const s = getStructure();
    const measure = s.measuresById[measureId];
    if (!measure) {
      return;
    }
    const withTimeSignature: CompositionStructure = {
      ...s,
      measuresById: {
        ...s.measuresById,
        [measureId]: { ...measure, time: timeSig },
      },
    };
    if (!rewrite) {
      record(withTimeSignature);
      return;
    }
    const measureIndex = s.measureOrder.indexOf(measureId);
    const { structure, rebarred, reason } = rebar(
      withTimeSignature,
      measureIndex
    );
    if (!rebarred) {
      window.alert(reason ?? REBAR_VOICE_COUNT_REASON);
      return;
    }
    record(structure);
  }

  return (
    <CompositionFormSessionProvider
      getStructure={getStructure}
      recordStructure={record}
      onAddMeasure={addMeasure}
      onAddStaff={addStaff}
      onSetStaffGroup={setStaffGroup}
      onAddVoice={addVoice}
      onRemoveVoice={removeVoice}
      onMoveEntryToVoice={moveEntryToVoice}
      onAddEntry={addEntry}
      onUpdateEntry={updateEntry}
      onReorderEntry={reorderEntry}
      onSetConnector={setConnector}
      onSetTuplet={setTuplet}
      onSetCompositionTimeSignature={setCompositionTimeSignature}
      onSetMeasureTimeSignature={setMeasureTimeSignature}
    >
      <FormProvider {...methods}>
        <CompositionFormBody
          undo={undo}
          redo={redo}
          canUndo={canUndo}
          canRedo={canRedo}
        />
      </FormProvider>
    </CompositionFormSessionProvider>
  );
}
