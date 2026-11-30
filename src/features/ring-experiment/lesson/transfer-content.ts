import type { Direction } from './transfer-types';

export const DIRECTION_LABELS: Record<Direction, string> = {
  clockwise: 'Clockwise',
  counterclockwise: 'Counterclockwise',
  'stays-put': 'Stays put',
};

export const TRANSFER_FEEDBACK = {
  car: {
    correct: 'Yes. The blue car moves counterclockwise, along the road with the other cars.',
    'stays-put': 'The blue car changes road position. It moves counterclockwise; its blue outline follows its identity, even as its speed changes.',
    clockwise: 'The blue car moves counterclockwise. Compare its position with the fixed 0 m mark in both moments.',
  },
  region: {
    correct: 'Yes. The center of the slow cars moves clockwise while cars pass counterclockwise through the region.',
    'stays-put': 'The slow region changes road position. Its center shifts clockwise relative to the fixed 0 m mark.',
    counterclockwise: 'The slow region moves clockwise, opposite to the cars. Different cars become slow as they reach it.',
  },
};
