import { LOWER_DEMAND_ROUTES, TRANSFER_ROUTES } from '../model/config';
import { minimumTimeSplit, routeSplit } from '../model/model';
import type { TransferAttempt, TransferEvent } from './transfer-types';

const start = routeSplit(TRANSFER_ROUTES, 0);
const moved = minimumTimeSplit(TRANSFER_ROUTES);

export const TRANSFER_EVIDENCE = {
  start,
  moved,
  savedOnAVehicleMinutesPerHour: moved.tripsPerHourOnA * (start.minutesOnA - moved.minutesOnA),
  addedOnBVehicleMinutesPerHour: moved.tripsPerHourOnB * (moved.minutesOnB - start.minutesOnA),
  lowerDemand: {
    start: routeSplit(LOWER_DEMAND_ROUTES, 0),
    moved: routeSplit(LOWER_DEMAND_ROUTES, moved.tripsPerHourOnB),
  },
} as const;

export const initialTransferAttempt: TransferAttempt = { kind: 'awaiting-reason' };

export function transitionTransfer(attempt: TransferAttempt, event: TransferEvent): TransferAttempt {
  switch (event.kind) {
    case 'submit-reason':
      return attempt.kind === 'awaiting-reason'
        ? { kind: 'awaiting-switch-answer', reason: event.reason }
        : attempt;
    case 'submit-switch-answer':
      return attempt.kind === 'awaiting-switch-answer'
        ? { kind: 'complete', reason: attempt.reason, switchAnswer: event.answer }
        : attempt;
    case 'retry':
      return initialTransferAttempt;
  }
}
