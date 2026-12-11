import { motion } from 'motion/react';
import { useReducer, useRef, useState } from 'react';
import { initialTransferAttempt, transitionTransfer } from '../lesson/transfer';
import { groupOptions, switchOptions } from '../lesson/transfer-content';
import type { TransferEvent } from '../lesson/transfer-types';
import {
  groupEvidence, groupQuestion, groupResultHeading, switchEvidence, switchQuestion, transferIntro,
} from './content/transfer';

type PendingSelection = Exclude<TransferEvent, { kind: 'retry' }>;

export function RouteTransfer({ readingMode, animate, onNext, onRevisit }: {
  readingMode: boolean;
  animate: boolean;
  onNext: () => void;
  onRevisit: () => void;
}) {
  const [attempt, dispatch] = useReducer(transitionTransfer, initialTransferAttempt);
  const [pending, setPending] = useState<PendingSelection | null>(null);
  const question = useRef<HTMLLegendElement>(null);
  const groupResult = useRef<HTMLHeadingElement>(null);
  const switchResult = useRef<HTMLHeadingElement>(null);
  const submittedReason = attempt.kind === 'awaiting-reason' ? null : attempt.reason;
  const submittedAnswer = attempt.kind === 'complete' ? attempt.switchAnswer : null;
  const pendingReason = pending?.kind === 'submit-reason' ? pending : null;
  const pendingAnswer = pending?.kind === 'submit-switch-answer' ? pending : null;
  const groupFeedback = groupOptions.find(option => option.id === submittedReason)?.feedback;
  const switchFeedback = switchOptions.find(option => option.id === submittedAnswer)?.feedback;
  const showShortcutHandoff = readingMode || attempt.kind === 'complete';
  const reveal = animate ? { opacity: 0, y: 6 } : false;

  function retry() {
    dispatch({ kind: 'retry' });
    setPending(null);
    requestAnimationFrame(() => question.current?.focus());
  }

  return (
    <>
      {transferIntro}
      <form onSubmit={event => {
        event.preventDefault();
        if (pendingReason === null || attempt.kind !== 'awaiting-reason') return;
        dispatch(pendingReason);
        setPending(null);
        requestAnimationFrame(() => groupResult.current?.focus());
      }}>
        <fieldset disabled={submittedReason !== null}>
          <legend ref={question} tabIndex={-1}>{groupQuestion}</legend>
          {groupOptions.map(({ id, label }) => (
            <label className="choice" key={id}>
              <input
                type="radio"
                name="group-reason"
                value={id}
                checked={(submittedReason ?? pendingReason?.reason) === id}
                onChange={() => setPending({ kind: 'submit-reason', reason: id })}
              />
              {label}
            </label>
          ))}
        </fieldset>
        {submittedReason === null ? <button disabled={pendingReason === null}>Check the group move</button> : null}
      </form>
      {submittedReason !== null || readingMode ? (
        <>
          <motion.div className="route-result" initial={reveal} animate={{ opacity: 1, y: 0 }}>
            <h3 ref={groupResult} tabIndex={-1}>{groupResultHeading}</h3>
            {groupFeedback !== undefined ? <p>{groupFeedback}</p> : null}
            {groupEvidence}
          </motion.div>
          <form onSubmit={event => {
            event.preventDefault();
            if (pendingAnswer === null || attempt.kind !== 'awaiting-switch-answer') return;
            dispatch(pendingAnswer);
            setPending(null);
            requestAnimationFrame(() => switchResult.current?.focus());
          }}>
            <fieldset disabled={attempt.kind !== 'awaiting-switch-answer'}>
              <legend>{switchQuestion}</legend>
              {switchOptions.map(({ id, label }) => (
                <label className="choice" key={id}>
                  <input
                    type="radio"
                    name="switch-answer"
                    value={id}
                    checked={(submittedAnswer ?? pendingAnswer?.answer) === id}
                    onChange={() => setPending({ kind: 'submit-switch-answer', answer: id })}
                  />
                  {label}
                </label>
              ))}
            </fieldset>
            {attempt.kind === 'awaiting-switch-answer' ? (
              <button disabled={pendingAnswer === null}>Check the individual switch</button>
            ) : null}
          </form>
        </>
      ) : null}
      {submittedAnswer !== null || readingMode ? (
        <motion.div className="route-result" initial={reveal} animate={{ opacity: 1, y: 0 }}>
          <h3 ref={switchResult} tabIndex={-1}>One traveler can still save time</h3>
          {switchFeedback !== undefined ? <p>{switchFeedback}</p> : null}
          {switchEvidence}
        </motion.div>
      ) : null}
      {submittedReason !== null ? <button className="secondary return-action" onClick={retry}>Retry transfer</button> : null}
      <div className="actions">
        <button className={showShortcutHandoff ? 'chapter-next' : 'secondary'} onClick={onNext}>
          {showShortcutHandoff ? 'Try a shortcut' : 'Skip to the shortcut'}
        </button>
        <button className="text-button return-action" onClick={onRevisit}>Revisit the group move</button>
      </div>
    </>
  );
}
