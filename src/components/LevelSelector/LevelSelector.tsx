import * as Tooltip from "@radix-ui/react-tooltip";
import { useEffect, useState } from "react";
import type { LevelCategory } from "../../data/levels";
import { LEVEL_CATEGORIES, LEVELS } from "../../data/levels";
import { usePlayerDashboard } from "../../hooks/api";
import { useLevelId } from "../../hooks/useLevelId";
import { useScrollIntoView } from "../../hooks/useScrollIntoView";
import { getUserId } from "../../lib/analytics";
import { useGameStore } from "../../store/useGameStore";
import { groupLevelsByCategory } from "../../utils/groupLevelsByCategory";
import { LevelSelectorCategoryGroup } from "./LevelSelectorCategoryGroup";
import { LevelSelectorContext } from "./LevelSelectorContext";

const STORAGE_KEY = "vimgym:category-collapsed";

const isLevelCategory = (val: unknown): val is LevelCategory =>
  typeof val === "string" &&
  (LEVEL_CATEGORIES as readonly string[]).includes(val);

const loadCollapsedState = (): Set<LevelCategory> => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return new Set();
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return new Set();
    const valid = parsed.filter(isLevelCategory);
    return new Set(valid);
  } catch {
    return new Set();
  }
};

const saveCollapsedState = (collapsed: Set<LevelCategory>) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...collapsed]));
  } catch {
    // ignore storage errors
  }
};

export const LevelSelector = () => {
  const currentLevel = useGameStore((state) => state.currentLevel);
  const [, setLevelId] = useLevelId();

  const userId = getUserId();
  const { data: dashboard = {} } = usePlayerDashboard(userId);

  const scrollRef = useScrollIntoView<HTMLDivElement>(currentLevel, {
    behavior: "smooth",
    block: "center",
  });

  const groups = groupLevelsByCategory(LEVELS);
  const currentCategory = LEVELS.find((l) => l.id === currentLevel)?.category;

  const [collapsedCategories, setCollapsedCategories] = useState<
    Set<LevelCategory>
  >(() => {
    const initial = loadCollapsedState();
    if (currentCategory) {
      initial.delete(currentCategory);
    }
    return initial;
  });
  const [prevLevel, setPrevLevel] = useState(currentLevel);

  if (currentLevel !== prevLevel) {
    setPrevLevel(currentLevel);
    if (currentCategory && collapsedCategories.has(currentCategory)) {
      const next = new Set(collapsedCategories);
      next.delete(currentCategory);
      setCollapsedCategories(next);
    }
  }

  useEffect(() => {
    saveCollapsedState(collapsedCategories);
  }, [collapsedCategories]);

  const handleToggle = (category: LevelCategory) => {
    setCollapsedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  return (
    <Tooltip.Provider delayDuration={40}>
      <LevelSelectorContext
        value={{ currentLevel, dashboard, onSelect: setLevelId, scrollRef }}
      >
        <div className="w-full md:border-l font-roboto-mono border-gray-800 h-full flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto thin-scrollbar divide-y divide-gray-800">
            {groups.map((group) => {
              // Derive isOpen: a category is open unless explicitly collapsed.
              const isOpen = !collapsedCategories.has(group.category);

              return (
                <LevelSelectorCategoryGroup
                  isOpen={isOpen}
                  key={group.category}
                  levels={group.levels}
                  onToggle={() => handleToggle(group.category)}
                />
              );
            })}
          </div>
        </div>
      </LevelSelectorContext>
    </Tooltip.Provider>
  );
};
