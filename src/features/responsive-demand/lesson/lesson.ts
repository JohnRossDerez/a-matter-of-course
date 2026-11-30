import type { DemandAttempt, DemandEvent, DemandResponseProjection } from './types';

export const initialDemandAttempt: DemandAttempt = {
  provision: 'original',
  prediction: null,
  response: { kind: 'unseen' },
  transferAnswer: null,
};

export function projectDemandResponse(response: DemandAttempt['response']): DemandResponseProjection {
  return response.kind === 'compared' ? response : { kind: 'unseen', selected: 'fixed' };
}

export function canOpenDemandTransfer(attempt: DemandAttempt): boolean {
  return attempt.prediction !== null && attempt.response.kind === 'compared';
}

export function transitionDemand(attempt: DemandAttempt, event: DemandEvent): DemandAttempt {
  switch (event.kind) {
    case 'improve-road':
      return { ...attempt, provision: 'improved' };
    case 'submit-prediction':
      return attempt.prediction === null ? { ...attempt, prediction: event.prediction } : attempt;
    case 'let-demand-respond':
      return { ...attempt, response: { kind: 'compared', selected: 'responsive' } };
    case 'hold-trips-fixed':
      return attempt.response.kind === 'compared'
        ? { ...attempt, response: { kind: 'compared', selected: 'fixed' } }
        : attempt;
    case 'submit-transfer':
      return attempt.transferAnswer === null ? { ...attempt, transferAnswer: event.answer } : attempt;
  }
}
