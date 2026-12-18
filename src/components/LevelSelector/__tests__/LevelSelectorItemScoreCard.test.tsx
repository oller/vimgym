import * as Tooltip from "@radix-ui/react-tooltip";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LEVELS } from "../../../data/levels";
import type { PlayerDashboard } from "../../../schemas";
import { LevelSelectorItemScoreCard } from "../LevelSelectorItemScoreCard";

const makeScore = (
  userBest: number | null,
  percentile: number | null,
  globalBest: number | null = 4,
): PlayerDashboard[string] => ({
  user: { best: userBest, percentile },
  global: {
    best: globalBest,
    average: 8,
    completions: 10,
    best_score_log: ["x"],
  },
});

const renderCard = (ui: React.ReactElement) =>
  render(<Tooltip.Provider>{ui}</Tooltip.Provider>);

describe("LevelSelectorItemScoreCard", () => {
  it("renders level index and name, and calls onClick when clicked", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    renderCard(
      <LevelSelectorItemScoreCard
        index={1}
        isCurrentLevel={false}
        level={LEVELS[0]}
        onClick={onClick}
        onShowStats={vi.fn()}
        score={undefined}
      />,
    );

    expect(screen.getByText("LEVEL 1")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /delete words/i }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it.each([
    [99.6, "Top 1%"],
    [75, "Top 25%"],
    [50, "Top 50%"],
    [49, "Bottom 49%"],
    [0.4, "Bottom 1%"],
  ])("formats percentile %s as %s", (percentile, expectedLabel) => {
    renderCard(
      <LevelSelectorItemScoreCard
        index={1}
        isCurrentLevel={false}
        level={LEVELS[0]}
        onClick={vi.fn()}
        onShowStats={vi.fn()}
        score={makeScore(10, percentile, 4)}
      />,
    );

    expect(screen.getByText("10")).toHaveClass("text-tokyo-night-turquoise");
    expect(screen.getByText(expectedLabel)).toBeInTheDocument();
  });

  it("hides percentile and uses gold styling on perfect score", () => {
    renderCard(
      <LevelSelectorItemScoreCard
        index={1}
        isCurrentLevel
        level={LEVELS[0]}
        onClick={vi.fn()}
        onShowStats={vi.fn()}
        score={makeScore(4, 100, 4)}
      />,
    );

    const mainButton = screen.getByRole("button", { name: /delete words/i });
    expect(within(mainButton).getByText("4")).toHaveClass(
      "text-tokyo-night-gold",
    );
    expect(screen.queryByText(/top|bottom/i)).not.toBeInTheDocument();
  });

  it("hides percentile when percentile is null", () => {
    renderCard(
      <LevelSelectorItemScoreCard
        index={1}
        isCurrentLevel={false}
        level={LEVELS[0]}
        onClick={vi.fn()}
        onShowStats={vi.fn()}
        score={makeScore(10, null, 4)}
      />,
    );

    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.queryByText(/top|bottom/i)).not.toBeInTheDocument();
  });
});
