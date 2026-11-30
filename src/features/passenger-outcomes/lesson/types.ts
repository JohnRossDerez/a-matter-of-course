import type { PassengerArrival } from '../model/types';

export type WaitChoice = 'regular' | 'uneven' | 'same';
export type WaitingEvidence = 'timeline' | 'waiting-areas' | 'average-waits';

type PairedPassengerSample = Readonly<{
  drawNumber: number;
  nextSeed: number;
  arrivals: Readonly<{
    regular: PassengerArrival;
    uneven: PassengerArrival;
  }>;
}>;

type TransferArrivals =
  | Readonly<{ kind: 'random-only' }>
  | Readonly<{ kind: 'compared'; selected: 'random' | 'timetable-aware' }>;

export type PassengerAttempt = Readonly<{
  prediction: WaitChoice | null;
  sample: PairedPassengerSample | null;
  waitingEvidence: WaitingEvidence;
  transferAnswer: WaitChoice | null;
  transferArrivals: TransferArrivals;
}>;

export type PassengerEvent =
  | Readonly<{ kind: 'submit-prediction'; answer: WaitChoice }>
  | Readonly<{ kind: 'place-passenger' }>
  | Readonly<{ kind: 'reset-passenger-arrivals' }>
  | Readonly<{ kind: 'show-waiting-areas' }>
  | Readonly<{ kind: 'show-average-waits' }>
  | Readonly<{ kind: 'submit-transfer'; answer: WaitChoice }>
  | Readonly<{ kind: 'inspect-timetable-arrivals' }>
  | Readonly<{ kind: 'inspect-random-arrivals' }>;

export type PassengerSceneId = 'passenger-crossing' | 'passenger-waiting' | 'passenger-transfer';
