import type { LessonState } from '../lesson/types';
import {
  EXPLANATION_COPY,
  explanationHeading,
  explanationPrerequisite,
  instabilityExplanation,
  modelNotes,
} from './content/explanation';
import { MechanismFigure } from './MechanismFigure';
import type { LessonDispatch, Navigate } from './types';

export function ExplanationScene({
  state,
  readingMode,
  dispatch,
  navigate,
}: Readonly<{
  state: LessonState;
  readingMode: boolean;
  dispatch: LessonDispatch;
  navigate: Navigate;
}>) {
  const unlocked = state.kind === 'active'
    && state.progress.kind !== 'exploring'
    && state.progress.kind !== 'results';
  const visible = readingMode || unlocked;

  function openTransfer() {
    dispatch({ kind: 'TransferOpened' });
    navigate('transfer');
  }

  return (
    <section id="explanation" className="scene explanation-scene" aria-labelledby="explanation-title">
      <div className="scene-inner">
        {explanationHeading}
        {visible ? (
          <>
            <MechanismFigure readingMode={readingMode} />
            <div className="explanation-layout">
              <div className="prose">
                {instabilityExplanation}
                <button disabled={!unlocked} aria-describedby="transfer-help" onClick={openTransfer}>
                  {EXPLANATION_COPY.tryCase}
                </button>
                <p className="note" id="transfer-help">
                  {unlocked ? EXPLANATION_COPY.ready : EXPLANATION_COPY.reading}
                </p>
                {unlocked ? (
                  <button className="text-button return-action" onClick={() => navigate('comparison')}>
                    {EXPLANATION_COPY.revisit}
                  </button>
                ) : null}
              </div>
              {modelNotes}
            </div>
          </>
        ) : explanationPrerequisite}
      </div>
    </section>
  );
}
