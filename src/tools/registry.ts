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
];
