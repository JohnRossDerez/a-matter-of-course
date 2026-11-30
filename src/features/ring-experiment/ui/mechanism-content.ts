export const MECHANISM_STEPS = [
  {
    title: 'The car ahead slows',
    text: 'When the car ahead slows, the following car is still moving faster for a moment, so the distance between them shrinks.',
    carPositions: [110, 280, 440],
    annotation: 'Slower',
    annotationX: 440,
    mark: 'M421 102 H459',
  },
  {
    title: 'The gap gets smaller',
    text: 'For each car, the model calculates acceleration using its speed, the gap ahead, and how quickly it is catching the car in front. As that gap shrinks, the following car eases off or brakes.',
    carPositions: [110, 315, 440],
    annotation: 'Closing gap',
    annotationX: 375,
    mark: 'M352 106 V98 H398 V106',
  },
  {
    title: 'The next car responds',
    text: 'When the middle car slows, the car behind begins to catch up and has to adjust its speed too. Repeating that response along the line can produce a queue without anything blocking the road.',
    carPositions: [155, 315, 440],
    annotation: 'Next car slows',
    annotationX: 235,
    mark: 'M275 95 C250 83 217 83 193 95',
  },
] as const;
