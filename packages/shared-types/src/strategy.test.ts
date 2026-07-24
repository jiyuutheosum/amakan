import { describe, expect, it } from 'vitest';
import { CATEGORIES } from './enums.js';
import { STRATEGY_MODULES, getStrategyModulesForCategory } from './strategy.js';

describe('strategy content', () => {
  it('has unique ids across all modules', () => {
    const ids = STRATEGY_MODULES.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has at least one category-specific module for every category', () => {
    for (const category of CATEGORIES) {
      const count = STRATEGY_MODULES.filter((m) => m.category === category).length;
      expect(count).toBeGreaterThan(0);
    }
  });

  it('has at least one general module', () => {
    expect(STRATEGY_MODULES.some((m) => m.category === null)).toBe(true);
  });

  describe('getStrategyModulesForCategory', () => {
    it('puts category-specific modules ahead of general ones', () => {
      const modules = getStrategyModulesForCategory('FOOD_BAKED_GOODS');
      const firstGeneralIndex = modules.findIndex((m) => m.category === null);
      const lastCategoryIndex = modules.map((m) => m.category).lastIndexOf('FOOD_BAKED_GOODS');
      expect(lastCategoryIndex).toBeLessThan(firstGeneralIndex);
    });

    it('excludes modules for other categories', () => {
      const modules = getStrategyModulesForCategory('FOOD_BAKED_GOODS');
      expect(modules.some((m) => m.category === 'CRAFTS_SOUVENIRS')).toBe(false);
    });

    it('includes every general module regardless of category', () => {
      const modules = getStrategyModulesForCategory('JEWELRY_ACCESSORIES');
      const generalCount = STRATEGY_MODULES.filter((m) => m.category === null).length;
      expect(modules.filter((m) => m.category === null)).toHaveLength(generalCount);
    });
  });
});
