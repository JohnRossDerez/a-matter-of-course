import { beforeAll, describe, expect, it } from 'vitest';
import { RING_PRESETS } from '../simulation/config';
import { createInitialState, simulateRing } from '../simulation/model';
import { meters, metersPerSecond, seconds } from '../simulation/units';
import { assessTransfer, prepareTransfer, slowRegion } from './transfer';
import type { TransferEvidence } from './transfer-types';

let evidence: TransferEvidence;

beforeAll(() => {
  const result = prepareTransfer();
  if (result.kind !== 'success') throw new Error('Held-out evidence must prepare.');
  evidence = result.value;
});

describe('held-out road evidence', () => {
  it('uses a fresh one-metre-per-second disturbance and exact recorded 300 s / 310 s moments', () => {
    const initial = createInitialState(RING_PRESETS.lowerResponse, {
      kind: 'speed-reduction', vehicleIndex: 0, amount: metersPerSecond(1),
    });
    if (initial.kind !== 'success') throw new Error('Initial state failed.');
    const independent = simulateRing(RING_PRESETS.lowerResponse, initial.value);
    if (independent.kind !== 'success') throw new Error('Run failed.');
    expect(evidence.moments.map(moment => moment.time)).toEqual([300, 310]);
    expect(evidence.moments[0].vehicles).toEqual(independent.value.samples[6000]?.vehicles);
    expect(evidence.moments[1].vehicles).toEqual(independent.value.samples[6200]?.vehicles);
    expect(independent.value.diagnostics.minimumSweptGap).toBeGreaterThan(0);
    expect(evidence.slowBelow).toBe(3.475);
  });

  it('matches separately probed car travel and circular mean locations without lap ambiguity', () => {
    const first = evidence.moments[0];
    const second = evidence.moments[1];
    expect(first.time).toBe(seconds(300));
    expect(second.time).toBe(seconds(310));
    expect(first.vehicles[0]?.position).toBeCloseTo(1816.604785286651, 8);
    expect(second.vehicles[0]?.position).toBeCloseTo(1890.389761220685, 8);
    expect(evidence.carTravel).toBeCloseTo(73.784975934034, 8);
    expect(evidence.carTravel).toBeLessThan(evidence.config.circumference / 2);
    expect(first.region.count).toBe(12);
    expect(second.region.count).toBe(12);
    expect(first.region.center).toBeCloseTo(373.3905549974918, 8);
    expect(second.region.center).toBeCloseTo(354.0474803695113, 8);
    expect(evidence.regionShift).toBeCloseTo(-19.3430746279805, 8);
    expect(assessTransfer({ car: 'counterclockwise', region: 'clockwise' }, evidence))
      .toMatchObject({ car: { supported: true }, region: { supported: true } });
  });

  it('keeps a slow region continuous across the fixed road origin and excludes faster cars', () => {
    const vehicles = [
      { position: meters(430), speed: metersPerSecond(1) },
      { position: meters(10), speed: metersPerSecond(2) },
      { position: meters(220), speed: metersPerSecond(5) },
    ];
    const region = slowRegion(vehicles, 440, 3.475);
    expect(region?.start).toBe(430);
    expect(region?.end).toBe(450);
    expect(Math.min(region?.center ?? Infinity, 440 - (region?.center ?? 0))).toBeCloseTo(0, 8);
    expect(region?.count).toBe(2);
    expect(slowRegion(vehicles, 440, 0.5)).toBeNull();
  });
});
