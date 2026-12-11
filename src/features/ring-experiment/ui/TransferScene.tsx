import { getTransferDraft, getTransferFeedback } from '../lesson/lesson';
import type { LessonState } from '../lesson/types';
import { TRANSFER_COPY, openRoadHandoff, transferPrompt, transferTakeaway } from './content/transfer';
import { Feedback } from './Feedback';
import { RingFigure } from './RingFigure';
import { TransferAssessmentForm } from './TransferAssessmentForm';
import type { LessonDispatch, Navigate } from './types';

export function TransferScene({
  state,
  readingMode,
  dispatch,
  navigate,
  reset,
  onOpenRoad,
}: Readonly<{
  state: LessonState;
  readingMode: boolean;
  dispatch: LessonDispatch;
  navigate: Navigate;
  reset: () => void;
  onOpenRoad: () => void;
}>) {
  const progress = state.kind === 'active' ? state.progress : null;
  const attempt = progress?.kind === 'transfer' || progress?.kind === 'complete'
    ? progress.attempt
    : null;
  const draft = getTransferDraft(attempt);
  const feedback = getTransferFeedback(state);
  const complete = progress?.kind === 'complete';
  const open = progress?.kind === 'transfer';
  const momentCopy = TRANSFER_COPY.moments;
  const assessmentCopy = TRANSFER_COPY.assessment;

  function continueToOpenRoad() {
    dispatch({ kind: 'SectionFinished' });
    onOpenRoad();
  }

  return (
    <section id="transfer" className="scene transfer-scene" aria-labelledby="transfer-title">
      <div className="scene-inner">
        <div className="scene-heading">
          <h2 id="transfer-title" tabIndex={-1}>
            {complete ? TRANSFER_COPY.completedHeading : TRANSFER_COPY.heading}
          </h2>
          <p className="lead">{TRANSFER_COPY.introduction}</p>
        </div>
        {state.kind === 'active' && attempt ? (
          <>
            <div className="transfer-moments">
              {state.transfer.moments.map(moment => (
                <figure key={moment.time}>
                  <RingFigure
                    config={state.transfer.config}
                    vehicles={moment.vehicles}
                    label={momentCopy.label(moment.time)}
                    center={`${moment.time} s`}
                    subtitle={momentCopy.subtitle}
                    slowEvidence={{ below: state.transfer.slowBelow, region: moment.region }}
                  />
                  <figcaption>
                    <strong>{moment.time} seconds.</strong>{momentCopy.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="evidence-caption">{momentCopy.evidence(state.transfer.slowBelow)}</p>
          </>
        ) : (
          <div className="empty-evidence"><p>{momentCopy.prerequisite}</p></div>
        )}
        <div className="transfer-layout">
          <TransferAssessmentForm
            draft={draft}
            open={open}
            complete={complete}
            canSubmit={open && attempt?.kind === 'selected'}
            dispatch={dispatch}
          />
          <div className="transfer-response" aria-live="polite">
            {feedback ? (
              <Feedback key={`${draft.car}-${draft.region}`}>
                <h3>{assessmentCopy.heading}</h3>
                <p><strong>{assessmentCopy.car}</strong>{feedback.car.feedback}</p>
                <p><strong>{assessmentCopy.region}</strong>{feedback.region.feedback}</p>
                {open ? (
                  <>
                    {openRoadHandoff}
                    <div className="actions">
                      <button className="chapter-next" onClick={continueToOpenRoad}>Try the open road</button>
                      <button className="secondary return-action" onClick={() => dispatch({ kind: 'TransferRetried' })}>
                        {assessmentCopy.retry}
                      </button>
                    </div>
                  </>
                ) : null}
              </Feedback>
            ) : transferPrompt}
            {complete || readingMode ? (
              <p className="takeaway">{complete ? TRANSFER_COPY.complete : ''}{transferTakeaway}</p>
            ) : null}
          </div>
        </div>
        {attempt ? (
          <button className="text-button return-action" onClick={() => navigate('explanation')}>
            {TRANSFER_COPY.revisit}
          </button>
        ) : null}
        {state.kind !== 'predicting' ? (
          <button className="text-button return-action" onClick={reset}>{TRANSFER_COPY.reset}</button>
        ) : null}
        {complete || (readingMode && !feedback) ? (
          <div className="actions">
            {openRoadHandoff}
            <button className="chapter-next" onClick={onOpenRoad}>Try the open road</button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
