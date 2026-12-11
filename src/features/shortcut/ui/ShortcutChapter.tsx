import { useReducer } from 'react';
import { ChoiceQuestion } from '../../../ui/ChoiceQuestion';
import { initialShortcutAttempt, SHORTCUT_EVIDENCE, transitionShortcut } from '../lesson/lesson';
import type { ShortcutPrediction, ShortcutSceneId } from '../lesson/types';
import { predictionChoices, predictionIntro, predictionQuestion } from './content';
import { ShortcutExperiment } from './ShortcutExperiment';
import { ShortcutFigure } from './ShortcutFigure';
import { ShortcutTransfer } from './ShortcutTransfer';
import './shortcut.css';

export function ShortcutChapter({ readingMode, animate, activeScene, navigate, onOpenGuided, onBack, onNext }: {
  readingMode: boolean;
  animate: boolean;
  activeScene: ShortcutSceneId | null;
  navigate: (scene: ShortcutSceneId) => void;
  onOpenGuided: () => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const [attempt, dispatch] = useReducer(transitionShortcut, initialShortcutAttempt);
  const prediction = attempt.kind === 'awaiting-prediction' ? null : attempt.prediction;

  function submitPrediction(answer: ShortcutPrediction) {
    dispatch({ kind: 'submit-prediction', prediction: answer });
    navigate('shortcut-experiment');
  }

  return (
    <>
      <div hidden={!readingMode && activeScene !== 'shortcut-prediction'}>
        <section id="shortcut-prediction" className="scene" aria-labelledby="shortcut-prediction-title">
          <div className="scene-inner">
            <h2 id="shortcut-prediction-title" tabIndex={-1}>The shortcut changes everybody’s choices</h2>
            {predictionIntro}
            {readingMode ? <button onClick={onOpenGuided}>Open Chapter 4 in guided mode</button> : null}
            <ShortcutFigure comparison={SHORTCUT_EVIDENCE.highDemand.closed} />
            <ChoiceQuestion question={predictionQuestion} choices={predictionChoices} submitted={prediction}
              action="Make a prediction" onSubmit={submitPrediction} />
            <div className="actions">
              {readingMode || prediction !== null ? (
                <button onClick={() => navigate('shortcut-experiment')}>Compare the routes</button>
              ) : null}
              <button className="text-button return-action" onClick={onBack}>Revisit route choice</button>
            </div>
          </div>
        </section>
      </div>
      <div hidden={!readingMode && activeScene !== 'shortcut-experiment'}>
        <section id="shortcut-experiment" className="scene" aria-labelledby="shortcut-experiment-title">
          <div className="scene-inner">
            <h2 id="shortcut-experiment-title" tabIndex={-1}>What changes when the shortcut opens?</h2>
            <ShortcutExperiment attempt={attempt} dispatch={dispatch} readingMode={readingMode}
              animate={animate && activeScene === 'shortcut-experiment'} />
            <div className="actions">
              {readingMode || attempt.kind === 'revealed' ? (
                <button onClick={() => navigate('shortcut-transfer')}>Try fewer trips</button>
              ) : null}
              <button className="text-button return-action" onClick={() => navigate('shortcut-prediction')}>Revisit your prediction</button>
            </div>
          </div>
        </section>
      </div>
      <div hidden={!readingMode && activeScene !== 'shortcut-transfer'}>
        <section id="shortcut-transfer" className="scene" aria-labelledby="shortcut-transfer-title">
          <div className="scene-inner">
            <h2 id="shortcut-transfer-title" tabIndex={-1}>Try the same shortcut with fewer trips</h2>
            <ShortcutTransfer answer={attempt.transferAnswer}
              onSubmit={answer => dispatch({ kind: 'submit-transfer', answer })} readingMode={readingMode} />
            <div className="actions">
              {readingMode || attempt.transferAnswer !== null ? <button className="chapter-next" onClick={onNext}>Let the number of trips change</button> : null}
              <button className="text-button return-action" onClick={() => navigate('shortcut-experiment')}>Revisit the shortcut</button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
