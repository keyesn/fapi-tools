import { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { BigNum } from '../../../core/bignum/bigNum';
import { Button } from '../../../components/ui/Button';
import {
  MAIN_GAME_TYPES,
  UNIQUE_MAIN_GAME_CATALOG,
  type WatchlistPriority,
} from '../../../data/mainGameCards';
import { WATCHLIST_PRIORITIES } from '../../../data/upgrades';
import { getMainGameCardPriority } from '../engine/optimizer';
import { useFrySplitterStore } from '../store/frySplitterStore';
import type { AllocationPlan, MainGameFilter } from '../types';
import { getUpgradeIcon } from './upgradeIcons';

interface MainGameCatalogProps {
  plan: AllocationPlan;
}

export function MainGameCatalog({ plan }: MainGameCatalogProps) {
  const availableFriesStr = useFrySplitterStore((s) => s.availableFriesStr);
  const mainGameBought = useFrySplitterStore((s) => s.mainGameBought);
  const mainGamePriorities = useFrySplitterStore((s) => s.mainGamePriorities);
  const mainGameFilter = useFrySplitterStore((s) => s.mainGameFilter);
  const mainGameSearch = useFrySplitterStore((s) => s.mainGameSearch);
  const uniqueWatchlist = useFrySplitterStore((s) => s.uniqueWatchlist);

  const toggleMainGameBought = useFrySplitterStore((s) => s.toggleMainGameBought);
  const setMainGamePriority = useFrySplitterStore((s) => s.setMainGamePriority);
  const setMainGameFilter = useFrySplitterStore((s) => s.setMainGameFilter);
  const setMainGameSearch = useFrySplitterStore((s) => s.setMainGameSearch);
  const addCustomWatchlistItem = useFrySplitterStore((s) => s.addCustomWatchlistItem);
  const removeCustomWatchlistItem = useFrySplitterStore((s) => s.removeCustomWatchlistItem);

  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customCost, setCustomCost] = useState('');
  const [customPrio, setCustomPrio] = useState<WatchlistPriority>('high');

  const boughtCount = mainGameBought.filter((v) => v === 1).length;
  const totalFriesBn = BigNum.parse(availableFriesStr);
  const nearUpperBound = BigNum.mul(totalFriesBn, BigNum.fromNumber(1000));

  const recommendedIndices = useMemo(() => {
    const set = new Set<number>();
    for (const s of plan.steps) {
      if (s.isMainGame && s.mgIndex !== undefined) set.add(s.mgIndex);
    }
    return set;
  }, [plan.steps]);

  const filteredCards = useMemo(() => {
    const q = mainGameSearch.trim().toLowerCase();
    return UNIQUE_MAIN_GAME_CATALOG.filter((card) => {
      const isBought = Boolean(mainGameBought[card.index]);
      if (mainGameFilter === 'unbought' && isBought) return false;
      if (mainGameFilter === 'near') {
        if (isBought) return false;
        if (BigNum.gt(card.costBn, nearUpperBound)) return false;
      }
      if (q) {
        return (
          card.name.toLowerCase().includes(q) ||
          card.effect.toLowerCase().includes(q) ||
          card.type.toLowerCase().includes(q)
        );
      }
      return true;
    }).sort((a, b) => BigNum.compare(a.costBn, b.costBn));
  }, [mainGameBought, mainGameFilter, mainGameSearch, nearUpperBound]);

  const handleAddCustom = () => {
    if (!customName.trim() || !customCost.trim()) return;
    addCustomWatchlistItem({
      name: customName.trim(),
      costStr: customCost.trim(),
      priority: customPrio,
    });
    setCustomName('');
    setCustomCost('');
  };

  return (
    <div className="rounded-2xl border border-border bg-surface shadow-xs overflow-hidden">
      <div className="px-5 py-4 border-b border-border bg-surface-subtle flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">
            Unique Main Game Catalog ({boughtCount}/133 Bought)
          </h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Auto-synced 1:1 with `FarmingShopUniqueMainGame`. Toggle bought flags or adjust card
            priorities.
          </p>
        </div>

        <Button size="xs" onClick={() => setShowCustomForm((v) => !v)}>
          <Plus className="w-3.5 h-3.5" /> Custom Box
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="px-5 py-3 border-b border-border flex flex-wrap items-center justify-between gap-3 bg-surface-subtle/45">
        <div className="flex items-center gap-1.5">
          {(['near', 'unbought', 'all'] as MainGameFilter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setMainGameFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border transition cursor-pointer ${
                mainGameFilter === f
                  ? 'bg-unique-soft text-unique-text border-unique-border font-semibold'
                  : 'bg-surface text-ink-muted border-border hover:text-ink hover:border-border-strong'
              }`}
            >
              {f === 'near' ? 'Near Budget (≤1000×)' : f}
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={mainGameSearch}
            onChange={(e) => setMainGameSearch(e.target.value)}
            placeholder="Search cards or effects..."
            className="w-full pl-8.5 pr-3 py-1.5 rounded-lg bg-surface border border-border-strong focus:border-unique-bar focus:outline-none text-xs text-ink placeholder:text-ink-muted"
          />
        </div>
      </div>

      {/* Optional Custom Box Quick-Add */}
      {showCustomForm && (
        <div className="px-5 py-3.5 border-b border-border bg-surface-subtle/60 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Custom card name"
              className="sm:col-span-2 rounded-lg bg-surface border border-border-strong px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-muted"
            />
            <input
              type="text"
              value={customCost}
              onChange={(e) => setCustomCost(e.target.value)}
              placeholder="Cost (e.g. 5e20)"
              className="rounded-lg bg-surface border border-border-strong px-2.5 py-1.5 text-xs font-mono text-accent-text placeholder:text-ink-muted"
            />
            <div className="flex gap-1.5">
              <select
                value={customPrio}
                onChange={(e) => setCustomPrio(e.target.value as WatchlistPriority)}
                className="flex-1 rounded-lg bg-surface border border-border-strong px-2 py-1.5 text-xs text-ink"
              >
                <option value="milestone">Milestone</option>
                <option value="high">High</option>
                <option value="standard">Standard</option>
                <option value="skip">Skip</option>
              </select>
              <Button variant="primary" size="xs" onClick={handleAddCustom}>
                Add
              </Button>
            </div>
          </div>

          {uniqueWatchlist.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {uniqueWatchlist.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between text-xs px-3 py-1.5 rounded-lg bg-surface border border-border"
                >
                  <span className="text-ink-secondary font-medium">
                    {w.name} <span className="font-mono text-accent-text">({w.costStr})</span>
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${w.name}`}
                    onClick={() => removeCustomWatchlistItem(w.id)}
                    className="text-danger-text hover:opacity-80 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Card Grid */}
      <div className="p-4 max-h-96 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredCards.length === 0 ? (
          <div className="col-span-full py-6 text-center text-[13px] text-ink-muted">
            No cards match the current filter.
          </div>
        ) : (
          filteredCards.map((card) => {
            const isBought = Boolean(mainGameBought[card.index]);
            const prio = getMainGameCardPriority(card, mainGamePriorities);
            const isRec = recommendedIndices.has(card.index);
            const prioMeta = WATCHLIST_PRIORITIES[prio];
            const Icon = getUpgradeIcon(`mg_${card.index}`, card.type);
            const baseLabel = MAIN_GAME_TYPES[card.type]?.label ?? card.name;

            return (
              <div
                key={card.index}
                className={`p-3.5 rounded-xl border transition space-y-2.5 ${
                  isRec
                    ? 'bg-unique-soft/70 border-unique-border'
                    : isBought
                      ? 'bg-surface-subtle/40 border-border/70 opacity-60'
                      : 'bg-surface-subtle/75 border-border hover:border-border-strong'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <label className="flex items-start gap-2 cursor-pointer min-w-0">
                    <input
                      type="checkbox"
                      checked={isBought}
                      onChange={() => toggleMainGameBought(card.index)}
                      className="mt-1 accent-unique-bar"
                    />
                    <span className="w-7 h-7 rounded-md bg-unique-soft border border-unique-border text-unique-text flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-ink truncate">
                        {baseLabel}{' '}
                        <span className="font-mono tabular-nums text-xs font-normal text-ink-muted">
                          {card.tierNum}/{card.tierTotal}
                        </span>
                      </div>
                      <div className="text-xs text-ink-muted truncate">{card.effect}</div>
                    </div>
                  </label>
                  <span className="font-mono tabular-nums text-xs font-semibold text-accent-text shrink-0">
                    {BigNum.format(card.costBn)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono tabular-nums text-ink-muted">
                    #{card.index}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {isRec && (
                      <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-md bg-unique-soft text-unique-text border border-unique-border">
                        Buy Now
                      </span>
                    )}
                    <select
                      value={prio}
                      onChange={(e) =>
                        setMainGamePriority(card.index, e.target.value as WatchlistPriority)
                      }
                      className={`text-[11px] font-medium px-1.5 py-0.5 rounded-md border cursor-pointer ${prioMeta.badgeClass}`}
                    >
                      <option value="milestone">Milestone</option>
                      <option value="high">High</option>
                      <option value="standard">Standard</option>
                      <option value="skip">Skip</option>
                    </select>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
