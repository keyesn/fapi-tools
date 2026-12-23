import { describe, expect, it } from 'vitest';
import {
  selectPersistedFrySplitterState,
  useFrySplitterStore,
} from '../../../../src/tools/fry-splitter/store/frySplitterStore';

describe('selectPersistedFrySplitterState', () => {
  it('excludes transient mainGameSearch and all action functions while keeping durable state', () => {
    const storeSnapshot = {
      ...useFrySplitterStore.getState(),
      mainGameSearch: 'ascension',
      mainGameFilter: 'unbought' as const,
    };

    const persisted = selectPersistedFrySplitterState(storeSnapshot);

    expect(persisted).not.toHaveProperty('mainGameSearch');
    expect(persisted.mainGameFilter).toBe('unbought');
    expect(persisted.availableFriesStr).toBeTruthy();
    expect(persisted.levels).toBeDefined();

    for (const [key, value] of Object.entries(persisted)) {
      expect(typeof value, `persisted field "${key}" should not be a function`).not.toBe(
        'function',
      );
    }
  });
});
