import { useRef } from 'react';
import { ChoiceQuestion } from '../../../ui/ChoiceQuestion';
import type { DemandResponseCase, DemandTransferAnswer } from '../lesson/types';
import { DEMAND_EVIDENCE } from '../model/model';
import { DemandResponseControls } from './DemandResponseControls';
import { passengerBridge, transferChoices, transferFeedback, transferQuestion, tripCount } from './content';

export function DemandTransfer({ answer, selected, onAnswer, onToggleResponse, readingMode }: {
  answer: DemandTransferAnswer | null;
  selected: DemandResponseCase;
  onAnswer: (answer: DemandTransferAnswer) => void;
  onToggleResponse: () => void;
  readingMode: boolean;
}) {
  const feedback = useRef<HTMLParagraphElement>(null);
  const { fixed, responsive } = DEMAND_EVIDENCE;

  function submit(response: DemandTransferAnswer) {
    onAnswer(response);
    requestAnimationFrame(() => feedback.current?.focus());
  }

  return (
    <>
      <p>
        The improved road takes {fixed.minutes} minutes at the original {tripCount.format(fixed.tripsPerHour)} trips per hour.
        When demand responds, the network total rises to about {tripCount.format(responsive.tripsPerHour)} trips per hour.
      </p>
      <DemandResponseControls selected={selected} onToggle={onToggleResponse} />
      <ChoiceQuestion question={transferQuestion} choices={transferChoices} submitted={answer}
        action="Check my answer" onSubmit={submit} />
      {answer !== null ? (
        <div className="demand-result">
          <p ref={feedback} tabIndex={-1}>{transferFeedback[answer]}</p>
          {passengerBridge}
        </div>
      ) : readingMode ? (
        <>
          <details className="demand-notes">
            <summary>Read the explanation</summary>
            <p>{transferFeedback['more-network-trips']}</p>
          </details>
          {passengerBridge}
        </>
      ) : null}
    </>
  );
}
