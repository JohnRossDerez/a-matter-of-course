import type { RingConfig, RingVehicle } from '../simulation/types';
import type { MetersPerSecond, Seconds } from '../simulation/units';

export type Direction = 'clockwise' | 'counterclockwise' | 'stays-put';
export type TransferAnswer = Readonly<{ car: Direction; region: Direction }>;
export type TransferDraft = Readonly<{ car: Direction | null; region: Direction | null }>;
export type SlowRegion = Readonly<{
  start: number;
  end: number;
  center: number;
  count: number;
}>;
export type TransferMoment = Readonly<{
  time: Seconds;
  vehicles: readonly RingVehicle[];
  region: SlowRegion;
}>;
export type TransferEvidence = Readonly<{
  config: RingConfig;
  moments: readonly [TransferMoment, TransferMoment];
  slowBelow: MetersPerSecond;
  carTravel: number;
  regionShift: number;
}>;
