import type { Dispatch } from 'react';
import type { LessonEvent } from '../lesson/types';

export type SceneId = 'prediction' | 'comparison' | 'explanation' | 'transfer';
export type LessonDispatch = Dispatch<LessonEvent>;
export type Navigate = (scene: SceneId) => void;
export type TracePath = Readonly<{ vehicleIndex: number; color: string; d: string }>;
