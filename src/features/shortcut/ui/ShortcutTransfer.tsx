import { useRef } from 'react';
import { ChoiceQuestion } from '../../../ui/ChoiceQuestion';
import { SHORTCUT_EVIDENCE } from '../lesson/lesson';
import type { ShortcutTransferAnswer } from '../lesson/types';
import { demandBridge, transferChoices, transferFeedback, transferIntro, transferQuestion, tripNumber } from './content';

const comparisons = [SHORTCUT_EVIDENCE.highDemand, SHORTCUT_EVIDENCE.lowDemand];

export function ShortcutTransfer({ answer, onSubmit, readingMode }: {
  answer: ShortcutTransferAnswer | null;
  onSubmit: (answer: ShortcutTransferAnswer) => void;
  readingMode: boolean;
}) {
  const feedback = useRef<HTMLParagraphElement>(null);

  function submit(response: ShortcutTransferAnswer) {
    onSubmit(response);
    requestAnimationFrame(() => feedback.current?.focus());
  }

  return (
    <>
      {transferIntro}
      <table className="shortcut-transfer-table">
        <caption>Average trip time once nobody can save time by switching alone</caption>
        <thead>
          <tr><th scope="col">Trips per hour</th><th scope="col">Shortcut closed</th><th scope="col">Shortcut open</th></tr>
        </thead>
        <tbody>
          {comparisons.map(({ closed, open }) => (
            <tr key={closed.totalTripsPerHour}>
              <th scope="row">{tripNumber.format(closed.totalTripsPerHour)}</th>
              <td>{closed.meanMinutes} min</td><td>{open.meanMinutes} min</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ChoiceQuestion question={transferQuestion} choices={transferChoices} submitted={answer}
        action="Check my answer" onSubmit={submit} />
      {answer !== null ? (
        <div className="shortcut-evidence">
          <p ref={feedback} tabIndex={-1}>{transferFeedback[answer]}</p>
          {demandBridge}
        </div>
      ) : readingMode ? (
        <>
          <details className="shortcut-source">
            <summary>Read the explanation</summary>
            <p>{transferFeedback['depends-on-demand']}</p>
          </details>
          {demandBridge}
        </>
      ) : null}
    </>
  );
}
