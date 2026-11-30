import { expect, it } from 'vitest';
import { currentShortcutComparison, initialShortcutAttempt, SHORTCUT_EVIDENCE, transitionShortcut } from './lesson';

it('requires an open shortcut before it resolves a prediction', () => {
  const predicted = transitionShortcut(initialShortcutAttempt, { kind: 'submit-prediction', prediction: 'faster' });
  const revealedWhileClosed = transitionShortcut(predicted, { kind: 'reveal-equilibrium' });
  expect(revealedWhileClosed.kind).toBe('experiment');
  expect(currentShortcutComparison(revealedWhileClosed).shortcutRoute).toBeNull();
});

it('lets readers inspect the equilibrium before predicting and retains their allocation', () => {
  const opened = transitionShortcut(initialShortcutAttempt, { kind: 'open-shortcut' });
  expect(currentShortcutComparison(opened).shortcutRoute).toEqual({ tripsPerHour: 0, minutes: 20 });
  const inspected = transitionShortcut(opened, { kind: 'reveal-equilibrium' });
  expect(currentShortcutComparison(inspected).meanMinutes).toBe(40);
  expect(inspected.kind).toBe('awaiting-prediction');

  const predicted = transitionShortcut(inspected, { kind: 'submit-prediction', prediction: 'faster' });
  expect(currentShortcutComparison(predicted).meanMinutes).toBe(40);
  expect(predicted.kind).toBe('experiment');
});

it('opens at the old split and keeps a manual allocation distinct from the equilibrium reveal', () => {
  const predicted = transitionShortcut(initialShortcutAttempt, { kind: 'submit-prediction', prediction: 'same' });
  const opened = transitionShortcut(predicted, { kind: 'open-shortcut' });
  expect(currentShortcutComparison(opened).shortcutRoute).toEqual({ tripsPerHour: 0, minutes: 20 });
  expect(currentShortcutComparison(opened).meanMinutes).toBe(30);

  const moved = transitionShortcut(opened, { kind: 'change-allocation', tripsPerHourOnShortcut: 1000 });
  expect(currentShortcutComparison(moved).meanMinutes).toBe(32.5);
  const movedAll = transitionShortcut(moved, { kind: 'change-allocation', tripsPerHourOnShortcut: 2000 });
  expect(currentShortcutComparison(movedAll).meanMinutes).toBe(40);
  expect(movedAll.kind).toBe('experiment');

  const revealed = transitionShortcut(moved, { kind: 'reveal-equilibrium' });
  expect(revealed).toMatchObject({ kind: 'revealed', prediction: 'same' });
  expect(currentShortcutComparison(revealed).meanMinutes).toBe(40);
  const closed = transitionShortcut(revealed, { kind: 'close-shortcut' });
  expect(currentShortcutComparison(closed).meanMinutes).toBe(30);
  expect(closed).toMatchObject({ kind: 'revealed', prediction: 'same' });
  const reopened = transitionShortcut(closed, { kind: 'open-shortcut' });
  expect(currentShortcutComparison(reopened).shortcutRoute?.tripsPerHour).toBe(0);
});

it.each(['always-faster', 'always-slower', 'depends-on-demand'] as const)(
  'keeps the first transfer answer %s through the prediction and reveal',
  answer => {
    const answeredInPageMode = transitionShortcut(initialShortcutAttempt, { kind: 'submit-transfer', answer });
    expect(answeredInPageMode).toMatchObject({ kind: 'awaiting-prediction', transferAnswer: answer });
    const predicted = transitionShortcut(answeredInPageMode, { kind: 'submit-prediction', prediction: 'slower' });
    const opened = transitionShortcut(predicted, { kind: 'open-shortcut' });
    const revealed = transitionShortcut(opened, { kind: 'reveal-equilibrium' });
    expect(revealed).toMatchObject({ kind: 'revealed', transferAnswer: answer });
    const differentAnswer = answer === 'always-faster' ? 'always-slower' : 'always-faster';
    const submittedAgain = transitionShortcut(revealed, { kind: 'submit-transfer', answer: differentAnswer });
    const revisited = transitionShortcut(submittedAgain, { kind: 'close-shortcut' });
    expect(revisited).toMatchObject({ kind: 'revealed', transferAnswer: answer });
  },
);

it('supplies both fixed-demand comparisons for transfer', () => {
  const { highDemand, lowDemand } = SHORTCUT_EVIDENCE;
  expect([highDemand.closed.meanMinutes, highDemand.open.meanMinutes]).toEqual([30, 40]);
  expect([lowDemand.closed.meanMinutes, lowDemand.open.meanMinutes]).toEqual([22.5, 10]);
});
