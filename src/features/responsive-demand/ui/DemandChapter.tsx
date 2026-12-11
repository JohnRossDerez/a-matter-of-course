import { useReducer } from 'react';
import { canOpenDemandTransfer, initialDemandAttempt, projectDemandResponse, transitionDemand } from '../lesson/lesson';
import type { DemandSceneId } from '../lesson/types';
import { DEMAND_EVIDENCE } from '../model/model';
import { DemandChart } from './DemandChart';
import { DemandExperiment } from './DemandExperiment';
import { DemandTransfer } from './DemandTransfer';
import { improvementIntro, tripCount, tripMinutes } from './content';
import './demand.css';

export function DemandChapter({ readingMode, animate, activeScene, navigate, onOpenGuided, onBack, onNext }: {
  readingMode: boolean;
  animate: boolean;
  activeScene: DemandSceneId | null;
  navigate: (scene: DemandSceneId) => void;
  onOpenGuided: () => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const [attempt, dispatch] = useReducer(transitionDemand, initialDemandAttempt);
  const improved = attempt.provision === 'improved';
  const selected = improved ? 'fixed' : 'original';
  const point = DEMAND_EVIDENCE[selected];
  const response = projectDemandResponse(attempt.response);

  function improveOrContinue() {
    if (improved) navigate('demand-response');
    else dispatch({ kind: 'improve-road' });
  }

  function toggleResponse() {
    dispatch({ kind: response.selected === 'responsive' ? 'hold-trips-fixed' : 'let-demand-respond' });
  }

  return (
    <>
      <div hidden={!readingMode && activeScene !== 'demand-improvement'}>
        <section id="demand-improvement" className="scene" aria-labelledby="demand-improvement-title">
          <div className="scene-inner">
            <h2 id="demand-improvement-title" tabIndex={-1}>The improvement changes the demand</h2>
            {improvementIntro}
            {readingMode ? <button onClick={onOpenGuided}>Open Chapter 5 in guided mode</button> : null}
            <div className="demand-workbench">
              <DemandChart kind="improvement" selected={selected}
                animate={animate && activeScene === 'demand-improvement'} />
              <div className="demand-controls">
                <p className="demand-current" role="status">
                  <strong>{improved ? 'Improved road, trips held fixed' : 'Original road'}</strong><br />
                  {tripCount.format(point.tripsPerHour)} trips/hour at {tripMinutes.format(point.minutes)} minutes
                </p>
                <button onClick={improveOrContinue}>{improved ? 'Continue to demand response' : 'Increase road provision'}</button>
              </div>
            </div>
            <div className="actions">
              <button className="text-button return-action" onClick={onBack}>Revisit the shortcut chapter</button>
            </div>
          </div>
        </section>
      </div>
      <div hidden={!readingMode && activeScene !== 'demand-response'}>
        <section id="demand-response" className="scene" aria-labelledby="demand-response-title">
          <div className="scene-inner">
            <h2 id="demand-response-title" tabIndex={-1}>What if a faster trip attracts more travelers?</h2>
            <DemandExperiment prediction={attempt.prediction} response={response}
              onPredict={prediction => dispatch({ kind: 'submit-prediction', prediction })}
              onToggleResponse={toggleResponse} readingMode={readingMode}
              animate={animate && activeScene === 'demand-response'} />
            <div className="actions">
              {readingMode || canOpenDemandTransfer(attempt) ? (
                <button onClick={() => navigate('demand-transfer')}>Compare trips across the network</button>
              ) : null}
              <button className="text-button return-action" onClick={() => navigate('demand-improvement')}>Revisit the road improvement</button>
            </div>
          </div>
        </section>
      </div>
      <div hidden={!readingMode && activeScene !== 'demand-transfer'}>
        <section id="demand-transfer" className="scene" aria-labelledby="demand-transfer-title">
          <div className="scene-inner">
            <h2 id="demand-transfer-title" tabIndex={-1}>Count trips across the network</h2>
            <DemandTransfer answer={attempt.transferAnswer} selected={response.selected}
              onAnswer={answer => dispatch({ kind: 'submit-transfer', answer })}
              onToggleResponse={toggleResponse} readingMode={readingMode} />
            <div className="actions">
              {readingMode || attempt.transferAnswer !== null ? <button className="chapter-next" onClick={onNext}>Count the people making those trips</button> : null}
              <button className="text-button return-action" onClick={() => navigate('demand-response')}>Revisit demand response</button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
