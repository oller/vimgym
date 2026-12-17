import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LEVELS } from "../../../data/levels";
import type { PlayerDashboard } from "../../../schemas";
import { LevelSelectorItemStatsCard } from "../LevelSelectorItemStatsCard";

vi.mock("../../../hooks/api", () => ({
  useLevelScoreDistribution: vi.fn(),
}));

import { useLevelScoreDistribution } from "../../../hooks/api";

class ResizeObserverMock {
  callback: ResizeObserverCallback;
  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }
  observe(target: Element) {
    this.callback(
      [
        {
          contentRect: { width: 100, height: 40 },
          target,
        } as ResizeObserverEntry,
      ],
      this,
    );
  }
  unobserve() {}
  disconnect() {}
}

const sampleScore: PlayerDashboard[string] = {
  user: { best: 6, percentile: 90 },
  global: {
    best: 6,
    average: 8.44,
    completions: 20,
    best_score_log: ["x"],
  },
};

describe("LevelSelectorItemStatsCard", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", ResizeObserverMock);
    vi.mocked(useLevelScoreDistribution).mockReturnValue({
      data: undefined,
    } as unknown as ReturnType<typeof useLevelScoreDistribution>);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders loading indicator while distribution is pending and rounds average score", () => {
    render(
      <LevelSelectorItemStatsCard
        index={1}
        isStatsOpen
        level={LEVELS[0]}
        onCloseStats={vi.fn()}
        score={sampleScore}
      />,
    );

    expect(screen.getByText("LEVEL 1 STATS")).toBeInTheDocument();
    expect(screen.getByText("Avg Score")).toBeInTheDocument();
    expect(screen.getByText("8.4")).toBeInTheDocument();
    expect(screen.getByTestId("stats-loading")).toBeInTheDocument();
  });

  it("renders empty state and '-' fallback when no data is available", () => {
    vi.mocked(useLevelScoreDistribution).mockReturnValue({
      data: [],
    } as unknown as ReturnType<typeof useLevelScoreDistribution>);

    render(
      <LevelSelectorItemStatsCard
        index={2}
        isStatsOpen
        level={LEVELS[1]}
        onCloseStats={vi.fn()}
        score={undefined}
      />,
    );

    expect(screen.getByText("-")).toBeInTheDocument();
    expect(screen.getByText("No data yet")).toBeInTheDocument();
  });

  it("updates hovered score with singular and plural player labels and closes stats", async () => {
    const user = userEvent.setup();
    const onCloseStats = vi.fn();

    vi.mocked(useLevelScoreDistribution).mockReturnValue({
      data: [
        { score: 6, count: 1 },
        { score: 10, count: 4 },
      ],
    } as unknown as ReturnType<typeof useLevelScoreDistribution>);

    render(
      <LevelSelectorItemStatsCard
        index={1}
        isStatsOpen
        level={LEVELS[0]}
        onCloseStats={onCloseStats}
        score={sampleScore}
      />,
    );

    const svg = screen.getByLabelText("Score distribution chart");
    vi.spyOn(svg, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 100,
      height: 40,
      bottom: 40,
      right: 100,
      x: 0,
      y: 0,
      toJSON: () => {},
    });

    await user.pointer({ target: svg, coords: { clientX: 5, clientY: 20 } });
    expect(screen.getByText("Score")).toBeInTheDocument();
    expect(screen.getByText(/\(1 player\)/)).toBeInTheDocument();

    await user.pointer({ target: svg, coords: { clientX: 95, clientY: 20 } });
    expect(screen.getByText(/\(4 players\)/)).toBeInTheDocument();

    await user.unhover(svg);
    expect(screen.getByText("Avg Score")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close stats" }));
    expect(onCloseStats).toHaveBeenCalledOnce();
  });
});
