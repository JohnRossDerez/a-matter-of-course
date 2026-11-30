import type { Direction } from '../lesson/transfer-types';
import type { PredictionChoice } from '../lesson/types';
import { COMPARISON_DISTURBANCE, RING_PRESETS } from '../simulation/config';
import { createInitialState } from '../simulation/model';

export const PLAYBACK_SCALE = 20;

export const TRACE_SAMPLE_SECONDS = 0.5;
export const TRACE = { width: 600, height: 170, left: 44, right: 16, top: 12, bottom: 34 };
export const SPEED_COLORS = { slow: '#a46713', medium: '#c59445', fast: '#707982', tag: '#175eb8' };
export const PREDICTION_CHOICES: readonly PredictionChoice[] = ['fades', 'grows', 'depends-or-unsure'];

export const INITIAL_PREVIEW = createInitialState(
  RING_PRESETS.lowerResponse,
  COMPARISON_DISTURBANCE,
);

export const MIN_VISIBLE_SCENE_PIXELS = 1;

export const TRANSFER_DIRECTIONS = [
  'clockwise',
  'counterclockwise',
  'stays-put',
] as const satisfies readonly Direction[];
