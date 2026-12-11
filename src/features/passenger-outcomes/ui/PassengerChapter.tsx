import { useReducer } from 'react';
import { canOpenPassengerTransfer, canOpenSynthesis, initialPassengerAttempt, transitionPassengers } from '../lesson/lesson';
import type { PassengerSceneId } from '../lesson/types';
import { crossingIntro, synthesisTransition } from './content';
import { CrossingIllustration } from './CrossingIllustration';
import { PassengerTransfer } from './PassengerTransfer';
import { WaitingExperiment } from './WaitingExperiment';
import './passengers.css';

export function PassengerChapter({ readingMode, animate, activeScene, navigate, onOpenGuided, onBack, onNext }: {
  readingMode: boolean;
  animate: boolean;
  activeScene: PassengerSceneId | null;
  navigate: (scene: PassengerSceneId) => void;
  onOpenGuided: () => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const [attempt, dispatch] = useReducer(transitionPassengers, initialPassengerAttempt);
  const synthesisAvailable = readingMode || canOpenSynthesis(attempt);

  return (
    <>
      <div hidden={!readingMode && activeScene !== 'passenger-crossing'}>
        <section id="passenger-crossing" className="scene" aria-labelledby="passenger-crossing-title">
          <div className="scene-inner">
            <h2 id="passenger-crossing-title" tabIndex={-1}>The people inside the traffic change the question</h2>
            {crossingIntro}
            {readingMode ? <button onClick={onOpenGuided}>Open Chapter 6 in guided mode</button> : null}
            <CrossingIllustration />
            <div className="actions">
              <button onClick={() => navigate('passenger-waiting')}>Follow a passenger to the stop</button>
              <button className="text-button return-action" onClick={onBack}>Revisit responsive demand</button>
            </div>
          </div>
        </section>
      </div>
      <div hidden={!readingMode && activeScene !== 'passenger-waiting'}>
        <section id="passenger-waiting" className="scene passenger-activity" aria-labelledby="passenger-waiting-title">
          <div className="scene-inner">
            <h2 id="passenger-waiting-title" tabIndex={-1}>Same frequency, different waits</h2>
            <WaitingExperiment attempt={attempt} dispatch={dispatch} readingMode={readingMode}
              animate={animate && activeScene === 'passenger-waiting'} />
            <div className="actions">
              {readingMode || canOpenPassengerTransfer(attempt) ? (
                <button onClick={() => navigate('passenger-transfer')}>Compare two new timetables</button>
              ) : null}
              <button className="text-button return-action" onClick={() => navigate('passenger-crossing')}>Revisit the crossing count</button>
            </div>
          </div>
        </section>
      </div>
      <div hidden={!readingMode && activeScene !== 'passenger-transfer'}>
        <section id="passenger-transfer" className="scene passenger-activity" aria-labelledby="passenger-transfer-title">
          <div className="scene-inner">
            <h2 id="passenger-transfer-title" tabIndex={-1}>Can fewer buses mean a shorter wait?</h2>
            <PassengerTransfer attempt={attempt} dispatch={dispatch} readingMode={readingMode}
              animate={animate && activeScene === 'passenger-transfer'} />
            {synthesisAvailable ? synthesisTransition : null}
            <div className="actions">
              {synthesisAvailable ? <button className="chapter-next" onClick={onNext}>Continue to synthesis</button> : null}
              <button className="text-button return-action" onClick={() => navigate('passenger-waiting')}>Revisit the waiting experiment</button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
