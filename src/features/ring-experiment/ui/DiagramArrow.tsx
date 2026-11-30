import { useId } from 'react';

export function DiagramArrow({ d, color = '#78838d' }: Readonly<{ d: string; color?: string }>) {
  const marker = useId();
  return (
    <g aria-hidden="true" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <marker id={marker} viewBox="0 0 8 8" refX="6" refY="4"
          markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M2 1 L6 4 L2 7" stroke={color} vectorEffect="non-scaling-stroke" />
        </marker>
      </defs>
      <path d={d} markerEnd={`url(#${marker})`} vectorEffect="non-scaling-stroke" />
    </g>
  );
}
