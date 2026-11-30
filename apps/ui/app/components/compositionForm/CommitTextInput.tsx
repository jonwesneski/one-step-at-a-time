import { TextInput } from '@/design-system';
import { useEffect, useState } from 'react';
import { fieldLabelClass } from './formLabelHelpers';

// A labelled text field that commits on blur or Enter, so typing is one undo
// step and the score never renders a half-typed value. A value `validate`
// rejects stays in the field with its reason.
export function CommitTextInput({
  label,
  value,
  onCommit,
  placeholder,
  hint,
  validate,
}: {
  label: string;
  value: string | null | undefined;
  onCommit: (value: string | null) => void;
  placeholder?: string;
  hint?: string;
  validate?: (value: string) => string | null;
}) {
  const [draft, setDraft] = useState(value ?? '');
  useEffect(() => setDraft(value ?? ''), [value]);
  const trimmed = draft.trim();
  const problem = trimmed && validate ? validate(trimmed) : null;
  const commit = () => {
    if (!problem && trimmed !== (value ?? '')) {
      onCommit(trimmed || null);
    }
  };

  return (
    <label className="flex flex-col gap-0.5">
      <span className={fieldLabelClass}>{label}</span>
      <TextInput
        type="text"
        placeholder={placeholder}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            commit();
          }
        }}
      />
      {problem && <span className="text-xs text-danger">{problem}</span>}
      {hint && <span className="text-xs text-fg-subtle">{hint}</span>}
    </label>
  );
}
