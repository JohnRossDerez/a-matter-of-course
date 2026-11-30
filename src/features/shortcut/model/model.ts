import { SHORTCUT_LINK_COSTS } from './config';
import type { ShortcutAllocation, ShortcutComparison, ShortcutDemand } from './types';

export function isValidShortcutFlow(tripsPerHourOnShortcut: number, totalTripsPerHour: ShortcutDemand): boolean {
  return Number.isFinite(tripsPerHourOnShortcut)
    && tripsPerHourOnShortcut >= 0
    && tripsPerHourOnShortcut <= totalTripsPerHour;
}

export function compareShortcut(
  totalTripsPerHour: ShortcutDemand,
  allocation: ShortcutAllocation,
): ShortcutComparison {
  const shortcutTrips = allocation.kind === 'open' ? allocation.tripsPerHourOnShortcut : 0;
  if (!isValidShortcutFlow(shortcutTrips, totalTripsPerHour)) {
    throw new RangeError('Shortcut flow must be between zero and total demand.');
  }

  const outsideTrips = (totalTripsPerHour - shortcutTrips) / 2;
  const congestibleLinkTrips = outsideTrips + shortcutTrips;
  const { tripsPerHourPerMinuteOnCongestibleLink, minutesOnFixedLink, minutesOnConnector } = SHORTCUT_LINK_COSTS;
  const congestibleLinkMinutes = congestibleLinkTrips / tripsPerHourPerMinuteOnCongestibleLink;
  const outsideMinutes = congestibleLinkMinutes + minutesOnFixedLink;
  const shortcutMinutes = 2 * congestibleLinkMinutes + minutesOnConnector;
  const meanMinutes = (2 * outsideTrips * outsideMinutes + shortcutTrips * shortcutMinutes) / totalTripsPerHour;

  return {
    totalTripsPerHour,
    eachOutsideRoute: { tripsPerHour: outsideTrips, minutes: outsideMinutes },
    eachCongestibleLink: { tripsPerHour: congestibleLinkTrips, minutes: congestibleLinkMinutes },
    eachFixedLink: { tripsPerHour: outsideTrips, minutes: minutesOnFixedLink },
    shortcutRoute: allocation.kind === 'open' ? { tripsPerHour: shortcutTrips, minutes: shortcutMinutes } : null,
    meanMinutes,
  };
}

export function shortcutEquilibrium(
  totalTripsPerHour: ShortcutDemand,
  connector: ShortcutAllocation['kind'],
): ShortcutComparison {
  const allocation = connector === 'open'
    ? { kind: connector, tripsPerHourOnShortcut: totalTripsPerHour }
    : { kind: connector };
  const comparison = compareShortcut(totalTripsPerHour, allocation);
  const { shortcutRoute, eachOutsideRoute } = comparison;
  if (!shortcutRoute || shortcutRoute.minutes <= eachOutsideRoute.minutes) {
    return comparison;
  }
  throw new RangeError(`All trips using the shortcut is not an equilibrium at ${totalTripsPerHour} trips per hour.`);
}
