import type { LessonState } from '../lesson/types';
import { RING_PRESETS } from '../simulation/config';
import { INITIAL_PREVIEW } from './config';
import { PREDICTION_COPY, predictionIntroduction, predictionTitle } from './content/prediction';
import { PredictionForm } from './PredictionForm';
import { RingFigure } from './RingFigure';
import type { LessonDispatch } from './types';

export function PredictionScene({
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
  const previewCopy = PREDICTION_COPY.preview;

  return (
    <section id="prediction" className="scene opening-scene" aria-labelledby="prediction-title">
      <div className="scene-inner prediction-layout">
        {predictionTitle}
        {predictionIntroduction}
        <figure className="opening-figure">
          {INITIAL_PREVIEW.kind === 'success' ? (
            <RingFigure
              config={RING_PRESETS.lowerResponse}
              vehicles={INITIAL_PREVIEW.value.vehicles}
              label={previewCopy.label}
              tagLabel
              center={previewCopy.center}
              subtitle={previewCopy.subtitle}
            />
          ) : <p>{previewCopy.unavailable}</p>}
          <figcaption>{previewCopy.caption}</figcaption>
        </figure>
        <PredictionForm state={state} dispatch={dispatch} run={run} reset={reset} onResume={onResume} />
      </div>
    </section>
  );
}
