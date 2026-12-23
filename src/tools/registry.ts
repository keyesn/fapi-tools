import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export interface FapiToolDefinition {
  readonly id: string;
  readonly name: string;
  readonly shortName: string;
  readonly description: string;
  readonly path: string;
  readonly icon: string;
  readonly component: LazyExoticComponent<ComponentType>;
}

const FrySplitterPage = lazy(() =>
  import('./fry-splitter/components/FrySplitterPage').then((m) => ({
    default: m.FrySplitterPage,
  })),
);

const TalentOptimizerPage = lazy(() =>
  import('./talent-optimizer/components/TalentOptimizerPage').then((m) => ({
    default: m.TalentOptimizerPage,
  })),
);

/**
 * Declarative registry of tools in the FAPI Tools suite.
 * To add a new tool, create src/tools/<tool-name>/ and append one entry here.
 */
export const TOOLS: readonly FapiToolDefinition[] = [
  {
    id: 'fry-splitter',
    name: 'FAPI Fry Splitter',
    shortName: 'Fry Splitter',
    description: 'French Fry Corner vs. Unique French Fry Corner Allocation Optimizer',
    path: '/fry-splitter',
    icon: '🍟',
    component: FrySplitterPage,
  },
  {
    id: 'talent-optimizer',
    name: 'Talent Tree Optimizer',
    shortName: 'Talent Tree',
    description: 'Main Class Talent Tree Optimizer & Auto-Talent Buy-Order Generator',
    path: '/talent-optimizer',
    icon: '🌳',
    component: TalentOptimizerPage,
  },
];
