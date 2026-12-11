import type { FormEvent } from 'react';
import { PREDICTION_CONTENT, PREDICTION_QUESTION } from '../lesson/content';
import type { LessonState } from '../lesson/types';
import { PREDICTION_CHOICES } from './config';
import { PREDICTION_COPY } from './content/prediction';
import { Feedback } from './Feedback';
import type { LessonDispatch } from './types';

export function PredictionForm({
  state,
  dispatch,
  run,
  reset,
  onResume,
}: Readonly<{
  state: LessonState;
  dispatch: LessonDispatch;
  run: () => void;
  reset: () => void;
  onResume: () => void;
}>) {
  const editing = state.kind === 'predicting';
  const prediction = state.kind === 'predicting' ? state.prediction : state.submission.prediction;
  const reason = state.kind === 'predicting' ? state.reason : state.submission.reason;

  function submitPrediction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run();
  }

  return (
    <form className="prediction-form" onSubmit={submitPrediction}>
      <fieldset disabled={!editing} aria-describedby="prediction-help">
        <legend>{PREDICTION_QUESTION}</legend>
        <div className="prediction-choices">
          {PREDICTION_CHOICES.map(key => (
            <label className="choice" key={key}>
              <input
                type="radio"
                name="prediction"
                checked={prediction === key}
                onChange={() => dispatch({ kind: 'PredictionChosen', prediction: key })}
              />
              {PREDICTION_CONTENT[key].label}
            </label>
          ))}
        </div>
        <details className="reflection-detail">
          <summary>{PREDICTION_COPY.reflection.summary}</summary>
          <label htmlFor="prediction-reason">{PREDICTION_COPY.reflection.label}</label>
          <textarea
            id="prediction-reason"
            rows={2}
            value={reason ?? ''}
            onChange={event => dispatch({ kind: 'ReasonEdited', reason: event.target.value })}
          />
        </details>
      </fieldset>
      <div id="prediction-help" className="note" aria-live="polite">
        {prediction && editing ? (
          <Feedback key={prediction}>{PREDICTION_COPY.saved}</Feedback>
        ) : (
          <p>{editing ? PREDICTION_COPY.choose : PREDICTION_COPY.retained}</p>
        )}
      </div>
      <div className="actions">
        {editing ? (
          <button type="submit" disabled={prediction === null}>{PREDICTION_COPY.run}</button>
        ) : (
          <>
            <button type="button" onClick={onResume}>{PREDICTION_COPY.resume}</button>
            <button type="button" className="text-button return-action" onClick={reset}>{PREDICTION_COPY.reset}</button>
          </>
        )}
      </div>
    </form>
  );
}
