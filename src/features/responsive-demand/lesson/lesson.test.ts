import { expect, it } from 'vitest';
import { canOpenDemandTransfer, initialDemandAttempt, projectDemandResponse, transitionDemand } from './lesson';

it('shows the improved road at fixed demand before the responsive comparison', () => {
  const improved = transitionDemand(initialDemandAttempt, { kind: 'improve-road' });
  expect(improved.provision).toBe('improved');
  expect(projectDemandResponse(improved.response)).toEqual({ kind: 'unseen', selected: 'fixed' });
  expect(canOpenDemandTransfer(improved)).toBe(false);

  const predicted = transitionDemand(improved, { kind: 'submit-prediction', prediction: 'at-least-original' });
  expect(canOpenDemandTransfer(predicted)).toBe(false);
  const compared = transitionDemand(predicted, { kind: 'let-demand-respond' });
  expect(projectDemandResponse(compared.response)).toEqual({ kind: 'compared', selected: 'responsive' });
  expect(compared.prediction).toBe('at-least-original');
  expect(canOpenDemandTransfer(compared)).toBe(true);

  const fixed = transitionDemand(compared, { kind: 'hold-trips-fixed' });
  expect(projectDemandResponse(fixed.response)).toEqual({ kind: 'compared', selected: 'fixed' });
  expect(canOpenDemandTransfer(fixed)).toBe(true);
});

it('allows page readers to inspect the response before predicting', () => {
  const compared = transitionDemand(initialDemandAttempt, { kind: 'let-demand-respond' });
  expect(projectDemandResponse(compared.response).selected).toBe('responsive');
  expect(canOpenDemandTransfer(compared)).toBe(false);

  const predicted = transitionDemand(compared, { kind: 'submit-prediction', prediction: 'between-comparisons' });
  expect(canOpenDemandTransfer(predicted)).toBe(true);
  const submittedAgain = transitionDemand(predicted, { kind: 'submit-prediction', prediction: 'at-most-fixed' });
  expect(submittedAgain.prediction).toBe('between-comparisons');
});

it('retains a transfer answer submitted before any other activity', () => {
  const answered = transitionDemand(initialDemandAttempt, { kind: 'submit-transfer', answer: 'more-network-trips' });
  expect(answered.transferAnswer).toBe('more-network-trips');
  expect(canOpenDemandTransfer(answered)).toBe(false);
  const fixed = transitionDemand(answered, { kind: 'hold-trips-fixed' });
  expect(fixed.response.kind).toBe('unseen');
  const compared = transitionDemand(fixed, { kind: 'let-demand-respond' });
  const submittedAgain = transitionDemand(compared, { kind: 'submit-transfer', answer: 'both' });
  expect(submittedAgain.transferAnswer).toBe('more-network-trips');
});
