import { motion } from 'motion/react';
import { useRef } from 'react';
import type { RefObject } from 'react';
import { getComparisonDuration, getPlaybackTime, getPredictionFeedback } from '../lesson/lesson';
import type { ActiveLesson, LessonState } from '../lesson/types';
import {
  COMPARISON_COPY,
  COMPARISON_ROADS,
  comparisonHeading,
  comparisonLegend,
} from './content/comparison';
import { Feedback } from './Feedback';
import { PlaybackControls } from './PlaybackControls';
import { describeFailure, interpolateVehicles } from './presentation';
import { RingFigure } from './RingFigure';
import { TraceFigure } from './TraceFigure';
import type { LessonDispatch, Navigate } from './types';

function Evidence({
  state,
  dispatch,
  manualMode,
  navigate,
}: Readonly<{
  state: ActiveLesson;
  dispatch: LessonDispatch;
  manualMode: boolean;
  navigate: Navigate;
}>) {
  const time = getPlaybackTime(state);
  const duration = getComparisonDuration(state.comparison);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const results = state.progress.kind !== 'exploring';
  const atEndpoint = time >= duration;
  const resultCopy = COMPARISON_COPY.results;
  const evidenceCopy = COMPARISON_COPY.evidence;

  function showFinalComparison() {
    dispatch({ kind: 'ShowFinalComparison' });
    requestAnimationFrame(() => resultHeading.current?.focus());
  }

  function openExplanation() {
    dispatch({ kind: 'ExplanationOpened' });
    navigate('explanation');
  }

  return (
    <>
      <div className="paired-evidence">
        {COMPARISON_ROADS.map(({ key, name, outcome, caption }) => {
          const run = state.comparison[key];
          return (
            <figure key={name}>
              <RingFigure
                config={run.config}
                vehicles={interpolateVehicles(run, time)}
                label={COMPARISON_COPY.roadAtTime(name, time)}
                center={COMPARISON_COPY.road(name)}
                subtitle=""
              />
              <figcaption>
                <strong>{caption}</strong>
                <span className="comparison-outcome">
                  {atEndpoint ? (
                    <motion.span initial={manualMode ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}>{outcome}</motion.span>
                  ) : null}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <PlaybackControls state={state} dispatch={dispatch} manualMode={manualMode} onShowFinal={showFinalComparison} />
      <div aria-live="polite" className="result-feedback">
        {results ? (
          <Feedback>
            <h3 ref={resultHeading} tabIndex={-1}>{resultCopy.heading}</h3>
            <p>{getPredictionFeedback(state)}{resultCopy.context}</p>
            {state.submission.reason?.trim() ? (
              <div className="reflection">
                <p><strong>{resultCopy.reflection}</strong> {state.submission.reason}</p>
                <p className="note">{resultCopy.reflectionPrompt}</p>
              </div>
            ) : null}
            <button onClick={openExplanation}>{resultCopy.continue}</button>
          </Feedback>
        ) : <p className="invitation">{resultCopy.invitation(duration)}</p>}
      </div>
      <p className="note comparison-playback-note">
        {COMPARISON_COPY.playback.note}{manualMode ? COMPARISON_COPY.playback.manual : ''}
      </p>
      {comparisonLegend}
      <details className="supporting-evidence">
        <summary>{evidenceCopy.summary}</summary>
        <p className="note">{evidenceCopy.settings(state.comparison)}</p>
        <p className="note">{evidenceCopy.traces(state.comparison)}</p>
        <div className="paired-traces">
          {COMPARISON_ROADS.map(({ key, name }) => (
            <figure key={name}>
              <figcaption>{COMPARISON_COPY.road(name)}</figcaption>
              <TraceFigure run={state.comparison[key]} time={time} label={COMPARISON_COPY.road(name)} />
            </figure>
          ))}
        </div>
        {results ? (
          <p className="note">
            {evidenceCopy.endpoint(state.comparison, duration)}
            {time < duration ? evidenceCopy.earlier : ''}
          </p>
        ) : null}
      </details>
    </>
  );
}

export function ComparisonScene({
  state,
  dispatch,
  manualMode,
  navigate,
  sceneRef,
  reset,
}: Readonly<{
  state: LessonState;
  dispatch: LessonDispatch;
  manualMode: boolean;
  navigate: Navigate;
  sceneRef: RefObject<HTMLElement | null>;
  reset: () => void;
}>) {
  let unavailableMessage: string = COMPARISON_COPY.prerequisite;
  if (state.kind === 'preparing') {
    unavailableMessage = COMPARISON_COPY.preparing;
  } else if (state.kind === 'unavailable') {
    unavailableMessage = describeFailure(state.failure);
  }

  return (
    <section
      id="comparison"
      ref={sceneRef}
      className="scene comparison-scene"
      aria-labelledby="comparison-title"
    >
      <div className="scene-inner">
        {comparisonHeading}
        {state.kind === 'active' ? (
          <Evidence state={state} dispatch={dispatch} manualMode={manualMode} navigate={navigate} />
        ) : (
          <div className="empty-evidence" role="status"><p>{unavailableMessage}</p></div>
        )}
        {state.kind !== 'predicting' ? (
          <button className="text-button return-action" onClick={reset}>{COMPARISON_COPY.reset}</button>
        ) : null}
      </div>
    </section>
  );
}
