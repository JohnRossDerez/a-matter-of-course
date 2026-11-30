import { useId } from 'react';
import { DiagramArrow } from './DiagramArrow';
import type { RingConfig, RingVehicle } from '../simulation/types';
import type { SlowRegion } from '../lesson/transfer-types';
import { SPEED_COLORS } from './config';
import { speedColor, wrapPosition } from './presentation';

type RingFigureProps = Readonly<{
  config: RingConfig;
  vehicles: readonly RingVehicle[];
  label: string;
  center?: string;
  subtitle?: string;
  slowEvidence?: Readonly<{ below: number; region: SlowRegion }>;
  tagLabel?: boolean;
}>;

export function RingFigure({ config, vehicles, label, center, subtitle, slowEvidence, tagLabel = false }: RingFigureProps) {
  const id = useId();
  const tagged = vehicles[0];
  // The 13-unit body is exactly the modeled five metres along the road.
  const vehicleScale = config.vehicleLength * (2 * Math.PI * 112 / config.circumference) / 13;
  const slowBelow = slowEvidence?.below ?? config.desiredSpeed * 0.25;
  const region = slowEvidence?.region;
  const slowCount = region?.count ?? vehicles.filter(vehicle => vehicle.speed < slowBelow).length;
  const regionPoints = region ? Array.from({ length: 41 }, (_, index) => {
    const position = region.start + (region.end - region.start) * index / 40;
    const angle = position / config.circumference * Math.PI * 2;
    return `${160 + Math.cos(angle) * 128},${145 - Math.sin(angle) * 128}`;
  }).join(' ') : '';
  return (
    <svg className="ring-figure" viewBox="0 0 320 300" role="img" aria-labelledby={`${id}-title ${id}-desc`}>
      <title id={`${id}-title`}>{label}</title>
      <desc id={`${id}-desc`}>
        {config.vehicleCount} cars follow counterclockwise on a {config.circumference} metre ring.
        The 0 m road mark is fixed on the right. {slowCount} cars are below {slowBelow.toFixed(1)} m/s.
        {tagged ? ` Blue-outlined Car 0 is at ${wrapPosition(tagged.position, config.circumference).toFixed(1)} metres, at ${tagged.speed.toFixed(2)} m/s.` : ''}
        Blue identifies the same car at every speed. Amber identifies slower cars.
      </desc>
      <g aria-hidden="true">
        <circle cx="160" cy="145" r="112" fill="none" stroke="#f0f2f3" strokeWidth="25" />
        <circle cx="160" cy="145" r="99" className="road-edge" />
        <circle cx="160" cy="145" r="125" className="road-edge" />
        <circle cx="160" cy="145" r="112" fill="none" stroke="#c9ced2" strokeWidth=".6" strokeDasharray="3 8" />
        {region ? <polyline points={regionPoints} fill="none" stroke="#b77716" strokeWidth="4" strokeLinecap="round" /> : null}
        {region ? <circle cx={160 + Math.cos(region.center / config.circumference * Math.PI * 2) * 137} cy={145 - Math.sin(region.center / config.circumference * Math.PI * 2) * 137} r="3" fill="#a46713" /> : null}
        <DiagramArrow d="M190 73 A78 78 0 0 0 130 73" />
        <path d="M282 145 h10" stroke="#293039" strokeWidth="1" />
        <text x="296" y="148" className="road-reference">0 m</text>
        <text x="160" y="139" textAnchor="middle" className="ring-center ring-center-main">{center ?? `${config.vehicleCount} cars`}</text>
        <text x="160" y="160" textAnchor="middle" className="ring-center">{subtitle ?? `${config.circumference} m of open road`}</text>
        {vehicles.map((vehicle, index) => {
          const angle = vehicle.position / config.circumference * 360;
          const radians = angle * Math.PI / 180;
          const x = 160 + Math.cos(radians) * 112;
          const y = 145 - Math.sin(radians) * 112;
          return (
            <g key={index} transform={`translate(${x} ${y}) rotate(${-angle - 90}) scale(${vehicleScale})`}>
              {index === 0 ? <rect x="-6.5" y="-7" width="13" height="14" rx="3" fill="white" stroke={SPEED_COLORS.tag} strokeWidth="2.5" /> : null}
              <path d="M-5 -4 H4 Q6.5 -4 6.5 -1 V1 Q6.5 4 4 4 H-5 Q-6.5 4 -6.5 2 V-2 Q-6.5 -4 -5 -4Z"
                fill={speedColor(vehicle.speed, config.desiredSpeed)} />
              <path d="M.6 -3 L2.6 -2.4 V2.4 L.6 3Z M-3.7 -2.7 L-2.3 -2.2 V2.2 L-3.7 2.7Z" fill="#f8fafb" />
              <path d="M-4 -4.5 h2 M3 -4.5 h1.5 M-4 4.5 h2 M3 4.5 h1.5" stroke="#343a40" strokeWidth="1.2" />
              <path d="M5.8 -2.5 v1 M5.8 1.5 v1" stroke="white" strokeWidth=".7" />
            </g>
          );
        })}
        {tagLabel && tagged ? <g>
          <DiagramArrow d="M246 181 H248 Q252 181 252 177 V149 Q252 145 256 145 H262" color={SPEED_COLORS.tag} />
          <text x="240" y="185" textAnchor="end" fill={SPEED_COLORS.tag} className="diagram-label">Car 0 starts slower</text>
        </g> : null}
      </g>
    </svg>
  );
}
