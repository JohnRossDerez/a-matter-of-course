import { expect, it } from 'vitest';
import { initialTransferAttempt, TRANSFER_EVIDENCE, transitionTransfer } from './transfer';
import type { GroupReason, IndividualAnswer } from './transfer-types';

const answers: ReadonlyArray<readonly [GroupReason, IndividualAnswer]> = [
  ['savings-on-a-outweigh-loss-on-b', 'saves-time'],
  ['trip-count-unchanged', 'does-not-save-time'],
  ['trips-on-b-take-longer', 'does-not-save-time'],
];

it.each(answers)('keeps the reason %s beside the submitted switch answer', (reason, answer) => {
  const afterReason = transitionTransfer(initialTransferAttempt, { kind: 'submit-reason', reason });
  expect(afterReason).toEqual({ kind: 'awaiting-switch-answer', reason });

  const complete = transitionTransfer(afterReason, { kind: 'submit-switch-answer', answer });
  expect(complete).toEqual({ kind: 'complete', reason, switchAnswer: answer });
  expect(transitionTransfer(complete, { kind: 'retry' })).toEqual(initialTransferAttempt);
});

it('requires a reason first and preserves it when submitted again', () => {
  expect(transitionTransfer(initialTransferAttempt, { kind: 'submit-switch-answer', answer: 'saves-time' }))
    .toEqual(initialTransferAttempt);

  const afterReason = transitionTransfer(initialTransferAttempt, {
    kind: 'submit-reason', reason: 'trip-count-unchanged',
  });
  expect(transitionTransfer(afterReason, {
    kind: 'submit-reason', reason: 'savings-on-a-outweigh-loss-on-b',
  })).toEqual(afterReason);
  expect(transitionTransfer(afterReason, { kind: 'retry' })).toEqual(initialTransferAttempt);
});

it('accounts for time saved by travelers who stay and time added for the group that moves', () => {
  expect(TRANSFER_EVIDENCE.savedOnAVehicleMinutesPerHour).toBe(2880);
  expect(TRANSFER_EVIDENCE.addedOnBVehicleMinutesPerHour).toBe(2160);
  expect(TRANSFER_EVIDENCE.moved.minutesOnB - TRANSFER_EVIDENCE.moved.minutesOnA).toBe(12);
  expect(TRANSFER_EVIDENCE.lowerDemand.start.meanMinutes).toBe(10);
  expect(TRANSFER_EVIDENCE.lowerDemand.moved).toMatchObject({
    tripsPerHourOnB: TRANSFER_EVIDENCE.moved.tripsPerHourOnB,
    meanMinutes: 12.1,
  });
});
