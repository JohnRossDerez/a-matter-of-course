import { MOTORCYCLE_ENVELOPE_CENTIMETRES } from '../model/config';
import { countRoadCrossing, TWO_MOTORCYCLE_ENVELOPE_CENTIMETRES } from '../model/crossing';
import { passengerNumber } from './content';
import { VehicleGlyph } from './VehicleGlyph';

const counts = countRoadCrossing();
const { vehicleWidth, betweenVehicles, atEachEdge } = MOTORCYCLE_ENVELOPE_CENTIMETRES;
const roadWidth = TWO_MOTORCYCLE_ENVELOPE_CENTIMETRES;

export function CrossingIllustration() {
  return (
    <>
      <figure className="passenger-crossing-figure">
        <ul className="passenger-crossing-modes">
          {counts.modes.map(({ mode, vehiclesPerHour, meanOccupancy, peoplePerHour }) => (
            <li key={mode}>
              <svg viewBox="0 0 110 48" aria-hidden="true">
                <path d="M2 38H108M82 7V38" stroke="#9daeba" strokeDasharray="3 4" />
                <g transform="translate(27 25)" color={mode === 'Cars' ? '#657586' : '#175eb8'}>
                  <VehicleGlyph vehicle={mode === 'Cars' ? 'car' : 'bus'} />
                </g>
              </svg>
              <span><strong>{passengerNumber.format(vehiclesPerHour)} {mode.toLowerCase()}/hour</strong><br />
                {meanOccupancy} people per vehicle on average</span>
              <span className="passenger-crossing-people">{passengerNumber.format(peoplePerHour)} people/hour</span>
            </li>
          ))}
        </ul>
        <figcaption>
          Across the same point, <strong>{passengerNumber.format(counts.vehiclesPerHour)} vehicles per hour</strong> carry
          {' '}<strong>{passengerNumber.format(counts.peoplePerHour)} people per hour</strong>.
        </figcaption>
      </figure>
      <details className="passenger-notes">
        <summary>How much space does one vehicle take?</summary>
        <figure className="motorcycle-width">
          <svg viewBox="0 0 280 112" role="img" aria-label={`Two motorcycle footprints and their example clearances span ${roadWidth / 100} metres.`}>
            <g transform="translate(35 9)">
              <rect width={roadWidth} height="56" fill="#eaf0f6" stroke="#8797a6" />
              {[atEachEdge, atEachEdge + vehicleWidth + betweenVehicles].map(left => (
                <g key={left}>
                  <rect x={left} y="7" width={vehicleWidth} height="42" rx="4" fill="#b8cde4" />
                  <path d={`M${left + vehicleWidth / 2} 13v31m-8-23h16`} stroke="#344f68" strokeWidth="3" strokeLinecap="round" />
                </g>
              ))}
              <path d={`M0 75v8m0-4h${roadWidth}m0-4v8`} stroke="#53697d" />
              <text x={roadWidth / 2} y="100" textAnchor="middle" fill="#293039">{roadWidth / 100} m</text>
            </g>
          </svg>
          <figcaption>
            Two {vehicleWidth / 100}-metre footprints, {betweenVehicles / 100} metres between them, and{' '}
            {atEachEdge / 100} metres at each edge fit in {roadWidth / 100} metres. The drawing measures geometric fit.
          </figcaption>
        </figure>
        <p>
          At UP Diliman,{' '}
          <a href="https://easts.info/on-line/proceedings/vol.11/pdf/PP1834_H1.pdf" target="_blank" rel="noopener">
            Sigua and colleagues
          </a>{' '}
          observed motorcycle discharge at different widths under controlled conditions.
        </p>
      </details>
    </>
  );
}
