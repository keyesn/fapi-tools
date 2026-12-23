import { FAPI_EXACT_DATA, type TierBonus } from './formulas';
import type { WatchlistPriority } from './mainGameCards';

export type ShopKind = 'regular' | 'unique';
export type StrategyMode = 'farm' | 'balanced';
export type TagColor = 'amber' | 'cyan' | 'emerald' | 'rose' | 'purple' | 'slate';

export interface PolyPowFormula {
  readonly c0: number;
  readonly c1: number;
  readonly r0: number;
  readonly r1: number;
  readonly flatOffset?: number;
}

export interface UpgradeDefinition {
  readonly id: string;
  readonly shop: ShopKind;
  readonly saveKey: string;
  readonly bonusKey?: string;
  readonly defaultBonus?: string;
  readonly saveKeys: readonly string[];
  readonly name: string;
  readonly desc: string;
  readonly tag: string;
  readonly tagColor: TagColor;
  readonly costFormula?: PolyPowFormula;
  readonly costTable?: readonly string[];
  readonly tierBonuses?: readonly TierBonus[];
  readonly manualCostOnly?: boolean;
  readonly baseCost: string;
  readonly costMult: number;
  readonly defaultLevel: number;
  readonly maxLevel: number | null;
  readonly weights: Readonly<Record<StrategyMode, number>>;
}

export interface WatchlistPriorityMeta {
  readonly label: string;
  readonly badgeClass: string;
  readonly weights: Readonly<Record<StrategyMode, number>>;
}

export const WATCHLIST_PRIORITIES: Readonly<Record<WatchlistPriority, WatchlistPriorityMeta>> = {
  milestone: {
    label: 'Milestone',
    badgeClass: 'bg-milestone-soft text-milestone-text border-milestone-border',
    weights: { farm: 2.2, balanced: 5.5 },
  },
  high: {
    label: 'High',
    badgeClass: 'bg-unique-soft text-unique-text border-unique-border',
    weights: { farm: 1.1, balanced: 2.8 },
  },
  standard: {
    label: 'Standard',
    badgeClass: 'bg-surface-subtle text-ink-secondary border-border',
    weights: { farm: 0.45, balanced: 1.4 },
  },
  skip: {
    label: 'Skip',
    badgeClass: 'bg-canvas text-ink-muted border-border',
    weights: { farm: 0, balanced: 0 },
  },
};

export const DEFAULT_UPGRADES: readonly UpgradeDefinition[] = [
  // --- FRENCH FRY CORNER ---
  {
    id: 'reg_fries_mult',
    shop: 'regular',
    saveKey: 'FarmingShopFriesEarning',
    bonusKey: 'FrenchFriesBonus',
    defaultBonus: '9.83e4',
    saveKeys: ['farmingshopfriesearning', 'friesearning', 'friesmult'],
    name: 'Multiply Fries Earned',
    desc: '+5% multiplicative Fries per level (Exact FAPI formula • Max 2500)',
    tag: 'S-Tier Priority',
    tagColor: 'amber',
    costFormula: { c0: 5, c1: 1, r0: 1.075, r1: 0.00375 },
    baseCost: '10',
    costMult: 1.4736,
    defaultLevel: 97,
    maxLevel: 2500,
    weights: { farm: 2.5, balanced: 2.1 },
  },
  {
    id: 'reg_assembly_cost',
    shop: 'regular',
    saveKey: 'FarmingShopFriesAssemblyCost',
    bonusKey: 'AssemblyCostReductionBonus',
    defaultBonus: '44.4',
    saveKeys: ['farmingshopfriesassemblycost', 'assemblycost', 'assembly'],
    name: 'Assembly Cost Reduction',
    desc: '÷1.25 Assembly costs per level (Exact FAPI formula • Max 250)',
    tag: 'Mid-Late Key',
    tagColor: 'cyan',
    costFormula: { c0: 2.5e9, c1: 5e8, r0: 2.25, r1: 0.05 },
    baseCost: '1e10',
    costMult: 3.1174,
    defaultLevel: 17,
    maxLevel: 250,
    weights: { farm: 1.9, balanced: 1.75 },
  },
  {
    id: 'reg_protein_bonus',
    shop: 'regular',
    saveKey: 'FarmingShopFriesProtein',
    bonusKey: 'ProteinBonus',
    defaultBonus: '28.2',
    saveKeys: ['farmingshopfriesprotein', 'friesprotein', 'protein'],
    name: 'Protein Bonus',
    desc: '+10% multiplicative Protein per level (Exact FAPI formula • Max 1500)',
    tag: 'Strong',
    tagColor: 'emerald',
    costFormula: { c0: 1e9, c1: 2e8, r0: 1.75, r1: 0.03 },
    baseCost: '1e8',
    costMult: 2.8891,
    defaultLevel: 22,
    maxLevel: 1500,
    weights: { farm: 1.5, balanced: 1.35 },
  },
  {
    id: 'reg_contagion_hp',
    shop: 'regular',
    saveKey: 'FarmingShopFriesContagionHP',
    bonusKey: 'ContagionHPReductionBonus',
    defaultBonus: '6462',
    saveKeys: ['farmingshopfriescontagionhp', 'contagionhp', 'contagion'],
    name: 'Contagion HP Reduction',
    desc: '÷1.25 Contagion HP per level (Exact FAPI formula • Max 300)',
    tag: 'Strong',
    tagColor: 'emerald',
    costFormula: { c0: 500, c1: 100, r0: 2.0, r1: 0.04 },
    baseCost: '5e6',
    costMult: 2.5119,
    defaultLevel: 30,
    maxLevel: 300,
    weights: { farm: 1.4, balanced: 1.25 },
  },
  {
    id: 'reg_grasshopper_dmg',
    shop: 'regular',
    saveKey: 'FarmingShopFriesGrasshopperDamage',
    bonusKey: 'GrasshopperDamageBonus',
    defaultBonus: '2.06e6',
    saveKeys: ['farmingshopfriesgrasshopperdamage', 'grasshopperdamage', 'grasshopper'],
    name: 'Grasshopper Damage',
    desc: '+10% multiplicative Grasshopper dmg per level (Exact FAPI formula • Max 2000)',
    tag: 'Core',
    tagColor: 'slate',
    costFormula: { c0: 150, c1: 25, r0: 1.5, r1: 0.02 },
    baseCost: '2.5e3',
    costMult: 2.2558,
    defaultLevel: 40,
    maxLevel: 2000,
    weights: { farm: 1.3, balanced: 1.15 },
  },
  {
    id: 'reg_manual_harvest_formula',
    shop: 'regular',
    saveKey: 'FarmingShopPlantManualHarvestFormula',
    bonusKey: 'PlantManualHarvestBonus',
    defaultBonus: '1.40',
    saveKeys: ['farmingshopplantmanualharvestformula', 'manualharvestformula', 'harvestformula'],
    name: 'Improve Harvest Formula',
    desc: '~+2% exponential Harvested Plant formula per level (Exact FAPI formula • Max 3500)',
    tag: 'Core',
    tagColor: 'slate',
    costFormula: { c0: 0, c1: 2, r0: 1.025, r1: 0.00125, flatOffset: 2 },
    baseCost: '2',
    costMult: 1.25,
    defaultLevel: 166,
    maxLevel: 3500,
    weights: { farm: 1.2, balanced: 1.05 },
  },
  {
    id: 'reg_plant_healthy_potato',
    shop: 'regular',
    saveKey: 'FarmingShopPlantHealthyPotatoEarning',
    saveKeys: [
      'farmingshopplanthealthypotatoearning',
      'planthealthypotatoearning',
      'healthypotatoearning',
    ],
    name: 'Healthy Potato',
    desc: '+10% multiplicative Healthy Potatoes per level (Exact FAPI formula • Max 4000)',
    tag: 'Core',
    tagColor: 'slate',
    costFormula: { c0: 0, c1: 1, r0: 1.015, r1: 0.00075, flatOffset: 1 },
    baseCost: '1',
    costMult: 1.2,
    defaultLevel: 213,
    maxLevel: 4000,
    weights: { farm: 1.1, balanced: 0.95 },
  },
  {
    id: 'reg_healthy_potato',
    shop: 'regular',
    saveKey: 'FarmingShopFriesHealthyBonus',
    bonusKey: 'HealthyPotatoBonus',
    defaultBonus: '1.07e53',
    saveKeys: ['farmingshopfrieshealthybonus', 'frieshealthybonus', 'healthybonus'],
    name: 'Fries Bonus to Healthy Potatoes',
    desc: 'Boosts Healthy Potato multiplier from Fries (Log-scaled; low priority • Max 3500)',
    tag: 'Low ROI Trap',
    tagColor: 'rose',
    costFormula: { c0: 10, c1: 2, r0: 1.025, r1: 0.00125 },
    baseCost: '25',
    costMult: 1.2497,
    defaultLevel: 164,
    maxLevel: 3500,
    weights: { farm: 0.08, balanced: 0.06 },
  },
  {
    id: 'reg_auto_plot',
    shop: 'regular',
    saveKey: 'FarmingShopAutoPlotBought',
    saveKeys: ['farmingshopautoplotbought', 'autoplotbought', 'autoplot'],
    name: 'Auto Plot',
    desc: 'Automatically plants & harvests active farm plots (Exact 12-tier cost table)',
    tag: 'Utility Cap 12',
    tagColor: 'amber',
    costTable: FAPI_EXACT_DATA.autoPlotCosts,
    baseCost: '1',
    costMult: 100000,
    defaultLevel: 7,
    maxLevel: 12,
    weights: { farm: 6.0, balanced: 5.0 },
  },
  {
    id: 'reg_keep_plot',
    shop: 'regular',
    saveKey: 'FarmingShopKeepPlotBought',
    saveKeys: ['farmingshopkeepplotbought', 'keepplotbought', 'keepplot'],
    name: 'Keep Plot on Prestige',
    desc: 'Retains unlocked plots across Fryscensions (Exact 11-tier cost table)',
    tag: 'Utility Cap 11',
    tagColor: 'amber',
    costTable: FAPI_EXACT_DATA.keepPlotCosts,
    baseCost: '1e4',
    costMult: 1000,
    defaultLevel: 6,
    maxLevel: 11,
    weights: { farm: 1.6, balanced: 1.4 },
  },

  // --- UNIQUE FRENCH FRY CORNER ---
  {
    id: 'uniq_global_fries',
    shop: 'unique',
    saveKey: 'FarmingShopUniqueFries',
    bonusKey: 'FriesBonusUniqueShop',
    defaultBonus: '64',
    costTable: FAPI_EXACT_DATA.uniqueFarm.uniq_global_fries?.costs,
    tierBonuses: FAPI_EXACT_DATA.uniqueFarm.uniq_global_fries?.bonuses,
    saveKeys: ['farmingshopuniquefries', 'uniquefries'],
    name: 'Unique Fries Multiplier',
    desc: 'Exact 19-tier Fries multiplier table (×2 / ×3 / ×4 / POW)',
    tag: 'Unique S-Tier',
    tagColor: 'amber',
    baseCost: '5e6',
    costMult: 100,
    defaultLevel: 6,
    maxLevel: 19,
    weights: { farm: 20.0, balanced: 16.0 },
  },
  {
    id: 'uniq_global_gh',
    shop: 'unique',
    saveKey: 'FarmingShopUniqueGrasshopperDmg',
    bonusKey: 'GHDmgBonusUniqueShop',
    defaultBonus: '11664',
    costTable: FAPI_EXACT_DATA.uniqueFarm.uniq_global_gh?.costs,
    tierBonuses: FAPI_EXACT_DATA.uniqueFarm.uniq_global_gh?.bonuses,
    saveKeys: ['farmingshopuniquegrasshopperdmg', 'uniquegrasshopper'],
    name: 'Unique Grasshopper Damage',
    desc: 'Exact 25-tier Grasshopper damage table (×2–×6 / POW)',
    tag: 'Farm Unique',
    tagColor: 'emerald',
    baseCost: '1e2',
    costMult: 100,
    defaultLevel: 9,
    maxLevel: 25,
    weights: { farm: 1.8, balanced: 1.5 },
  },
  {
    id: 'uniq_global_contagion',
    shop: 'unique',
    saveKey: 'FarmingShopUniqueContagionHP',
    bonusKey: 'ContagionBonusUniqueShop',
    defaultBonus: '8',
    costTable: FAPI_EXACT_DATA.uniqueFarm.uniq_global_contagion?.costs,
    tierBonuses: FAPI_EXACT_DATA.uniqueFarm.uniq_global_contagion?.bonuses,
    saveKeys: ['farmingshopuniquecontagionhp', 'uniquecontagion'],
    name: 'Unique Contagion HP',
    desc: 'Exact 15-tier Contagion HP reduction table (×2 / ×3 / ×4 / POW)',
    tag: 'Farm Unique',
    tagColor: 'emerald',
    baseCost: '2.5e10',
    costMult: 1000,
    defaultLevel: 3,
    maxLevel: 15,
    weights: { farm: 1.85, balanced: 1.55 },
  },
  {
    id: 'uniq_global_protein',
    shop: 'unique',
    saveKey: 'FarmingShopUniqueProtein',
    bonusKey: 'ProteinBonusUniqueShop',
    defaultBonus: '3.375',
    costTable: FAPI_EXACT_DATA.uniqueFarm.uniq_global_protein?.costs,
    tierBonuses: FAPI_EXACT_DATA.uniqueFarm.uniq_global_protein?.bonuses,
    saveKeys: ['farmingshopuniqueprotein', 'uniqueprotein'],
    name: 'Unique Protein Bonus',
    desc: 'Exact 22-tier Protein multiplier table (×1.5–×5 / POW)',
    tag: 'Farm Unique',
    tagColor: 'cyan',
    baseCost: '5e11',
    costMult: 1000,
    defaultLevel: 3,
    maxLevel: 22,
    weights: { farm: 1.8, balanced: 1.6 },
  },
  {
    id: 'uniq_global_healthy',
    shop: 'unique',
    saveKey: 'FarmingShopUniqueHealthy',
    bonusKey: 'HealthyPotatoBonusUniqueShop',
    defaultBonus: '1.22e7',
    costTable: FAPI_EXACT_DATA.uniqueFarm.uniq_global_healthy?.costs,
    tierBonuses: FAPI_EXACT_DATA.uniqueFarm.uniq_global_healthy?.bonuses,
    saveKeys: ['farmingshopuniquehealthy', 'uniquehealthy'],
    name: 'Unique Healthy Potato Bonus',
    desc: 'Exact 36-tier Healthy Potato multiplier table (×2–×20 / POW)',
    tag: 'Farm Unique',
    tagColor: 'emerald',
    baseCost: '1e5',
    costMult: 10,
    defaultLevel: 13,
    maxLevel: 36,
    weights: { farm: 1.15, balanced: 0.95 },
  },
  {
    id: 'uniq_main_game',
    shop: 'unique',
    saveKey: 'FarmingShopUniqueMainGame',
    manualCostOnly: true,
    saveKeys: ['farmingshopuniquemaingame', 'uniquemaingame'],
    name: 'Unique Main Game (133 Cards)',
    desc: 'Auto-synced 1:1 with FarmingShopUniqueMainGame in catalog below',
    tag: 'Main Game',
    tagColor: 'purple',
    baseCost: '',
    costMult: 10,
    defaultLevel: 25,
    maxLevel: 133,
    weights: { farm: 0.45, balanced: 2.0 },
  },
];
