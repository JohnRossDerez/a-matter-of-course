import { beforeAll, describe, expect, it } from 'vitest';
import {
  createLessonState,
  getComparisonDuration,
  getPlaybackTime,
  getPredictionFeedback,
  getTransferFeedback,
  transitionLesson,
} from './lesson';
import type { ActiveLesson, LessonEvent, LessonState, PredictionChoice, TransferAnswer } from './types';
import { prepareTransfer } from './transfer';
import type { TransferEvidence } from './transfer-types';
import { simulateComparison } from '../simulation/model';
import type { ComparisonFailure, RingComparison } from '../simulation/types';
import { seconds } from '../simulation/units';

let comparison: RingComparison;
let transferEvidence: TransferEvidence;
beforeAll(() => {
  const result = simulateComparison();
  if (result.kind === 'failure') throw new Error(`Comparison failed: ${result.error.kind}`);
  comparison = result.value;
  const prepared = prepareTransfer();
  if (prepared.kind !== 'success') throw new Error('Transfer preparation failed');
  transferEvidence = prepared.value;
});

const failure: ComparisonFailure = {
  kind: 'unexpected-comparison',
  lowerFinalSd: 0,
  higherFinalSd: 1,
};

function sequence(state: LessonState, ...events: LessonEvent[]): LessonState {
  return events.reduce(transitionLesson, state);
}

function active(state: LessonState): ActiveLesson {
  if (state.kind !== 'active') throw new Error(`Expected active, received ${state.kind}`);
  return state;
}

function preparing(): LessonState {
  return sequence(createLessonState(),
    { kind: 'PredictionChosen', prediction: 'depends-or-unsure' },
    { kind: 'ReasonEdited', reason: 'The following response might matter.' },
    { kind: 'RunRequested' });
}

function ready(): ActiveLesson {
  const state = preparing();
  return active(transitionLesson(state, {
    kind: 'ComparisonReady', autoplay: false, attemptId: state.attemptId, comparison, transfer: transferEvidence,
  }));
}

function transfer(): ActiveLesson {
  return active(sequence(ready(),
    { kind: 'ShowFinalComparison' },
    { kind: 'ExplanationOpened' },
    { kind: 'TransferOpened' }));
}

describe('prediction and preparation', () => {
  it('gates Run, retains the final choice and optional reason, and seals the submission', () => {
    const initial = createLessonState();
    expect(initial).toEqual({ kind: 'predicting', attemptId: 0, prediction: null });
    expect(transitionLesson(initial, { kind: 'RunRequested' })).toBe(initial);
    const draft = sequence(initial,
      { kind: 'ReasonEdited', reason: 'A draft before choosing.' },
      { kind: 'PredictionChosen', prediction: 'fades' },
      { kind: 'PredictionChosen', prediction: 'grows' },
      { kind: 'ReasonEdited', reason: 'Cars react to one another.' });
    expect(getPredictionFeedback(draft)).toBeNull();
    const submitted = transitionLesson(draft, { kind: 'RunRequested' });
    expect(submitted).toEqual({
      kind: 'preparing', attemptId: 1,
      submission: { prediction: 'grows', reason: 'Cars react to one another.' },
    });
    expect(sequence(submitted,
      { kind: 'PredictionChosen', prediction: 'fades' },
      { kind: 'ReasonEdited', reason: 'changed' },
      { kind: 'RunRequested' })).toBe(submitted);
    expect(sequence(initial,
      { kind: 'PredictionChosen', prediction: 'fades' },
      { kind: 'RunRequested' })).toEqual({
      kind: 'preparing', attemptId: 1, submission: { prediction: 'fades' },
    });
    expect(draft.kind).toBe('predicting');
  });

  it('enters ready without autoplay or feedback and retains the submission reference', () => {
    const pending = preparing();
    if (pending.kind !== 'preparing') throw new Error('Expected preparing');
    const state = active(transitionLesson(pending, {
      kind: 'ComparisonReady', autoplay: false, attemptId: pending.attemptId, comparison, transfer: transferEvidence,
    }));
    expect(state.submission).toBe(pending.submission);
    expect(state.comparison).toBe(comparison);
    expect(state.playback).toEqual({ kind: 'ready' });
    expect(getPlaybackTime(state)).toBe(0);
    expect(state.progress).toEqual({ kind: 'exploring' });
    expect(getPredictionFeedback(state)).toBeNull();
    expect(transitionLesson(state, {
      kind: 'ComparisonFailed', attemptId: state.attemptId, failure,
    })).toBe(state);
    expect(transitionLesson(state, {
      kind: 'ComparisonReady', autoplay: false, attemptId: state.attemptId, comparison, transfer: transferEvidence,
    })).toBe(state);
  });

  it('starts an autoplay-ready comparison at zero with feedback still locked', () => {
    const pending = preparing();
    const state = active(transitionLesson(pending, {
      kind: 'ComparisonReady', autoplay: true, attemptId: pending.attemptId,
      comparison, transfer: transferEvidence,
    }));
    expect(state.playback).toEqual({ kind: 'playing', time: 0 });
    expect(getPredictionFeedback(state)).toBeNull();
  });

  it('retains typed failure and submission, with no success feedback or retry by Run', () => {
    const pending = preparing();
    if (pending.kind !== 'preparing') throw new Error('Expected preparing');
    const state = transitionLesson(pending, {
      kind: 'ComparisonFailed', attemptId: pending.attemptId, failure,
    });
    expect(state).toEqual({
      kind: 'unavailable', attemptId: pending.attemptId, submission: pending.submission, failure,
    });
    if (state.kind !== 'unavailable') throw new Error('Expected unavailable');
    expect(state.failure).toBe(failure);
    expect(state.submission).toBe(pending.submission);
    expect(getPredictionFeedback(state)).toBeNull();
    expect(transitionLesson(state, { kind: 'RunRequested' })).toBe(state);
    expect(transitionLesson(state, {
      kind: 'ComparisonReady', autoplay: false, attemptId: state.attemptId, comparison, transfer: transferEvidence,
    })).toBe(state);
  });

  it('rejects stale success and failure before and after reset plus a new Run', () => {
    const old = preparing();
    expect(transitionLesson(old, {
      kind: 'ComparisonReady', autoplay: false, attemptId: old.attemptId - 1, comparison, transfer: transferEvidence,
    })).toBe(old);
    expect(transitionLesson(old, {
      kind: 'ComparisonFailed', attemptId: old.attemptId + 1, failure,
    })).toBe(old);
    const reset = transitionLesson(old, { kind: 'ResetRequested' });
    expect(reset).toEqual({ kind: 'predicting', attemptId: 2, prediction: null });
    const staleEvents: LessonEvent[] = [
      { kind: 'ComparisonReady', autoplay: false, attemptId: old.attemptId, comparison, transfer: transferEvidence },
      { kind: 'ComparisonFailed', attemptId: old.attemptId, failure },
    ];
    expect(sequence(reset, ...staleEvents)).toBe(reset);
    const pending = sequence(reset,
      { kind: 'PredictionChosen', prediction: 'fades' },
      { kind: 'RunRequested' });
    expect(pending.attemptId).toBe(3);
    expect(sequence(pending, ...staleEvents)).toBe(pending);
    const state = active(transitionLesson(pending, {
      kind: 'ComparisonReady', autoplay: false, attemptId: pending.attemptId, comparison, transfer: transferEvidence,
    }));
    expect(state.submission).toEqual({ prediction: 'fades' });
    expect(state.comparison).toBe(comparison);
  });
});

describe('shared evidence playback', () => {
  it('shows the final paired sample manually without motion and unlocks results', () => {
    const start = ready();
    const state = active(transitionLesson(start, { kind: 'ShowFinalComparison' }));
    const lowerFinal = comparison.lowerResponse.samples.at(-1);
    const higherFinal = comparison.higherResponse.samples.at(-1);
    if (!lowerFinal || !higherFinal) throw new Error('Expected endpoint samples');
    expect(getComparisonDuration(comparison)).toBe(lowerFinal.tick * comparison.lowerResponse.config.step);
    expect(getPlaybackTime(state)).toBe(higherFinal.tick * comparison.higherResponse.config.step);
    expect(state.playback).toEqual({ kind: 'ended' });
    expect(state.progress).toEqual({ kind: 'results' });
    expect(getPredictionFeedback(state)).toContain('different outcomes');
    expect(state.comparison).toBe(comparison);
    expect(start.playback).toEqual({ kind: 'ready' });
    expect(start.progress).toEqual({ kind: 'exploring' });
    expect(transitionLesson(state, { kind: 'PlayRequested' })).toBe(state);
  });

  it('advances only while playing on the current attempt, then clamps at the endpoint', () => {
    const start = ready();
    const advance: LessonEvent = { kind: 'PlaybackAdvanced', attemptId: start.attemptId, delta: seconds(2) };
    expect(transitionLesson(start, advance)).toBe(start);
    let state = active(transitionLesson(start, { kind: 'PlayRequested' }));
    expect(state.playback).toEqual({ kind: 'playing', time: 0 });
    expect(transitionLesson(state, { ...advance, attemptId: start.attemptId - 1 })).toBe(state);
    state = active(sequence(state, advance, advance));
    expect(getPlaybackTime(state)).toBe(4);
    expect(state.progress.kind).toBe('exploring');
    const paused = active(transitionLesson(state, { kind: 'PauseRequested' }));
    expect(transitionLesson(paused, advance)).toBe(paused);
    state = active(sequence(paused,
      { kind: 'PlayRequested' },
      { kind: 'PlaybackAdvanced', attemptId: start.attemptId, delta: seconds(Number.MAX_VALUE) }));
    expect(state.playback).toEqual({ kind: 'ended' });
    expect(getPlaybackTime(state)).toBe(getComparisonDuration(comparison));
    expect(state.progress.kind).toBe('results');
    expect(transitionLesson(state, advance)).toBe(state);
    expect(state.comparison).toBe(comparison);
  });

  it.each(['SceneLeft', 'DocumentHidden'] as const)('pauses on %s and requires explicit resume', (kind) => {
    const start = ready();
    const playing = sequence(start,
      { kind: 'PlayRequested' },
      { kind: 'PlaybackAdvanced', attemptId: start.attemptId, delta: seconds(7) });
    const paused = active(transitionLesson(playing, { kind }));
    expect(paused.playback).toEqual({ kind: 'paused', time: 7 });
    expect(paused.progress.kind).toBe('exploring');
    expect(transitionLesson(paused, { kind })).toBe(paused);
    expect(transitionLesson(paused, {
      kind: 'PlaybackAdvanced', attemptId: start.attemptId, delta: seconds(10),
    })).toBe(paused);
    const resumed = active(transitionLesson(paused, { kind: 'PlayRequested' }));
    expect(resumed.playback).toEqual({ kind: 'playing', time: 7 });
    expect(resumed.comparison).toBe(comparison);
  });

  it('inspects absolute time while ready, playing, paused and ended, and clamps at duration', () => {
    let state = active(transitionLesson(ready(), { kind: 'TimeInspected', time: seconds(5) }));
    expect(state.playback).toEqual({ kind: 'paused', time: 5 });
    state = active(sequence(state,
      { kind: 'PlayRequested' },
      { kind: 'TimeInspected', time: seconds(3) }));
    expect(state.playback).toEqual({ kind: 'paused', time: 3 });
    state = active(transitionLesson(state, { kind: 'TimeInspected', time: seconds(1) }));
    expect(getPlaybackTime(state)).toBe(1);
    state = active(transitionLesson(state, { kind: 'TimeInspected', time: seconds(Number.MAX_VALUE) }));
    expect(state.playback).toEqual({ kind: 'ended' });
    expect(getPlaybackTime(state)).toBe(getComparisonDuration(comparison));
    expect(state.progress.kind).toBe('results');
    state = active(transitionLesson(state, { kind: 'TimeInspected', time: seconds(0) }));
    expect(state.playback).toEqual({ kind: 'paused', time: 0 });
    expect(state.progress.kind).toBe('results');
  });

  it('rejects frames from a previous attempt after reset and a new comparison', () => {
    const old = ready();
    const pending = sequence(old,
      { kind: 'ResetRequested' },
      { kind: 'PredictionChosen', prediction: 'grows' },
      { kind: 'RunRequested' });
    const state = sequence(pending,
      { kind: 'ComparisonReady', autoplay: false, attemptId: pending.attemptId, comparison, transfer: transferEvidence },
      { kind: 'PlayRequested' });
    expect(transitionLesson(state, {
      kind: 'PlaybackAdvanced', attemptId: old.attemptId, delta: seconds(20),
    })).toBe(state);
    expect(getPlaybackTime(active(transitionLesson(state, {
      kind: 'PlaybackAdvanced', attemptId: pending.attemptId, delta: seconds(2),
    })))).toBe(2);
  });
});

describe('feedback and participation', () => {
  it.each([
    ['fades', 'It faded in one configuration, but grew in the other. Removing the initial slowdown did not guarantee recovery.'],
    ['grows', 'It grew in one configuration, but faded in the other. A brief slowdown does not always produce a lasting jam.'],
    ['depends-or-unsure', 'The two configurations produced different outcomes. Here, changing the following-response parameter changed whether the disturbance grew or faded.'],
  ] satisfies readonly (readonly [PredictionChoice, string])[])('derives the accepted feedback for %s only after results', (prediction, feedback) => {
    const pending = sequence(createLessonState(),
      { kind: 'PredictionChosen', prediction }, { kind: 'RunRequested' });
    const start = transitionLesson(pending, {
      kind: 'ComparisonReady', autoplay: false, attemptId: pending.attemptId, comparison, transfer: transferEvidence,
    });
    expect(getPredictionFeedback(start)).toBeNull();
    expect(getPredictionFeedback(transitionLesson(start, { kind: 'ShowFinalComparison' }))).toBe(feedback);
  });

  it('requires results before explanation and explanation before transfer', () => {
    const start = ready();
    expect(transitionLesson(start, { kind: 'ExplanationOpened' })).toBe(start);
    expect(transitionLesson(start, { kind: 'TransferOpened' })).toBe(start);
    const results = transitionLesson(start, { kind: 'ShowFinalComparison' });
    expect(transitionLesson(results, { kind: 'TransferOpened' })).toBe(results);
    const explanation = active(transitionLesson(results, { kind: 'ExplanationOpened' }));
    expect(explanation.progress.kind).toBe('explanation');
    const state = active(transitionLesson(explanation, { kind: 'TransferOpened' }));
    expect(state.progress).toEqual({ kind: 'transfer', attempt: { kind: 'unanswered' } });
    expect(sequence(state,
      { kind: 'TransferSubmitted' }, { kind: 'SectionFinished' }, { kind: 'TransferRetried' })).toBe(state);
    expect(getTransferFeedback(state)).toBeNull();
  });

  it.each([
    { car: 'counterclockwise', region: 'clockwise' },
    { car: 'clockwise', region: 'counterclockwise' },
    { car: 'stays-put', region: 'stays-put' },
  ] satisfies TransferAnswer[])('assesses each direction and allows finishing after feedback: %j', answer => {
    const partial = transitionLesson(transfer(), {
      kind: 'TransferDirectionChosen', subject: 'car', direction: answer.car,
    });
    expect(transitionLesson(partial, { kind: 'TransferSubmitted' })).toBe(partial);
    const selected = transitionLesson(partial, {
      kind: 'TransferDirectionChosen', subject: 'region', direction: answer.region,
    });
    expect(getTransferFeedback(selected)).toBeNull();
    expect(transitionLesson(selected, { kind: 'SectionFinished' })).toBe(selected);

    const assessed = transitionLesson(selected, { kind: 'TransferSubmitted' });
    const feedback = getTransferFeedback(assessed);
    expect(feedback?.car.supported).toBe(answer.car === 'counterclockwise');
    expect(feedback?.region.supported).toBe(answer.region === 'clockwise');
    const complete = active(transitionLesson(assessed, { kind: 'SectionFinished' }));
    expect(complete.progress).toEqual({ kind: 'complete', attempt: { kind: 'assessed', answer } });
    expect(getTransferFeedback(complete)).toEqual(feedback);
  });

  it('clears stale feedback when either judgment changes and clears both judgments on retry', () => {
    const assessed = sequence(transfer(),
      { kind: 'TransferDirectionChosen', subject: 'car', direction: 'counterclockwise' },
      { kind: 'TransferDirectionChosen', subject: 'region', direction: 'clockwise' },
      { kind: 'TransferSubmitted' });
    expect(getTransferFeedback(assessed)?.car.supported).toBe(true);
    expect(getTransferFeedback(assessed)?.region.supported).toBe(true);

    for (const subject of ['car', 'region'] as const) {
      const revised = transitionLesson(assessed, {
        kind: 'TransferDirectionChosen', subject, direction: 'stays-put',
      });
      expect(getTransferFeedback(revised)).toBeNull();
      expect(transitionLesson(revised, { kind: 'SectionFinished' })).toBe(revised);
      const reassessed = transitionLesson(revised, { kind: 'TransferSubmitted' });
      expect(getTransferFeedback(reassessed)?.[subject].supported).toBe(false);
    }

    const retry = active(transitionLesson(assessed, { kind: 'TransferRetried' }));
    expect(retry.progress).toEqual({ kind: 'transfer', attempt: { kind: 'unanswered' } });
    expect(getTransferFeedback(retry)).toBeNull();
    expect(sequence(retry, { kind: 'TransferSubmitted' }, { kind: 'SectionFinished' })).toBe(retry);
  });

  it('retains comparison, held-out evidence and progress through replay, inspection and scene exit', () => {
    const results = transitionLesson(ready(), { kind: 'ShowFinalComparison' });
    const explanation = transitionLesson(results, { kind: 'ExplanationOpened' });
    const unanswered = transitionLesson(explanation, { kind: 'TransferOpened' });
    const partial = transitionLesson(unanswered, {
      kind: 'TransferDirectionChosen', subject: 'car', direction: 'clockwise',
    });
    const selected = transitionLesson(partial, {
      kind: 'TransferDirectionChosen', subject: 'region', direction: 'counterclockwise',
    });
    const assessed = transitionLesson(selected, { kind: 'TransferSubmitted' });
    const complete = transitionLesson(assessed, { kind: 'SectionFinished' });

    for (const milestone of [results, explanation, unanswered, partial, selected, assessed, complete]) {
      const before = active(milestone);
      let state = active(transitionLesson(before, { kind: 'ReplayRequested' }));
      expect(state.playback).toEqual({ kind: 'playing', time: 0 });
      const events: LessonEvent[] = [
        { kind: 'PlaybackAdvanced', attemptId: state.attemptId, delta: seconds(5) },
        { kind: 'SceneLeft' },
        { kind: 'TimeInspected', time: seconds(2) },
        { kind: 'PlayRequested' },
        { kind: 'DocumentHidden' },
        { kind: 'ShowFinalComparison' },
      ];
      for (const event of events) {
        state = active(transitionLesson(state, event));
        expect(state.comparison).toBe(before.comparison);
        expect(state.transfer).toBe(before.transfer);
        expect(state.progress).toBe(before.progress);
        expect(state.submission).toBe(before.submission);
      }
    }
    expect(sequence(complete,
      { kind: 'ExplanationOpened' }, { kind: 'TransferOpened' },
      { kind: 'TransferDirectionChosen', subject: 'car', direction: 'stays-put' },
      { kind: 'TransferRetried' }, { kind: 'SectionFinished' })).toBe(complete);
  });

  it('ignores activity actions outside their states and navigation never advances progress', () => {
    const unavailable = transitionLesson(preparing(), { kind: 'ComparisonFailed', attemptId: 1, failure });
    const actions: LessonEvent[] = [
      { kind: 'ExplanationOpened' }, { kind: 'TransferOpened' },
      { kind: 'TransferDirectionChosen', subject: 'car', direction: 'clockwise' },
      { kind: 'TransferSubmitted' }, { kind: 'TransferRetried' }, { kind: 'SectionFinished' },
    ];
    for (const state of [createLessonState(), preparing(), unavailable, ready()]) {
      for (const event of actions) expect(transitionLesson(state, event)).toBe(state);
    }
    const start = ready();
    expect(sequence(start, { kind: 'SceneLeft' }, { kind: 'DocumentHidden' })).toBe(start);
  });

  it('reset clears answers and both kinds of evidence while invalidating pending preparation', () => {
    const pending = preparing();
    const unavailable = transitionLesson(pending, { kind: 'ComparisonFailed', attemptId: 1, failure });
    const complete = sequence(transfer(),
      { kind: 'TransferDirectionChosen', subject: 'car', direction: 'clockwise' },
      { kind: 'TransferDirectionChosen', subject: 'region', direction: 'clockwise' },
      { kind: 'TransferSubmitted' }, { kind: 'SectionFinished' });
    for (const state of [createLessonState(), pending, unavailable, ready(), complete]) {
      const reset = transitionLesson(state, { kind: 'ResetRequested' });
      expect(reset).toEqual({ kind: 'predicting', attemptId: state.attemptId + 1, prediction: null });
      expect(getTransferFeedback(reset)).toBeNull();
      expect(getPredictionFeedback(reset)).toBeNull();
    }
  });
});
