import { Button, Select } from '@/design-system';
import type { Mode, Note } from '@one-step-at-a-time/web-components';
import { useFormContext } from 'react-hook-form';
import { useCompositionFormSession } from './CompositionFormSessionContext';
import { fieldLabelClass } from './formLabelHelpers';
import { type MeasureKey, setMeasureKey } from './keySignaturesHelpers';
import type { CompositionFormValues, NormalizedMeasure } from './types';
import { KEY_SIGNATURE_OPTIONS, MODE_OPTIONS } from './types';
import { useMeasureKeys } from './useCompositionStructure';

// Key control for a selected measure. Measure 1's key is the composition's own,
// so editing it writes the root fields.
export function MeasureKeyInput({
  measureId,
  measure,
  isFirstMeasure,
}: {
  measureId: string;
  measure: NormalizedMeasure;
  isFirstMeasure: boolean;
}) {
  const { watch, setValue } = useFormContext<CompositionFormValues>();
  const { editStructure } = useCompositionFormSession();
  const initial: MeasureKey = { keySig: watch('keySig'), mode: watch('mode') };
  const key = useMeasureKeys().get(measureId) ?? initial;

  const change = (next: MeasureKey | null) => {
    if (isFirstMeasure) {
      if (next) {
        setValue('keySig', next.keySig);
        setValue('mode', next.mode);
      }
      return;
    }
    editStructure((s) => setMeasureKey(s, measureId, initial, next));
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <span className={fieldLabelClass}>Key from this measure</span>
        <div className="flex gap-1.5">
          <Select
            aria-label="Key from this measure"
            value={key.keySig}
            onChange={(e) => change({ ...key, keySig: e.target.value as Note })}
          >
            {KEY_SIGNATURE_OPTIONS.map((note) => (
              <option key={note} value={note}>
                {note}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Mode from this measure"
            value={key.mode}
            onChange={(e) => change({ ...key, mode: e.target.value as Mode })}
          >
            {MODE_OPTIONS.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </Select>
        </div>
      </div>
      {!isFirstMeasure && (measure.keySig || measure.mode) && (
        <Button type="button" variant="secondary" onClick={() => change(null)}>
          Same key as previous measure
        </Button>
      )}
    </div>
  );
}
