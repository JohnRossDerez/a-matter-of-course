import { BUS_JUNCTION } from '../lesson/transfer';
import { busJunctionChoices, busJunctionFeedback, busJunctionPrompt } from './content';
import { amount } from './format';

export type BusAnswer = keyof typeof busJunctionChoices;

export function BusJunction({ answer, readingMode, onAnswer }: {
  answer: BusAnswer | null;
  readingMode: boolean;
  onAnswer: (answer: BusAnswer) => void;
}) {
  const showResult = answer !== null || readingMode;
  const sample = answer === 'space' ? BUS_JUNCTION.room : BUS_JUNCTION.full;

  return (
    <section className="spillback-transfer">
      {busJunctionPrompt}
      <ol className="bus-road" aria-label="Junction from left to right">
        <li>Bus and traffic waiting</li>
        <li>Green light</li>
        <li>{sample.spaceAhead ? 'Space beyond the light' : 'Road ahead full'}</li>
      </ol>
      <div className="actions">
        {(['green', 'space'] as const).map(choice => (
          <button className="secondary" key={choice} aria-pressed={answer === choice}
            onClick={() => onAnswer(choice)}>{busJunctionChoices[choice]}</button>
        ))}
      </div>
      <div className="spillback-feedback" role="status">
        {answer ? <p>{busJunctionFeedback[answer]}</p> : null}
        {showResult ? (
          <p>
            With the light green, the model gives {amount(BUS_JUNCTION.full.crossingRate)} vehicles/hour
            crossing while the next stretch is full, and {amount(BUS_JUNCTION.room.crossingRate)} vehicles/hour
            in the first step once there’s room.
          </p>
        ) : null}
      </div>
    </section>
  );
}
