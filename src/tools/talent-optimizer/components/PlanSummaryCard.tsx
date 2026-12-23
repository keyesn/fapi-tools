import { Badge } from '../../../components/ui/Badge';
import type { TalentPlanResult } from '../types';

interface PlanSummaryCardProps {
  readonly plan: TalentPlanResult;
  readonly hasSave: boolean;
}

function formatStatValue(value: number, unit: 'flat' | 'percent'): string {
  const rounded = Math.round(value * 10) / 10;
  return unit === 'percent' ? `+${rounded}%` : `+${rounded}`;
}

export function PlanSummaryCard({ plan, hasSave }: PlanSummaryCardProps) {
  const totalBudget = plan.totalPointsSpent + plan.remainingPoints;
  const pct = totalBudget > 0 ? Math.min(100, (plan.totalPointsSpent / totalBudget) * 100) : 0;

  return (
    <section className="rounded-2xl border border-border bg-surface p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-ink">Plan Summary</h2>
        {hasSave && (
          <Badge color={plan.saveDiff.requiresRespec ? 'amber' : 'emerald'}>
            {plan.saveDiff.requiresRespec
              ? `Respec: +${plan.saveDiff.addedCount} / -${plan.saveDiff.removedCount}`
              : `No Respec (+${plan.saveDiff.addedCount} new)`}
          </Badge>
        )}
      </div>

      {/* Budget progress */}
      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between text-xs">
          <span className="text-ink-secondary">
            Allocated:{' '}
            <strong className="font-mono text-ink">{plan.totalPointsSpent.toLocaleString()}</strong>{' '}
            / {totalBudget.toLocaleString()} pts
          </span>
          <span className="font-mono text-ink-muted">{plan.remainingPoints} left</span>
        </div>
        <div className="h-2 rounded-full bg-surface-subtle overflow-hidden border border-border">
          <div className="h-full bg-accent transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Node tier counts */}
      <div className="grid grid-cols-4 gap-2 text-center">
        <div className="rounded-xl bg-surface-subtle border border-border p-2">
          <div className="text-[10px] uppercase tracking-wider text-ink-muted">Giant</div>
          <div className="text-sm font-mono font-semibold text-accent-text">
            {plan.tierCounts.giant}
          </div>
        </div>
        <div className="rounded-xl bg-surface-subtle border border-border p-2">
          <div className="text-[10px] uppercase tracking-wider text-ink-muted">Big</div>
          <div className="text-sm font-mono font-semibold text-unique-text">
            {plan.tierCounts.big}
          </div>
        </div>
        <div className="rounded-xl bg-surface-subtle border border-border p-2">
          <div className="text-[10px] uppercase tracking-wider text-ink-muted">Small</div>
          <div className="text-sm font-mono font-semibold text-ink">{plan.tierCounts.small}</div>
        </div>
        <div className="rounded-xl bg-surface-subtle border border-border p-2">
          <div className="text-[10px] uppercase tracking-wider text-ink-muted">T2 Nodes</div>
          <div className="text-sm font-mono font-semibold text-info-text">{plan.t2Count}</div>
        </div>
      </div>

      {/* Aggregated Stat Totals */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          Total Stat Bonuses ({plan.statTotals.length})
        </div>
        {plan.statTotals.length === 0 ? (
          <p className="text-xs text-ink-muted">Increase your point budget to generate a plan.</p>
        ) : (
          <div className="max-h-56 overflow-y-auto divide-y divide-border rounded-xl border border-border bg-surface-subtle">
            {plan.statTotals.map((row) => (
              <div
                key={row.stat}
                className="flex items-center justify-between px-3 py-1.5 text-xs gap-2"
              >
                <span className="text-ink-secondary truncate">{row.label}</span>
                <div className="flex items-center gap-2 font-mono shrink-0">
                  <span className="text-ink font-medium">
                    {formatStatValue(row.plannedValue, row.unit)}
                  </span>
                  {hasSave && row.delta !== 0 && (
                    <span
                      className={`text-[11px] ${
                        row.delta > 0 ? 'text-positive-text' : 'text-danger-text'
                      }`}
                    >
                      ({row.delta > 0 ? '+' : ''}
                      {Math.round(row.delta * 10) / 10}
                      {row.unit === 'percent' ? '%' : ''})
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
