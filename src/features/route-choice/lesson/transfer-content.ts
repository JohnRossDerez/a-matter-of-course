export const groupOptions = [
  {
    id: 'savings-on-a-outweigh-loss-on-b',
    label: 'It falls. Travelers who stay on A save more time than the group moving to B loses.',
    feedback: 'Yes. Add up the time saved on A and the extra time spent on B.',
  },
  {
    id: 'trip-count-unchanged',
    label: 'It stays the same. The same number of trips still use the two roads.',
    feedback: 'The trip count stays the same. The time those trips take can still change.',
  },
  {
    id: 'trips-on-b-take-longer',
    label: 'It rises. The travelers who move to B have a longer trip.',
    feedback: 'The group moving to B does spend longer. The travelers who stay on A save time too.',
  },
] as const;

export const switchOptions = [
  {
    id: 'saves-time',
    label: 'Yes, they could save time.',
    feedback: 'Yes. A traveler on B can take the quicker road.',
  },
  {
    id: 'does-not-save-time',
    label: 'No, they would take at least as long.',
    feedback: 'Compare the two route times at this split. Route A is quicker.',
  },
] as const;
