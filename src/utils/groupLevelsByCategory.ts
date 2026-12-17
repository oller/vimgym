import type { Level, LevelCategory } from "../data/levels";
import { LEVEL_CATEGORIES } from "../data/levels";

export const CATEGORY_ORDER = LEVEL_CATEGORIES;

type LevelGroup = {
  category: LevelCategory;
  levels: Level[];
};

export const groupLevelsByCategory = (levels: Level[]): LevelGroup[] => {
  const map = new Map<LevelCategory, Level[]>();

  for (const level of levels) {
    let existing = map.get(level.category);
    if (!existing) {
      existing = [];
      map.set(level.category, existing);
    }
    existing.push(level);
  }

  return CATEGORY_ORDER.filter((cat) => map.has(cat)).map((cat) => ({
    category: cat,
    // biome-ignore lint/style/noNonNullAssertion: filtered by map.has above
    levels: map.get(cat)!,
  }));
};
