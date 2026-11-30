import { HIGH_DEMAND_TRIPS_PER_HOUR, LOW_DEMAND_TRIPS_PER_HOUR } from '../model/config';
import { compareShortcut, shortcutEquilibrium } from '../model/model';
import type { ShortcutAttempt, ShortcutEvent } from './types';

const closedShortcut = { kind: 'closed' } as const;

export const SHORTCUT_EVIDENCE = {
  highDemand: {
    closed: shortcutEquilibrium(HIGH_DEMAND_TRIPS_PER_HOUR, 'closed'),
    open: shortcutEquilibrium(HIGH_DEMAND_TRIPS_PER_HOUR, 'open'),
  },
  lowDemand: {
    closed: shortcutEquilibrium(LOW_DEMAND_TRIPS_PER_HOUR, 'closed'),
    open: shortcutEquilibrium(LOW_DEMAND_TRIPS_PER_HOUR, 'open'),
  },
} as const;

export const initialShortcutAttempt: ShortcutAttempt = {
  kind: 'awaiting-prediction', allocation: closedShortcut, transferAnswer: null,
};

export function currentShortcutComparison(attempt: ShortcutAttempt) {
  if (attempt.allocation.kind === 'closed') {
    return SHORTCUT_EVIDENCE.highDemand.closed;
  }
  return attempt.allocation.kind === 'equilibrium'
    ? SHORTCUT_EVIDENCE.highDemand.open
    : compareShortcut(HIGH_DEMAND_TRIPS_PER_HOUR, attempt.allocation);
}

export function transitionShortcut(attempt: ShortcutAttempt, event: ShortcutEvent): ShortcutAttempt {
  switch (event.kind) {
    case 'submit-prediction':
      return attempt.kind === 'awaiting-prediction'
        ? { ...attempt, kind: 'experiment', prediction: event.prediction }
        : attempt;
    case 'open-shortcut':
      return attempt.allocation.kind === 'closed'
        ? { ...attempt, allocation: { kind: 'open', tripsPerHourOnShortcut: 0 } }
        : attempt;
    case 'close-shortcut':
      return attempt.allocation.kind !== 'closed' ? { ...attempt, allocation: closedShortcut } : attempt;
    case 'change-allocation':
      return attempt.allocation.kind !== 'closed'
        ? { ...attempt, allocation: { kind: 'open', tripsPerHourOnShortcut: event.tripsPerHourOnShortcut } }
        : attempt;
    case 'reveal-equilibrium':
      if (attempt.allocation.kind === 'closed') return attempt;
      return attempt.kind === 'experiment'
        ? { ...attempt, kind: 'revealed', allocation: { kind: 'equilibrium' } }
        : { ...attempt, allocation: { kind: 'equilibrium' } };
    case 'submit-transfer':
      return attempt.transferAnswer === null
        ? { ...attempt, transferAnswer: event.answer }
        : attempt;
  }
}
