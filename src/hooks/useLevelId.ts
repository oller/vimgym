import { parseAsString, useQueryState } from "nuqs";
import { useCallback, useEffect } from "react";
import { LEVELS } from "../data/levels";
import { useGameStore } from "../store/useGameStore";

export const useLevelId = () => {
  const [levelId, setQueryLevelId] = useQueryState(
    "levelId",
    parseAsString.withDefault(LEVELS[0].id).withOptions({
      history: "replace",
      shallow: false,
    }),
  );

  const setLevel = useGameStore((state) => state.setLevel);

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const id = params.get("levelId");
      const nextId = id && LEVELS.some((l) => l.id === id) ? id : LEVELS[0].id;
      if (nextId !== useGameStore.getState().currentLevel) {
        setLevel(nextId);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [setLevel]);

  const setLevelId = useCallback(
    (id: string) => {
      setQueryLevelId(id);
      setLevel(id);
    },
    [setQueryLevelId, setLevel],
  );

  const validLevelId = LEVELS.some((l) => l.id === levelId)
    ? levelId
    : LEVELS[0].id;

  return [validLevelId, setLevelId] as const;
};
