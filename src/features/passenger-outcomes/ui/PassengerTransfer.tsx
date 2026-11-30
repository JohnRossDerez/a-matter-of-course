import { useRef } from 'react';
import { ChoiceQuestion } from '../../../ui/ChoiceQuestion';
import { TRANSFER_TIMETABLES } from '../lesson/lesson';
import type { PassengerAttempt, PassengerEvent, WaitChoice } from '../lesson/types';
import { observeTimetableArrival } from '../model/model';
import {
  passengerNumber, randomTransferResult, regularTransferLabel, timetableExplanation, transferChoices,
  transferFeedback, transferIntro, transferQuestion, unevenTransferLabel,
} from './content';
import { WaitingTimeline } from './WaitingTimeline';

const { uneven, regular } = TRANSFER_TIMETABLES;
const clockMinutes = Math.max(uneven.periodMinutes, regular.periodMinutes);
const timetableRows = [
  { label: unevenTransferLabel, schedule: uneven, arrival: observeTimetableArrival(uneven) },
  { label: regularTransferLabel, schedule: regular, arrival: observeTimetableArrival(regular) },
];

export function PassengerTransfer({ attempt, dispatch, readingMode, animate }: {
  attempt: PassengerAttempt;
  dispatch: (event: PassengerEvent) => void;
  readingMode: boolean;
  animate: boolean;
}) {
  const feedback = useRef<HTMLParagraphElement>(null);
  const { transferAnswer, transferArrivals } = attempt;
  const usesTimetable = transferArrivals.kind === 'compared' && transferArrivals.selected === 'timetable-aware';

  function submit(answer: WaitChoice) {
    dispatch({ kind: 'submit-transfer', answer });
    requestAnimationFrame(() => feedback.current?.focus());
  }

  return (
    <>
      {transferIntro}
      <div className="waiting-timelines">
        {timetableRows.map(({ label, schedule, arrival }) => (
          <WaitingTimeline key={label} label={label} schedule={schedule} clockMinutes={clockMinutes}
            arrival={usesTimetable ? arrival : undefined} compact animate={animate} />
        ))}
      </div>
      <ChoiceQuestion question={transferQuestion} choices={transferChoices} submitted={transferAnswer}
        action="Check my answer" onSubmit={submit} />
      {transferAnswer !== null ? (
        <div className="passenger-result">
          <p ref={feedback} tabIndex={-1}>{transferFeedback[transferAnswer]}</p>
          {randomTransferResult}
        </div>
      ) : readingMode ? (
        <details className="passenger-notes">
          <summary>Read the random-arrival result</summary>
          {randomTransferResult}
        </details>
      ) : null}
      {readingMode || transferAnswer !== null ? (
        <div className="actions">
          <button className="secondary" onClick={() => dispatch({
            kind: usesTimetable ? 'inspect-random-arrivals' : 'inspect-timetable-arrivals',
          })}>{usesTimetable ? 'Return to random arrivals' : 'Arrive just before the bus'}</button>
        </div>
      ) : null}
      <div role="status">
        {usesTimetable ? (
          <>
            {timetableExplanation}
            <dl className="waiting-comparison">
              {timetableRows.map(({ label, arrival }) => (
                <div key={label}><dt>{label}</dt><dd>{passengerNumber.format(arrival.waitMinutes * 60)} seconds</dd></div>
              ))}
            </dl>
          </>
        ) : null}
      </div>
    </>
  );
}
