import { expect, it } from 'vitest';
import { CELL_STORAGE, CROSSINGS, CROSSING_B_WITH_ROOM } from './crossings';

it('shows the same crossing flow under light demand and congestion downstream', () => {
  const { A, B } = CROSSINGS;

  expect(A.crossed).toBeCloseTo(0.2, 10);
  expect(B.crossed).toBeCloseTo(A.crossed, 10);
  expect(A.arrivals).toBeCloseTo(A.crossed, 10);
  expect(B.arrivals).toBeGreaterThan(B.crossed);
  expect(B.upstream).toBeGreaterThan(A.upstream);
  expect(CELL_STORAGE - B.downstream).toBeCloseTo(2, 10);
});

it('lets more of the same queue cross after freeing space downstream', () => {
  const blocked = CROSSINGS.B;
  const clear = CROSSING_B_WITH_ROOM;

  expect(clear.upstream).toBe(blocked.upstream);
  expect(clear.arrivals).toBe(blocked.arrivals);
  expect(clear.crossed).toBeCloseTo(0.6, 10);
  expect(clear.crossed).toBeGreaterThan(blocked.crossed);
});
