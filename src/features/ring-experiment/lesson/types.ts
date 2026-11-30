import type { ComparisonFailure, RingComparison, RingFailure } from '../simulation/types';
import type { Seconds } from '../simulation/units';


import type { Direction, TransferAnswer, TransferDraft, TransferEvidence } from './transfer-types';

export type PredictionChoice = 'fades' | 'grows' | 'depends-or-unsure';
export type { TransferAnswer } from './transfer-types';
export type LessonFailure = ComparisonFailure | Readonly<{ kind: 'transfer-failure'; cause: RingFailure }>;

export type PredictionSubmission = Readonly<{
  prediction: PredictionChoice;
  reason?: string;
}>;

export type Playback =
  | Readonly<{ kind: 'ready' }>
  | Readonly<{ kind: 'playing'; time: Seconds }>
  | Readonly<{ kind: 'paused'; time: Seconds }>
  | Readonly<{ kind: 'ended' }>;

export type TransferAttempt =
  | Readonly<{ kind: 'unanswered' }>
  | Readonly<{ kind: 'drafting'; draft: TransferDraft }>
  | Readonly<{ kind: 'selected'; answer: TransferAnswer }>
  | Readonly<{ kind: 'assessed'; answer: TransferAnswer }>;

export type LessonProgress =
  | Readonly<{ kind: 'exploring' }>
  | Readonly<{ kind: 'results' }>
  | Readonly<{ kind: 'explanation' }>
  | Readonly<{ kind: 'transfer'; attempt: TransferAttempt }>
  | Readonly<{
    kind: 'complete';
    attempt: Extract<TransferAttempt, { kind: 'assessed' }>;
  }>;

export type LessonState = Readonly<{ attemptId: number }> & (
  | Readonly<{
    kind: 'predicting';
    prediction: PredictionChoice | null;
    reason?: string;
  }>
  | Readonly<{ kind: 'preparing'; submission: PredictionSubmission }>
  | Readonly<{
    kind: 'unavailable';
    submission: PredictionSubmission;
    failure: LessonFailure;
  }>
  | Readonly<{
    kind: 'active';
    submission: PredictionSubmission;
    comparison: RingComparison;
    transfer: TransferEvidence;
    playback: Playback;
    progress: LessonProgress;
  }>
);

export type ActiveLesson = Extract<LessonState, { kind: 'active' }>;

export type LessonEvent =
  | Readonly<{ kind: 'PredictionChosen'; prediction: PredictionChoice }>
  | Readonly<{ kind: 'ReasonEdited'; reason: string }>
  | Readonly<{ kind: 'RunRequested' }>
  | Readonly<{ kind: 'ComparisonReady'; attemptId: number; autoplay: boolean; comparison: RingComparison; transfer: TransferEvidence }>
  | Readonly<{ kind: 'ComparisonFailed'; attemptId: number; failure: LessonFailure }>
  | Readonly<{ kind: 'PlayRequested' }>
  | Readonly<{ kind: 'PauseRequested' }>
  | Readonly<{ kind: 'TimeInspected'; time: Seconds }>
  | Readonly<{ kind: 'ReplayRequested' }>
  | Readonly<{ kind: 'PlaybackAdvanced'; attemptId: number; delta: Seconds }>
  | Readonly<{ kind: 'ShowFinalComparison' }>
  | Readonly<{ kind: 'SceneLeft' }>
  | Readonly<{ kind: 'DocumentHidden' }>
  | Readonly<{ kind: 'ExplanationOpened' }>
  | Readonly<{ kind: 'TransferOpened' }>
  | Readonly<{ kind: 'TransferDirectionChosen'; subject: 'car' | 'region'; direction: Direction }>
  | Readonly<{ kind: 'TransferSubmitted' }>
  | Readonly<{ kind: 'TransferRetried' }>
  | Readonly<{ kind: 'SectionFinished' }>
  | Readonly<{ kind: 'ResetRequested' }>;
