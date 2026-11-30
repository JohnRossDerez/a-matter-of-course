import { TIMETABLE_LEAD_MINUTES } from './config';
import type { BusSchedule, PassengerArrival } from './types';

const seedRange = 2 ** 32;

export function createBusSchedule(gapMinutes: readonly number[]): BusSchedule {
  if (gapMinutes.length === 0) throw new RangeError('A bus schedule needs at least one gap.');

  let periodMinutes = 0;
  const gaps = gapMinutes.map(minutes => {
    if (!Number.isFinite(minutes) || minutes <= 0) throw new RangeError('Bus gaps must be positive and finite.');
    const startsAt = periodMinutes;
    periodMinutes += minutes;
    if (!Number.isFinite(periodMinutes) || periodMinutes <= startsAt) {
      throw new RangeError('Bus timestamps must remain finite and strictly increasing.');
    }
    return { startsAt, endsAt: periodMinutes, minutes };
  });
  const busesPerHour = (60 / periodMinutes) * gaps.length;
  const expectedWaitMinutes = gaps.reduce((mean, gap) => mean + (gap.minutes / periodMinutes) * (gap.minutes / 2), 0);
  if (!Number.isFinite(busesPerHour) || !Number.isFinite(expectedWaitMinutes)) {
    throw new RangeError('Bus frequency and average wait must remain finite.');
  }

  return { gaps, periodMinutes, busesPerHour, expectedWaitMinutes };
}

export function observePassengerArrival(schedule: BusSchedule, elapsedMinutes: number): PassengerArrival {
  if (!Number.isFinite(elapsedMinutes)) throw new RangeError('Passenger arrival time must be finite.');

  const remainder = elapsedMinutes % schedule.periodMinutes;
  const arrivalMinute = remainder < 0 ? remainder + schedule.periodMinutes : remainder;
  if (arrivalMinute === 0) return { arrivalMinute: 0, nextBusMinute: 0, waitMinutes: 0 };

  const nextBusMinute = schedule.gaps.find(gap => gap.endsAt >= arrivalMinute)?.endsAt ?? schedule.periodMinutes;
  return { arrivalMinute, nextBusMinute, waitMinutes: nextBusMinute - arrivalMinute };
}

export function drawPassengerArrival([first, second]: readonly [BusSchedule, BusSchedule], seed: number) {
  if (!Number.isInteger(seed) || seed < 0 || seed >= seedRange) {
    throw new RangeError('Passenger seed must be an unsigned 32-bit integer.');
  }

  const nextSeed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  const phase = nextSeed / seedRange;
  return {
    nextSeed,
    arrivals: [
      observePassengerArrival(first, phase * first.periodMinutes),
      observePassengerArrival(second, phase * second.periodMinutes),
    ] as const,
  };
}

export function observeTimetableArrival(schedule: BusSchedule): PassengerArrival {
  if (schedule.gaps.some(gap => gap.minutes <= TIMETABLE_LEAD_MINUTES)) {
    throw new RangeError('A timetable-aware arrival must fall inside the gap before its bus.');
  }
  return observePassengerArrival(schedule, schedule.periodMinutes - TIMETABLE_LEAD_MINUTES);
}
