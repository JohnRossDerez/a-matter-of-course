import type { ShortcutAllocation } from '../model/types';

export type ShortcutPrediction = 'faster' | 'same' | 'slower';
export type ShortcutTransferAnswer = 'always-faster' | 'always-slower' | 'depends-on-demand';

export type ShortcutAttempt = Readonly<{
  allocation: ShortcutAllocation | { kind: 'equilibrium' };
  transferAnswer: ShortcutTransferAnswer | null;
}> & (
  | Readonly<{ kind: 'awaiting-prediction' }>
  | Readonly<{ kind: 'experiment'; prediction: ShortcutPrediction }>
  | Readonly<{ kind: 'revealed'; prediction: ShortcutPrediction }>
);

export type ShortcutEvent =
  | Readonly<{ kind: 'submit-prediction'; prediction: ShortcutPrediction }>
  | Readonly<{ kind: 'open-shortcut' }>
  | Readonly<{ kind: 'close-shortcut' }>
  | Readonly<{ kind: 'change-allocation'; tripsPerHourOnShortcut: number }>
  | Readonly<{ kind: 'reveal-equilibrium' }>
  | Readonly<{ kind: 'submit-transfer'; answer: ShortcutTransferAnswer }>;

export type ShortcutSceneId = 'shortcut-prediction' | 'shortcut-experiment' | 'shortcut-transfer';
