export type BusGap = Readonly<{ startsAt: number; endsAt: number; minutes: number }>;

export type BusSchedule = Readonly<{
  gaps: readonly BusGap[];
  periodMinutes: number;
  busesPerHour: number;
  expectedWaitMinutes: number;
}>;

export type PassengerArrival = Readonly<{
  arrivalMinute: number;
  nextBusMinute: number;
  waitMinutes: number;
}>;
