import { expect, it } from 'vitest';
import {
  canOpenPassengerTransfer, canOpenSynthesis, initialPassengerAttempt, transitionPassengers,
} from './lesson';

it('shows the areas before average waits and keeps the prediction through the reveal', () => {
  const predicted = transitionPassengers(initialPassengerAttempt, { kind: 'submit-prediction', answer: 'same' });
  const drawn = transitionPassengers(predicted, { kind: 'place-passenger' });
  const earlyAverage = transitionPassengers(drawn, { kind: 'show-average-waits' });
  expect(earlyAverage.waitingEvidence).toBe('timeline');
  expect(canOpenPassengerTransfer(earlyAverage)).toBe(false);

  const areas = transitionPassengers(earlyAverage, { kind: 'show-waiting-areas' });
  expect(areas.waitingEvidence).toBe('waiting-areas');
  expect(canOpenPassengerTransfer(areas)).toBe(false);
  const revealed = transitionPassengers(areas, { kind: 'show-average-waits' });
  expect(canOpenPassengerTransfer(revealed)).toBe(true);
  expect(revealed.prediction).toBe('same');
  expect(revealed.sample).toEqual(drawn.sample);
});

it('replays the original paired arrival after reset and keeps revealed evidence', () => {
  const first = transitionPassengers(initialPassengerAttempt, { kind: 'place-passenger' });
  const second = transitionPassengers(first, { kind: 'place-passenger' });
  expect(first.sample?.drawNumber).toBe(1);
  expect(first.sample?.arrivals.regular.arrivalMinute).toBe(first.sample?.arrivals.uneven.arrivalMinute);
  expect(first.sample?.arrivals.regular.nextBusMinute).toBe(5);
  expect(first.sample?.arrivals.uneven.nextBusMinute).toBe(10);
  expect(second.sample?.drawNumber).toBe(2);
  expect(second.sample?.arrivals).not.toEqual(first.sample?.arrivals);

  const areas = transitionPassengers(second, { kind: 'show-waiting-areas' });
  const revealed = transitionPassengers(areas, { kind: 'show-average-waits' });
  expect(canOpenPassengerTransfer(revealed)).toBe(false);
  const reset = transitionPassengers(revealed, { kind: 'reset-passenger-arrivals' });
  expect(reset.sample).toBeNull();
  expect(reset.waitingEvidence).toBe('average-waits');
  const replayed = transitionPassengers(reset, { kind: 'place-passenger' });
  expect(replayed.sample).toEqual(first.sample);

  const predicted = transitionPassengers(replayed, { kind: 'submit-prediction', answer: 'regular' });
  expect(canOpenPassengerTransfer(predicted)).toBe(true);
});

it('keeps a page-mode transfer answer separate from waiting progress and the selected arrival rule', () => {
  const answered = transitionPassengers(initialPassengerAttempt, { kind: 'submit-transfer', answer: 'uneven' });
  expect(answered.transferAnswer).toBe('uneven');
  expect(canOpenPassengerTransfer(answered)).toBe(false);
  expect(canOpenSynthesis(answered)).toBe(false);
  const inspected = transitionPassengers(answered, { kind: 'inspect-timetable-arrivals' });
  expect(inspected.transferArrivals).toEqual({ kind: 'compared', selected: 'timetable-aware' });
  expect(canOpenSynthesis(inspected)).toBe(true);

  const random = transitionPassengers(inspected, { kind: 'inspect-random-arrivals' });
  expect(random.transferArrivals).toEqual({ kind: 'compared', selected: 'random' });
  expect(canOpenSynthesis(random)).toBe(true);
  const resubmitted = transitionPassengers(random, { kind: 'submit-transfer', answer: 'regular' });
  expect(resubmitted.transferAnswer).toBe('uneven');
});
