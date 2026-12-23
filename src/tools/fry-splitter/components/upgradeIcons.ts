import {
  Anvil,
  ArrowLeftRight,
  ArrowUpCircle,
  Biohazard,
  Bookmark,
  Bot,
  Bug,
  Coins,
  Compass,
  Dna,
  Flag,
  Flame,
  Gauge,
  Gem,
  Hammer,
  Layers,
  LayoutGrid,
  Leaf,
  Lock,
  Map,
  Mountain,
  Package,
  PawPrint,
  Pickaxe,
  RefreshCw,
  Shovel,
  Skull,
  Sparkles,
  Sprout,
  Timer,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

const UPGRADE_ICON_MAP: Readonly<Record<string, LucideIcon>> = {
  // French Fry Corner
  reg_fries_mult: Flame,
  reg_assembly_cost: Wrench,
  reg_protein_bonus: Dna,
  reg_contagion_hp: Biohazard,
  reg_grasshopper_dmg: Bug,
  reg_manual_harvest_formula: Shovel,
  reg_plant_healthy_potato: Sprout,
  reg_healthy_potato: Sprout,
  reg_auto_plot: Bot,
  reg_keep_plot: Lock,

  // Unique French Fry Corner (farm tiers)
  uniq_global_fries: Flame,
  uniq_global_gh: Bug,
  uniq_global_contagion: Biohazard,
  uniq_global_protein: Dna,
  uniq_global_healthy: Sprout,
  uniq_main_game: LayoutGrid,
};

const MAIN_GAME_ICON_MAP: Readonly<Record<string, LucideIcon>> = {
  AscensionPoint: ArrowUpCircle,
  ExpeditionSlot: Compass,
  OutpostLimit: Flag,
  TownBuilder: Hammer,
  MinimumRarity: Gem,
  MinimumRating: Gauge,
  ReincarnationPtsBonus: RefreshCw,
  PetDropChance: PawPrint,
  CardPowerTransferReduction: Layers,
  SweetPotato: Leaf,
  SkullPowder: Skull,
  EnhancingBonus: Anvil,
  MaterialConversion: ArrowLeftRight,
  ExpeditionTokenBonus: Coins,
  PetLoadout: Bookmark,
  ExpeditionLoadout: Map,
  MineralChance: Mountain,
  BuildingTimeReduction: Timer,
  OutpostDropChance: Package,
  ImprovedMining: Pickaxe,
  SweetPotatoReduction: Leaf,
  SkullPowderReduction: Skull,
};

export function getUpgradeIcon(upgradeId: string, mainGameType?: string): LucideIcon {
  if (mainGameType) {
    return MAIN_GAME_ICON_MAP[mainGameType] ?? Sparkles;
  }
  return UPGRADE_ICON_MAP[upgradeId] ?? Sparkles;
}
