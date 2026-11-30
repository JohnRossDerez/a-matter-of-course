import type { FormEvent } from 'react';
import { DIRECTION_LABELS } from '../lesson/transfer-content';
import type { TransferDraft } from '../lesson/transfer-types';
import { TRANSFER_DIRECTIONS } from './config';
import { TRANSFER_COPY, TRANSFER_SUBJECTS } from './content/transfer';
import type { LessonDispatch } from './types';

export function TransferAssessmentForm({
  draft,
  open,
  complete,
  canSubmit,
  dispatch,
}: Readonly<{
  draft: TransferDraft;
  open: boolean;
  complete: boolean;
  canSubmit: boolean;
  dispatch: LessonDispatch;
}>) {
  const copy = TRANSFER_COPY.assessment;
  let prerequisite: string = copy.choose;
  if (complete) {
    prerequisite = copy.saved;
  } else if (!open) {
    prerequisite = copy.prerequisite;
  }

  function submitDirections(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    dispatch({ kind: 'TransferSubmitted' });
  }

  return (
    <form onSubmit={submitDirections}>
      {TRANSFER_SUBJECTS.map(({ key: subject, question }) => (
        <fieldset key={subject} disabled={!open}>
          <legend>{question}</legend>
          <div className="direction-choices">
            {TRANSFER_DIRECTIONS.map(direction => (
              <label className="choice" key={direction}>
                <input
                  type="radio"
                  name={`transfer-${subject}`}
                  checked={draft[subject] === direction}
                  onChange={() => dispatch({ kind: 'TransferDirectionChosen', subject, direction })}
                />
                {DIRECTION_LABELS[direction]}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <p className="note" id="transfer-prerequisite">{prerequisite}</p>
      <button type="submit" disabled={!canSubmit} aria-describedby="transfer-prerequisite">
        {copy.submit}
      </button>
    </form>
  );
}
