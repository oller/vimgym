import { act, renderHook } from "@testing-library/react";
import { NuqsAdapter } from "nuqs/adapters/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LEVELS } from "../../data/levels";
import { useGameStore } from "../../store/useGameStore";
import { useLevelId } from "../useLevelId";

const wrapper = ({ children }: { children: ReactNode }) => (
  <NuqsAdapter>{children}</NuqsAdapter>
);

describe("useLevelId", () => {
  beforeEach(() => {
    useGameStore.getState().setLevel(LEVELS[0].id);
    window.history.replaceState({}, "", "/");
  });

  afterEach(() => {
    window.history.replaceState({}, "", "/");
  });

  it("defaults to LEVELS[0].id when URL has no levelId", () => {
    const { result } = renderHook(() => useLevelId(), { wrapper });
    expect(result.current[0]).toBe(LEVELS[0].id);
  });

  it("falls back to LEVELS[0].id for unknown levelId in URL", () => {
    window.history.replaceState({}, "", "/?levelId=unknown-level");
    const { result } = renderHook(() => useLevelId(), { wrapper });
    expect(result.current[0]).toBe(LEVELS[0].id);
  });

  it("reads valid levelId from URL and syncs setLevelId to URL and store", () => {
    window.history.replaceState({}, "", `/?levelId=${LEVELS[1].id}`);
    const { result } = renderHook(() => useLevelId(), { wrapper });

    expect(result.current[0]).toBe(LEVELS[1].id);

    act(() => {
      result.current[1]("flip-ternary");
    });

    expect(result.current[0]).toBe("flip-ternary");
    expect(useGameStore.getState().currentLevel).toBe("flip-ternary");
  });
});
