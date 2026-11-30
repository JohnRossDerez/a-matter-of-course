import type { Ref } from 'react';
import type { DemandResponseCase } from '../lesson/types';
import { DEMAND_EVIDENCE } from '../model/model';
import { tripCount, tripMinutes } from './content';

export function DemandResponseControls({ selected, onToggle, canRespond = true, controlRef }: {
  selected: DemandResponseCase;
  onToggle: () => void;
  canRespond?: boolean;
  controlRef?: Ref<HTMLButtonElement>;
}) {
  const point = DEMAND_EVIDENCE[selected];
  const responsive = selected === 'responsive';

  return (
    <div className="demand-controls">
      <p className="demand-current" role="status">
        <strong>{responsive ? 'Demand responds' : 'Trips held fixed'}</strong><br />
        {responsive ? 'About ' : ''}{tripCount.format(point.tripsPerHour)} trips/hour<br />
        {tripMinutes.format(point.minutes)} minutes per trip
      </p>
      <button ref={controlRef} disabled={!canRespond} onClick={onToggle}>
        {responsive ? 'Hold trips fixed' : 'Let demand respond'}
      </button>
    </div>
  );
}
