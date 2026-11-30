export type Meters = number & { readonly __brand: 'Meters' };
export type Seconds = number & { readonly __brand: 'Seconds' };
export type MetersPerSecond = number & { readonly __brand: 'MetersPerSecond' };
export type MetersPerSecondSquared = number & {
  readonly __brand: 'MetersPerSecondSquared';
};

// Distance and acceleration are signed; time and speed are nonnegative.
function isMeters(value: number): value is Meters {
  return Number.isFinite(value);
}

function isSeconds(value: number): value is Seconds {
  return Number.isFinite(value) && value >= 0;
}

function isSpeed(value: number): value is MetersPerSecond {
  return Number.isFinite(value) && value >= 0;
}

function isAcceleration(value: number): value is MetersPerSecondSquared {
  return Number.isFinite(value);
}

export function meters(value: number): Meters {
  if (!isMeters(value)) {
    throw new RangeError('Distance must be finite.');
  }
  return value;
}

export function seconds(value: number): Seconds {
  if (!isSeconds(value)) {
    throw new RangeError('Time must be finite and nonnegative.');
  }
  return value;
}

export function metersPerSecond(value: number): MetersPerSecond {
  if (!isSpeed(value)) {
    throw new RangeError('Speed must be finite and nonnegative.');
  }
  return value;
}

export function metersPerSecondSquared(value: number): MetersPerSecondSquared {
  if (!isAcceleration(value)) {
    throw new RangeError('Acceleration must be finite.');
  }
  return value;
}
