import { useRef } from 'react';
import { ChoiceQuestion } from '../../../ui/ChoiceQuestion';
import type { DemandPrediction, DemandResponseProjection } from '../lesson/types';
import { DEMAND_EVIDENCE } from '../model/model';
import { DemandChart } from './DemandChart';
import { DemandResponseControls } from './DemandResponseControls';
import {
  demandNotes, predictionChoices, predictionFeedback, predictionQuestion,
  responseExplanation, responseIntro, tripCount, tripMinutes,
} from './content';

const comparisonRows = [
  { label: 'Original road', point: DEMAND_EVIDENCE.original, approximate: false },
  { label: 'Improved road, trips fixed', point: DEMAND_EVIDENCE.fixed, approximate: false },
  { label: 'Improved road, demand responds', point: DEMAND_EVIDENCE.responsive, approximate: true },
];

export function DemandExperiment({ prediction, response, onPredict, onToggleResponse, readingMode, animate }: {
  prediction: DemandPrediction | null;
  response: DemandResponseProjection;
  onPredict: (prediction: DemandPrediction) => void;
  onToggleResponse: () => void;
  readingMode: boolean;
  animate: boolean;
}) {
  const responseControl = useRef<HTMLButtonElement>(null);
  const compared = response.kind === 'compared';

  function submitPrediction(prediction: DemandPrediction) {
    onPredict(prediction);
    requestAnimationFrame(() => responseControl.current?.focus());
  }

  return (
    <>
      {responseIntro}
      <div className="demand-workbench">
        <DemandChart kind="response" response={response} animate={animate} />
        <div>
          <ChoiceQuestion question={predictionQuestion} choices={predictionChoices} submitted={prediction}
            action="Make a prediction" onSubmit={submitPrediction} />
          <DemandResponseControls selected={response.selected} onToggle={onToggleResponse} controlRef={responseControl}
            canRespond={readingMode || prediction !== null} />
        </div>
      </div>
      {compared ? (
        <div className="demand-result">
          <table className="demand-table">
            <caption>Three comparisons of the same road improvement</caption>
            <thead><tr><th scope="col">Comparison</th><th scope="col">Trips per hour</th><th scope="col">Minutes per trip</th></tr></thead>
            <tbody>
              {comparisonRows.map(({ label, point, approximate }) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{approximate ? '≈' : ''}{tripCount.format(point.tripsPerHour)}</td>
                  <td>{approximate ? '≈' : ''}{tripMinutes.format(point.minutes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {prediction !== null ? <p>{predictionFeedback[prediction]}</p> : null}
          {responseExplanation}
        </div>
      ) : readingMode ? (
        <details className="demand-notes">
          <summary>Read the result</summary>
          {responseExplanation}
        </details>
      ) : null}
      {compared || readingMode ? demandNotes : null}
    </>
  );
}
