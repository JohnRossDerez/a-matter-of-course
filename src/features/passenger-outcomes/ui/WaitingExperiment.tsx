import { useRef } from 'react';
import { ChoiceQuestion } from '../../../ui/ChoiceQuestion';
import { WAITING_TIMETABLES } from '../lesson/lesson';
import type { PassengerAttempt, PassengerEvent, WaitChoice } from '../lesson/types';
import { INITIAL_PASSENGER_SEED } from '../model/config';
import {
  meanWaitExplanation, passengerNumber, regularWaitingLabel, unevenWaitingLabel,
  waitingAreaExplanation, waitingChoices, waitingFeedback, waitingIntro, waitingQuestion,
} from './content';
import { WaitingTimeline } from './WaitingTimeline';

const { regular, uneven } = WAITING_TIMETABLES;
const clockMinutes = Math.max(regular.periodMinutes, uneven.periodMinutes);

export function WaitingExperiment({ attempt, dispatch, readingMode, animate }: {
  attempt: PassengerAttempt;
  dispatch: (event: PassengerEvent) => void;
  readingMode: boolean;
  animate: boolean;
}) {
  const placeButton = useRef<HTMLButtonElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const { prediction, sample, waitingEvidence } = attempt;
  const showArea = waitingEvidence !== 'timeline';
  const showMean = waitingEvidence === 'average-waits';

  function submitPrediction(answer: WaitChoice) {
    dispatch({ kind: 'submit-prediction', answer });
    requestAnimationFrame(() => placeButton.current?.focus());
  }

  function revealEvidence() {
    if (!showArea) {
      dispatch({ kind: 'show-waiting-areas' });
      return;
    }
    dispatch({ kind: 'show-average-waits' });
    requestAnimationFrame(() => resultHeading.current?.focus());
  }

  return (
    <>
      {waitingIntro}
      <div className="waiting-timelines">
        <WaitingTimeline label={regularWaitingLabel} schedule={regular} clockMinutes={clockMinutes}
          arrival={sample?.arrivals.regular} showArea={showArea} animate={animate} />
        <WaitingTimeline label={unevenWaitingLabel} schedule={uneven} clockMinutes={clockMinutes}
          arrival={sample?.arrivals.uneven} showArea={showArea} animate={animate} />
      </div>
      <p className="note">Time runs left to right in minutes. Bus symbols mark arrivals. Amber marks when the passenger arrives and how long they wait.</p>
      <ChoiceQuestion question={waitingQuestion} choices={waitingChoices} submitted={prediction}
        action="Make a prediction" onSubmit={submitPrediction} />
      <div className="actions">
        <button ref={placeButton} disabled={!readingMode && prediction === null}
          onClick={() => dispatch({ kind: 'place-passenger' })}>Place a passenger</button>
        <button className="text-button return-action" disabled={sample === null} onClick={() => {
          dispatch({ kind: 'reset-passenger-arrivals' });
          placeButton.current?.focus();
        }}>Reset passenger arrivals</button>
      </div>
      <div className="waiting-sample" role="status">
        {sample ? (
          <dl>
            <div><dt>Passenger {sample.drawNumber} arrives at</dt><dd>{passengerNumber.format(sample.arrivals.regular.arrivalMinute)} min</dd></div>
            <div><dt>Wait with even gaps</dt><dd>{passengerNumber.format(sample.arrivals.regular.waitMinutes)} min</dd></div>
            <div><dt>Wait with uneven gaps</dt><dd>{passengerNumber.format(sample.arrivals.uneven.waitMinutes)} min</dd></div>
          </dl>
        ) : <p className="note">Each draw places one passenger at the same time on both timetables.</p>}
      </div>
      {showArea ? <div className="waiting-area-copy">{waitingAreaExplanation}</div> : null}
      {!showMean ? (
        <button className="secondary" disabled={!readingMode && !showArea && sample === null} onClick={revealEvidence}>
          {showArea ? 'Show average waits' : 'Show waiting areas'}
        </button>
      ) : (
        <div className="passenger-result">
          <h3 ref={resultHeading} tabIndex={-1}>Compare average waits</h3>
          {prediction !== null ? <p>{waitingFeedback[prediction]}</p> : null}
          {meanWaitExplanation}
        </div>
      )}
      {readingMode && !showMean ? (
        <details className="passenger-notes">
          <summary>Read the explanation</summary>
          {!showArea ? waitingAreaExplanation : null}
          {meanWaitExplanation}
        </details>
      ) : null}
      <details className="passenger-notes">
        <summary>How passenger arrivals are drawn</summary>
        <p>
          Each time is sampled across the full {regular.periodMinutes}-minute cycle. The sequence starts with seed{' '}
          {INITIAL_PASSENGER_SEED}. Reset to place the same arrivals again.
        </p>
      </details>
    </>
  );
}
