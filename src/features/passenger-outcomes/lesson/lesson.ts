import { INITIAL_PASSENGER_SEED, TRANSFER_GAPS, WAITING_GAPS } from '../model/config';
import { createBusSchedule, drawPassengerArrival } from '../model/model';
import type { PassengerAttempt, PassengerEvent } from './types';

export const WAITING_TIMETABLES = {
  regular: createBusSchedule(WAITING_GAPS.regular),
  uneven: createBusSchedule(WAITING_GAPS.uneven),
} as const;

export const TRANSFER_TIMETABLES = {
  uneven: createBusSchedule(TRANSFER_GAPS.uneven),
  regular: createBusSchedule(TRANSFER_GAPS.regular),
} as const;

export const initialPassengerAttempt: PassengerAttempt = {
  prediction: null,
  sample: null,
  waitingEvidence: 'timeline',
  transferAnswer: null,
  transferArrivals: { kind: 'random-only' },
};

export function canOpenPassengerTransfer(attempt: PassengerAttempt): boolean {
  return attempt.prediction !== null && attempt.waitingEvidence === 'average-waits';
}

export function canOpenSynthesis(attempt: PassengerAttempt): boolean {
  return attempt.transferAnswer !== null && attempt.transferArrivals.kind === 'compared';
}

export function transitionPassengers(attempt: PassengerAttempt, event: PassengerEvent): PassengerAttempt {
  switch (event.kind) {
    case 'submit-prediction':
      return attempt.prediction === null ? { ...attempt, prediction: event.answer } : attempt;
    case 'place-passenger': {
      const seed = attempt.sample?.nextSeed ?? INITIAL_PASSENGER_SEED;
      const { nextSeed, arrivals: [regular, uneven] } = drawPassengerArrival(
        [WAITING_TIMETABLES.regular, WAITING_TIMETABLES.uneven], seed,
      );
      return {
        ...attempt,
        sample: { arrivals: { regular, uneven }, nextSeed, drawNumber: (attempt.sample?.drawNumber ?? 0) + 1 },
      };
    }
    case 'reset-passenger-arrivals':
      return { ...attempt, sample: null };
    case 'show-waiting-areas':
      return attempt.waitingEvidence === 'timeline' ? { ...attempt, waitingEvidence: 'waiting-areas' } : attempt;
    case 'show-average-waits':
      return attempt.waitingEvidence === 'waiting-areas' ? { ...attempt, waitingEvidence: 'average-waits' } : attempt;
    case 'submit-transfer':
      return attempt.transferAnswer === null ? { ...attempt, transferAnswer: event.answer } : attempt;
    case 'inspect-timetable-arrivals':
      return { ...attempt, transferArrivals: { kind: 'compared', selected: 'timetable-aware' } };
    case 'inspect-random-arrivals':
      return attempt.transferArrivals.kind === 'compared'
        ? { ...attempt, transferArrivals: { kind: 'compared', selected: 'random' } }
        : attempt;
  }
}
