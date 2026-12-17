import { QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createTestQueryClient } from "../../../../tests/helpers/renderWithProviders";
import { getLevelScoreDistribution, getPlayerDashboard } from "../../../api";
import { useLevelScoreDistribution, usePlayerDashboard } from "../index";

vi.mock("../../../api", () => ({
  getPlayerDashboard: vi.fn(),
  getLevelScoreDistribution: vi.fn(),
}));

const createWrapper = () => {
  const queryClient = createTestQueryClient();
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe("API hooks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("usePlayerDashboard stays disabled when userId is null", () => {
    const { result } = renderHook(() => usePlayerDashboard(null), {
      wrapper: createWrapper(),
    });

    expect(result.current.fetchStatus).toBe("idle");
    expect(getPlayerDashboard).not.toHaveBeenCalled();
  });

  it("usePlayerDashboard fetches dashboard when userId is provided", async () => {
    const mockDashboard = {
      "delete-words": {
        user: { best: 6, percentile: 90 },
        global: {
          best: 6,
          average: 8,
          completions: 10,
          best_score_log: ["x"],
        },
      },
    };
    vi.mocked(getPlayerDashboard).mockResolvedValue(mockDashboard);

    const { result } = renderHook(() => usePlayerDashboard("user-1"), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getPlayerDashboard).toHaveBeenCalledExactlyOnceWith("user-1");
    expect(result.current.data).toEqual(mockDashboard);
  });

  it("useLevelScoreDistribution respects enabled flag", async () => {
    const mockDist = [{ score: 6, count: 4 }];
    vi.mocked(getLevelScoreDistribution).mockResolvedValue(mockDist);

    const { result, rerender } = renderHook(
      ({ enabled }) => useLevelScoreDistribution("delete-words", enabled),
      {
        initialProps: { enabled: false },
        wrapper: createWrapper(),
      },
    );

    expect(getLevelScoreDistribution).not.toHaveBeenCalled();

    rerender({ enabled: true });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getLevelScoreDistribution).toHaveBeenCalledExactlyOnceWith(
      "delete-words",
    );
    expect(result.current.data).toEqual(mockDist);
  });
});
