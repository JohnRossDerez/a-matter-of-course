import { useState } from 'react';
import { CROSSINGS, CROSSING_B_WITH_ROOM } from '../lesson/crossings';
import type { CrossingCase } from '../lesson/crossings';
import { CELL_STORAGE, ROAD_CELL, STEP_SECONDS } from '../simulation/config';
import { crossingChoices, crossingFeedback, crossingRoomPrompt } from './content';
import { amount } from './format';

export type CrossingAnswer = keyof typeof crossingChoices;

function CrossingEvidence({ sample }: { sample: CrossingCase }) {
  return (
    <>
      <svg className="crossing-road" viewBox="0 0 320 72" aria-hidden="true">
        <rect x="10" y="25" width="300" height="40" rx="4" fill="#e6edf4" />
        <rect x="11" y="26" width="148" height="38" fill="#6599c6" opacity={sample.upstream / CELL_STORAGE} />
        <rect x="161" y="26" width="148" height="38" fill="#6599c6" opacity={sample.downstream / CELL_STORAGE} />
        <path d="M160 22v45" stroke="#345774" strokeDasharray="4 3" />
        <path d="M140 45h37m-5-5 5 5-5 5" fill="none" stroke="#244760" strokeWidth="2" />
        <g fill="#293039" textAnchor="middle" fontSize="14">
          <text x="85" y="16">Approach</text>
          <text x="235" y="16">Road ahead</text>
        </g>
      </svg>
      <p className="crossing-facts"><strong>{amount(sample.arrivals / ROAD_CELL.stepHours)}</strong> vehicles/hour arriving</p>
    </>
  );
}

export function CrossingComparison({ readingMode }: { readingMode: boolean }) {
  const [answer, setAnswer] = useState<CrossingAnswer | null>(null);
  const [roomCleared, setRoomCleared] = useState(false);
  const showEvidence = readingMode || answer !== null;

  return (
    <div className="crossing-comparison">
      <div className="crossing-pair">
        {(['A', 'B'] as const).map(label => {
          const sample = label === 'B' && roomCleared ? CROSSING_B_WITH_ROOM : CROSSINGS[label];
          return (
            <section key={label} className="crossing-case" aria-label={`Junction ${label}`}>
              <h3>Junction {label}</h3>
              <p className="crossing-rate"><strong>{amount(sample.crossed / ROAD_CELL.stepHours)}</strong> vehicles/hour crossing</p>
              {showEvidence ? (
                <>
                  <CrossingEvidence sample={sample} />
                  <p className="crossing-facts">
                    {label === 'A' ? 'Few drivers arrive. There’s room for all of them.'
                      : roomCleared ? 'The road ahead has made room. More of the queue can cross.'
                      : 'A queue is waiting. There’s little space on the road ahead.'}
                  </p>
                </>
              ) : null}
            </section>
          );
        })}
      </div>
      {showEvidence ? <p className="note">Traffic moves right. Darker shading means more vehicles.</p> : null}
      {!roomCleared ? (
        <fieldset>
          <legend>Are the same number of drivers trying to get through each junction?</legend>
          <div className="actions crossing-choices">
            {(['same', 'unclear'] as const).map(choice => (
              <button key={choice} className="secondary" aria-pressed={answer === choice}
                onClick={() => setAnswer(choice)}>{crossingChoices[choice]}</button>
            ))}
          </div>
        </fieldset>
      ) : null}
      <div className="crossing-feedback" aria-live="polite">
        {answer && !roomCleared ? <p>{crossingFeedback[answer]}</p> : null}
        {showEvidence ? (
          <>
            {roomCleared ? (
              <p>
                B went from {amount(CROSSINGS.B.crossed / ROAD_CELL.stepHours)} to{' '}
                {amount(CROSSING_B_WITH_ROOM.crossed / ROAD_CELL.stepHours)} vehicles/hour crossing.
                The same traffic is arriving. Making room beyond the green light let more of the queue move.
              </p>
            ) : crossingRoomPrompt}
            <button className="secondary" onClick={() => setRoomCleared(cleared => !cleared)}>
              {roomCleared ? 'Restore the backup' : 'Make room beyond Junction B'}
            </button>
          </>
        ) : null}
      </div>
      <p className="note">Each hourly rate describes one {amount(STEP_SECONDS)}-second step of the model.</p>
    </div>
  );
}
