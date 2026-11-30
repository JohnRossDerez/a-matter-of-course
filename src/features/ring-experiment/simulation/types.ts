import type {
  Meters,
  MetersPerSecond,
  MetersPerSecondSquared,
  Seconds,
} from './units';
export type RingConfig = Readonly<{
  vehicleCount: number;
  circumference: Meters;
  vehicleLength: Meters;
  desiredSpeed: MetersPerSecond;
  headway: Seconds;
  minimumGap: Meters;
  braking: MetersPerSecondSquared;
  response: MetersPerSecondSquared;
  step: Seconds;
  duration: Seconds;
}>;

export type RingVehicle = Readonly<{
  position: Meters;
  speed: MetersPerSecond;
}>;

export type RingState = Readonly<{
  tick: number;
  vehicles: readonly RingVehicle[];
}>;

export type RingDiagnostics = Readonly<{
  initialSpeedSd: MetersPerSecond;
  finalSpeedSd: MetersPerSecond;
  minimumBoundaryGap: Meters;
  minimumSweptGap: Meters;
}>;

export type RingRun = Readonly<{
  config: RingConfig;
  samples: readonly RingState[];
  diagnostics: RingDiagnostics;
}>;

export type RingComparison = Readonly<{
  lowerResponse: RingRun;
  higherResponse: RingRun;
}>;

export type Disturbance =
  | Readonly<{ kind: 'none' }>
  | Readonly<{
    kind: 'speed-reduction';
    vehicleIndex: number;
    amount: MetersPerSecond;
  }>;

type Values = Readonly<Record<string, number>>;

export type TrajectoryFailure =
  | Readonly<{
    kind: 'nonfinite-calculation';
    values: Values;
  }>
  | Readonly<{
    kind: 'nonpositive-trajectory-gap';
    gap: number;
    time: number;
  }>;

export type RingFailure =
  | Readonly<{
    kind: 'invalid-initial-state';
    reason: string;
  }>
  | (TrajectoryFailure & Readonly<{
    tick: number;
    vehicleIndex: number;
  }>);

export type Result<T, E = RingFailure> =
  | Readonly<{ kind: 'success'; value: T }>
  | Readonly<{ kind: 'failure'; error: E }>;

export type BallisticInput = Readonly<{
  speed: MetersPerSecond;
  acceleration: MetersPerSecondSquared;
}>;

export type BallisticEndpoint = Readonly<{
  distance: Meters;
  speed: MetersPerSecond;
}>;

export type SweptGap = Readonly<{
  gap: Meters;
  time: Seconds;
}>;

export type RingStep = Readonly<{
  state: RingState;
  minimumSweptGap: Meters;
}>;

export type ComparisonFailure =
  | Readonly<{
    kind: 'response-failure';
    response: 'lowerResponse' | 'higherResponse';
    cause: RingFailure;
  }>
  | Readonly<{
    kind: 'unexpected-comparison';
    lowerFinalSd: number;
    higherFinalSd: number;
  }>;
