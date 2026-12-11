import { useState } from 'react';
import { advanceExperiment, ARRIVALS_PER_STEP, startExperiment, toggleCheckpoint } from '../lesson/experiment';
import { ROAD_CELL, STEP_SECONDS } from '../simulation/config';
import { observationCopy, routeChoiceHandoff, spillbackExplanation, spillbackIntroduction } from './content';
import { BusJunction } from './BusJunction';
import type { BusAnswer } from './BusJunction';
import { CrossingComparison } from './CrossingComparison';
import { amount } from './format';
import { RoadFigure } from './RoadFigure';
import './spillback.css';

export function SpillbackScene({ animate, readingMode, onOpenGuided, onBack, onNext }: {
  animate: boolean;
  readingMode: boolean;
  onOpenGuided: () => void;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <section id="spillback" className="scene spillback-scene" aria-labelledby="spillback-title">
      <div className="scene-inner">
        {spillbackIntroduction}
        <div className="actions">
          {readingMode ? <button onClick={onOpenGuided}>Open Chapter 2 in guided mode</button> : null}
          <button className="text-button return-action" onClick={onBack}>Back to Chapter 1</button>
        </div>
        <RoadExperiment animate={animate} readingMode={readingMode} onNext={onNext} />
      </div>
    </section>
  );
}

function RoadExperiment({ animate, readingMode, onNext }: {
  animate: boolean;
  readingMode: boolean;
  onNext: () => void;
}) {
  const [experiment, setExperiment] = useState(startExperiment);
  const [busAnswer, setBusAnswer] = useState<BusAnswer | null>(null);
  const hasCheckpoint = experiment.kind === 'after-reopening';
  const inspecting = hasCheckpoint && experiment.view === 'checkpoint';
  const observation = inspecting ? experiment.beforeReopening : experiment.latest;
  const { snapshot, flow } = observation.step;
  const copy = observationCopy[observation.kind];
  const crossingRate = (flow.betweenCells[observation.approachCells - 1] ?? 0) / ROAD_CELL.stepHours;
  const inside = snapshot.occupancy.reduce((sum, count) => sum + count, 0);
  const time = snapshot.tick * STEP_SECONDS;
  const secondsSinceReopening = hasCheckpoint && !inspecting
    ? (snapshot.tick - experiment.beforeReopening.step.snapshot.tick) * STEP_SECONDS
    : null;
  const stage = experiment.latest.kind;
  const showTransfer = readingMode || stage === 'spillback' || hasCheckpoint;

  function reset() {
    setExperiment(startExperiment());
    setBusAnswer(null);
  }

  return (
    <>
      <RoadFigure key={`${observation.kind}-${snapshot.tick}`} observation={observation} animate={animate && !inspecting} />
      <div className="spillback-evidence" role="status">
        <p className="note">
          {secondsSinceReopening === null
            ? `${amount(time)} seconds into the run`
            : `${amount(secondsSinceReopening)} seconds after reopening`}
        </p>
        <dl className="spillback-rates">
          <div><dt>Crossing the green light</dt><dd>{amount(crossingRate)} vehicles/hour</dd></div>
          <div><dt>Leaving at the far exit</dt><dd>{amount(flow.departed / ROAD_CELL.stepHours)} vehicles/hour</dd></div>
        </dl>
        <p className="spillback-feedback">{copy.feedback}</p>
      </div>
      <div className="actions">
        {observationCopy[experiment.latest.kind].action ? (
          <button onClick={() => setExperiment(advanceExperiment)} disabled={inspecting}>{observationCopy[experiment.latest.kind].action}</button>
        ) : null}
        {hasCheckpoint ? (
          <button className="secondary" onClick={() => setExperiment(toggleCheckpoint)}>
            {inspecting ? 'Return to latest observation' : 'Inspect before reopening'}
          </button>
        ) : null}
        {!readingMode && showTransfer ? (
          <button className="secondary" onClick={onNext}>Skip to route choice</button>
        ) : null}
        {experiment.latest.kind !== 'open' ? <button className="text-button return-action" onClick={reset}>Reset experiment</button> : null}
      </div>
      <details className="spillback-run">
        <summary>Where are the vehicles?</summary>
        <p className="note">
          At {amount(time)} seconds, {amount(inside)} vehicle-equivalents are on the road,{' '}
          {amount(snapshot.waitingOutside)} are waiting outside, and {amount(snapshot.departures)} have left.
          Each step adds {amount(ARRIVALS_PER_STEP)} arriving vehicle-equivalent.
          The crossing rate describes only the latest {amount(STEP_SECONDS)}-second step.
        </p>
      </details>
      <div hidden={!showTransfer}>
        {spillbackExplanation}
        <BusJunction answer={busAnswer} readingMode={readingMode} onAnswer={setBusAnswer} />
        <details className="lesson-prompt">
          <summary>Why are so few vehicles crossing both junctions?</summary>
          <p>Both signals are green. The counter at each junction shows the same crossing rate.</p>
          <CrossingComparison readingMode={readingMode} />
        </details>
        {routeChoiceHandoff}
        <div className="actions">
          <button className={readingMode || busAnswer !== null ? 'chapter-next' : 'secondary'} onClick={onNext}>
            Continue to Chapter 3
          </button>
        </div>
      </div>
    </>
  );
}
