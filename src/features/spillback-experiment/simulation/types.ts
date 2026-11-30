export type RoadSnapshot = Readonly<{
  tick: number;
  occupancy: readonly number[];
  waitingOutside: number;
  attemptedArrivals: number;
  departures: number;
}>;

export type RoadStepInput = Readonly<{
  attemptedArrivals: number;
  exit: 'open' | 'closed';
}>;

export type RoadStep = Readonly<{
  snapshot: RoadSnapshot;
  // All amounts are vehicle-equivalents during this step.
  flow: Readonly<{
    entered: number;
    betweenCells: readonly number[];
    departed: number;
  }>;
}>;
