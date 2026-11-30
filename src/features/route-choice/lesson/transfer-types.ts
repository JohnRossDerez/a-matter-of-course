import type { groupOptions, switchOptions } from './transfer-content';

export type GroupReason = (typeof groupOptions)[number]['id'];
export type IndividualAnswer = (typeof switchOptions)[number]['id'];

export type TransferAttempt =
  | Readonly<{ kind: 'awaiting-reason' }>
  | Readonly<{ kind: 'awaiting-switch-answer'; reason: GroupReason }>
  | Readonly<{ kind: 'complete'; reason: GroupReason; switchAnswer: IndividualAnswer }>;

export type TransferEvent =
  | Readonly<{ kind: 'submit-reason'; reason: GroupReason }>
  | Readonly<{ kind: 'submit-switch-answer'; answer: IndividualAnswer }>
  | Readonly<{ kind: 'retry' }>;
