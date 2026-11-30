import { PREDICTION_CONTENT } from './content';
import { assessTransfer, completeTransferDraft } from './transfer';
import type { TransferDraft } from './transfer-types';
import type { ActiveLesson, LessonEvent, LessonState, TransferAttempt } from './types';
import type { RingComparison } from '../simulation/types';
import { seconds } from '../simulation/units';
import type { Seconds } from '../simulation/units';

export function createLessonState(): LessonState {
  return { kind: 'predicting', attemptId: 0, prediction: null };
}

export function getComparisonDuration(comparison: RingComparison): Seconds {
  const finalSample = comparison.lowerResponse.samples.at(-1);
  if (!finalSample) {
    throw new RangeError('Checked comparison must contain samples.');
  }
  return seconds(finalSample.tick * comparison.lowerResponse.config.step);
}

export function getPlaybackTime(state: ActiveLesson): Seconds {
  switch (state.playback.kind) {
    case 'ready':
      return seconds(0);
    case 'ended':
      return getComparisonDuration(state.comparison);
    case 'playing':
    case 'paused':
      return state.playback.time;
    default: {
      const exhaustive: never = state.playback;
      return exhaustive;
    }
  }
}

export function getPredictionFeedback(state: LessonState): string | null {
  return state.kind === 'active' && state.progress.kind !== 'exploring'
    ? PREDICTION_CONTENT[state.submission.prediction].feedback
    : null;
}

export function getTransferDraft(attempt: TransferAttempt | null): TransferDraft {
  switch (attempt?.kind) {
    case undefined:
    case 'unanswered':
      return { car: null, region: null };
    case 'drafting':
      return attempt.draft;
    case 'selected':
    case 'assessed':
      return attempt.answer;
    default: {
      const exhaustive: never = attempt;
      return exhaustive;
    }
  }
}

export function getTransferFeedback(state: LessonState) {
  if (state.kind !== 'active') return null;
  const progress = state.progress;
  if ((progress.kind === 'transfer' || progress.kind === 'complete')
    && progress.attempt.kind === 'assessed') {
    return assessTransfer(progress.attempt.answer, state.transfer);
  }
  return null;
}

function inspectTime(state: ActiveLesson, time: Seconds): ActiveLesson {
  const duration = getComparisonDuration(state.comparison);
  const ended = time >= duration;
  return {
    ...state,
    playback: ended ? { kind: 'ended' } : { kind: 'paused', time },
    progress: ended && state.progress.kind === 'exploring'
      ? { kind: 'results' }
      : state.progress,
  };
}

export function transitionLesson(state: LessonState, event: LessonEvent): LessonState {
  switch (event.kind) {
    case 'PredictionChosen':
      return state.kind === 'predicting' ? { ...state, prediction: event.prediction } : state;
    case 'ReasonEdited':
      return state.kind === 'predicting' ? { ...state, reason: event.reason } : state;
    case 'RunRequested': {
      if (state.kind !== 'predicting' || state.prediction === null) return state;
      const submission = state.reason === undefined
        ? { prediction: state.prediction }
        : { prediction: state.prediction, reason: state.reason };
      return { kind: 'preparing', attemptId: state.attemptId + 1, submission };
    }
    case 'ComparisonReady':
      return state.kind === 'preparing' && event.attemptId === state.attemptId
        ? {
          kind: 'active',
          attemptId: state.attemptId,
          submission: state.submission,
          comparison: event.comparison,
          transfer: event.transfer,
          playback: event.autoplay ? { kind: 'playing', time: seconds(0) } : { kind: 'ready' },
          progress: { kind: 'exploring' },
        }
        : state;
    case 'ComparisonFailed':
      return state.kind === 'preparing' && event.attemptId === state.attemptId
        ? {
          kind: 'unavailable',
          attemptId: state.attemptId,
          submission: state.submission,
          failure: event.failure,
        }
        : state;
    case 'PlayRequested':
      return state.kind === 'active'
        && (state.playback.kind === 'ready' || state.playback.kind === 'paused')
        ? { ...state, playback: { kind: 'playing', time: getPlaybackTime(state) } }
        : state;
    case 'PauseRequested':
    case 'SceneLeft':
    case 'DocumentHidden':
      return state.kind === 'active' && state.playback.kind === 'playing'
        ? { ...state, playback: { kind: 'paused', time: state.playback.time } }
        : state;
    case 'TimeInspected':
      return state.kind === 'active' ? inspectTime(state, event.time) : state;
    case 'ReplayRequested':
      return state.kind === 'active'
        ? { ...state, playback: { kind: 'playing', time: seconds(0) } }
        : state;
    case 'PlaybackAdvanced': {
      if (state.kind !== 'active' || state.playback.kind !== 'playing'
        || event.attemptId !== state.attemptId) return state;
      const duration = getComparisonDuration(state.comparison);
      // Clamp before adding so even a large finite delta cannot overflow.
      const time = seconds(state.playback.time + Math.min(event.delta, duration - state.playback.time));
      const next = inspectTime(state, time);
      return next.playback.kind === 'ended'
        ? next
        : { ...next, playback: { kind: 'playing', time } };
    }
    case 'ShowFinalComparison':
      return state.kind === 'active'
        ? inspectTime(state, getComparisonDuration(state.comparison))
        : state;
    case 'ExplanationOpened':
      return state.kind === 'active' && state.progress.kind === 'results'
        ? { ...state, progress: { kind: 'explanation' } }
        : state;
    case 'TransferOpened':
      return state.kind === 'active' && state.progress.kind === 'explanation'
        ? { ...state, progress: { kind: 'transfer', attempt: { kind: 'unanswered' } } }
        : state;
    case 'TransferDirectionChosen': {
      if (state.kind !== 'active' || state.progress.kind !== 'transfer') return state;
      const draft = { ...getTransferDraft(state.progress.attempt), [event.subject]: event.direction };
      const answer = completeTransferDraft(draft);
      return { ...state, progress: { kind: 'transfer',
        attempt: answer ? { kind: 'selected', answer } : { kind: 'drafting', draft },
      } };
    }
    case 'TransferSubmitted':
      return state.kind === 'active' && state.progress.kind === 'transfer'
        && state.progress.attempt.kind === 'selected'
        ? {
          ...state,
          progress: { kind: 'transfer', attempt: { kind: 'assessed', answer: state.progress.attempt.answer } },
        }
        : state;
    case 'TransferRetried':
      return state.kind === 'active' && state.progress.kind === 'transfer'
        && state.progress.attempt.kind === 'assessed'
        ? { ...state, progress: { kind: 'transfer', attempt: { kind: 'unanswered' } } }
        : state;
    case 'SectionFinished':
      return state.kind === 'active' && state.progress.kind === 'transfer'
        && state.progress.attempt.kind === 'assessed'
        ? { ...state, progress: { kind: 'complete', attempt: state.progress.attempt } }
        : state;
    case 'ResetRequested':
      return { kind: 'predicting', attemptId: state.attemptId + 1, prediction: null };
    default: {
      const exhaustive: never = event;
      return exhaustive;
    }
  }
}
