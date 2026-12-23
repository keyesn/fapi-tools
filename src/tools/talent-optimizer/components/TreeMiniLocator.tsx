import { useMemo } from 'react';
import {
  FAPI_CLASSES,
  FAPI_CLASS_BY_ID,
  TALENT_NODES,
  TALENT_NODE_BY_ID,
  type FapiClassId,
  type TalentNodeId,
} from '../../../data/talentTree';

interface TreeMiniLocatorProps {
  readonly classId: FapiClassId;
  readonly plannedNodeIds: readonly TalentNodeId[];
  readonly highlightedNodeId: TalentNodeId | null;
}

const SECTOR_LABEL_POS = FAPI_CLASSES.map((cls, idx) => {
  const angle = -Math.PI / 2 + idx * (Math.PI / 3);
  return {
    sector: cls.sector,
    name: cls.name,
    x: Math.cos(angle) * 1.11,
    y: Math.sin(angle) * 1.11,
  };
});

export function TreeMiniLocator({
  classId,
  plannedNodeIds,
  highlightedNodeId,
}: TreeMiniLocatorProps) {
  const plannedSet = useMemo(() => new Set(plannedNodeIds), [plannedNodeIds]);
  const startSet = useMemo(() => new Set(FAPI_CLASS_BY_ID[classId].startNodeIds), [classId]);
  const highlightedNode = highlightedNodeId ? TALENT_NODE_BY_ID.get(highlightedNodeId) : undefined;

  return (
    <section className="rounded-2xl border border-border bg-surface p-4 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-ink">Sector Locator</h2>
        <span className="text-[11px] text-ink-muted truncate">
          {highlightedNode
            ? `${highlightedNode.id} · ${highlightedNode.sector} · T${highlightedNode.tierGate}`
            : 'Hover a step to locate'}
        </span>
      </div>

      <div className="flex justify-center">
        <svg
          viewBox="-1.28 -1.28 2.56 2.56"
          className="w-full max-w-[270px] h-auto select-none"
          role="img"
          aria-label="Talent tree sector mini locator"
        >
          {/* T1 / T2 boundary guide ring */}
          <circle
            cx={0}
            cy={0}
            r={0.71}
            fill="none"
            stroke="currentColor"
            strokeDasharray="0.03 0.03"
            strokeWidth={0.008}
            className="text-border-strong"
          />

          {/* Sector labels */}
          {SECTOR_LABEL_POS.map((s) => (
            <text
              key={s.sector}
              x={s.x}
              y={s.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={0.085}
              className="fill-ink-muted font-semibold uppercase"
            >
              {s.name}
            </text>
          ))}

          {/* All 462 nodes */}
          {TALENT_NODES.map((node) => {
            const isPlanned = plannedSet.has(node.id);
            const isStart = startSet.has(node.id);
            const isHighlighted = node.id === highlightedNodeId;
            const baseR = node.tier === 'giant' ? 0.034 : node.tier === 'big' ? 0.024 : 0.015;

            let fill = '#334155'; // muted slate-700
            if (isPlanned) {
              fill =
                node.tier === 'giant'
                  ? '#f59e0b' // amber-500
                  : node.tier === 'big'
                    ? '#a855f7' // purple-500
                    : '#10b981'; // emerald-500
            }
            if (isStart) fill = '#38bdf8'; // sky-400

            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isHighlighted ? baseR * 1.8 : baseR}
                  fill={isHighlighted ? '#ffffff' : fill}
                  opacity={isPlanned || isStart || isHighlighted ? 1 : 0.35}
                />
                {isHighlighted && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={baseR * 3.1}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth={0.018}
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] text-ink-muted pt-1">
        <span className="inline-flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-sky-400" /> Start
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-amber-500" /> Giant
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-purple-500" /> Big
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500" /> Small
        </span>
      </div>
    </section>
  );
}
