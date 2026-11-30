import { useReducer, useRef } from 'react';
import { createLessonState, transitionLesson } from '../lesson/lesson';
import type { RefObject } from 'react';
import { ComparisonScene } from './ComparisonScene';
import { ExplanationScene } from './ExplanationScene';
import { PredictionScene } from './PredictionScene';
import { TransferScene } from './TransferScene';
import type { Navigate, SceneId } from './types';
import { usePlayback } from './usePlayback';
import { usePreparation } from './usePreparation';

export function RingChapter({ header, readingMode, reducedMotion, activeScene, navigate, onReset, onOpenRoad }: Readonly<{
  header: RefObject<HTMLElement | null>;
  readingMode: boolean; reducedMotion: boolean; activeScene: SceneId | null; navigate: Navigate;
  onReset: () => void;
  onOpenRoad: () => void;
}>) {
  const [state, dispatch] = useReducer(transitionLesson, undefined, createLessonState);
  const comparisonScene = useRef<HTMLElement>(null);
  const manualMode = readingMode || reducedMotion;
  usePreparation(
    state.kind === 'preparing' ? state.attemptId : null,
    !manualMode && activeScene === 'comparison',
    dispatch,
  );
  usePlayback({
    playing: state.kind === 'active' && state.playback.kind === 'playing',
    attemptId: state.attemptId, readingMode, reducedMotion, comparisonScene, header, dispatch,
  });

  function run() {
    if (state.kind !== 'predicting' || state.prediction === null) return;
    dispatch({ kind: 'RunRequested' });
    navigate('comparison');
  }

  function reset() {
    dispatch({ kind: 'ResetRequested' });
    onReset();
  }

  return (
    <>
      <div hidden={!readingMode && activeScene !== 'prediction'}>
        <PredictionScene state={state} dispatch={dispatch} run={run} reset={reset}
          onResume={() => navigate('comparison')} />
      </div>
      <div hidden={!readingMode && activeScene !== 'comparison'}>
        <ComparisonScene state={state} dispatch={dispatch} manualMode={manualMode}
          navigate={navigate} sceneRef={comparisonScene} reset={reset} />
      </div>
      <div hidden={!readingMode && activeScene !== 'explanation'}>
        <ExplanationScene state={state} readingMode={readingMode} dispatch={dispatch} navigate={navigate} />
      </div>
      <div hidden={!readingMode && activeScene !== 'transfer'}>
        <TransferScene state={state} readingMode={readingMode} dispatch={dispatch} navigate={navigate} reset={reset}
          onOpenRoad={onOpenRoad} />
      </div>
    </>
  );
}
