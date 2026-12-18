import type { SupabaseClient } from "@supabase/supabase-js";
import { act, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "../../../../tests/helpers/renderWithProviders";
import { LEVELS } from "../../../data/levels";
import { getSupabaseClient } from "../../../lib/supabase/client";
import { useGameStore } from "../../../store/useGameStore";
import type { Database } from "../../../types/database";
import { LevelSelector } from "../LevelSelector";

describe("LevelSelector", () => {
  beforeEach(() => {
    useGameStore.getState().setLevel(LEVELS[0].id);
  });

  it("renders all categories open by default and toggles collapsed state in localStorage", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LevelSelector />);

    const textObjectsSummary = screen
      .getByText(/text objects/i)
      .closest("summary");
    const textObjectsDetails = textObjectsSummary?.closest("details");
    expect(textObjectsSummary).not.toBeNull();
    expect(textObjectsDetails).toHaveAttribute("open");

    if (!textObjectsSummary) return;
    await user.click(textObjectsSummary);
    expect(textObjectsDetails).not.toHaveAttribute("open");
    expect(
      JSON.parse(localStorage.getItem("vimgym:category-collapsed") ?? "[]"),
    ).toEqual(["Text Objects"]);
  });

  it("survives malformed localStorage data and auto-expands category when active level enters it", () => {
    localStorage.setItem("vimgym:category-collapsed", "{broken-json");
    const { unmount } = renderWithProviders(<LevelSelector />);
    expect(
      screen.getByText(/text objects/i).closest("details"),
    ).toHaveAttribute("open");
    unmount();

    // Collapse "Text Objects" in storage, then navigate into a "Text Objects" level
    localStorage.setItem(
      "vimgym:category-collapsed",
      JSON.stringify(["Text Objects", "InvalidCategory"]),
    );
    renderWithProviders(<LevelSelector />);

    const textObjectsDetails = screen
      .getByText(/text objects/i)
      .closest("details");
    expect(textObjectsDetails).not.toHaveAttribute("open");

    act(() => {
      useGameStore.getState().setLevel("quote-wrapping");
    });

    expect(textObjectsDetails).toHaveAttribute("open");
  });

  it("switches the active level when a level item is clicked", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LevelSelector />);

    await user.click(screen.getByRole("button", { name: /typos galore/i }));

    expect(useGameStore.getState().currentLevel).toBe("typos-galore");
  });

  it("opens and closes the stats panel for a level", async () => {
    const user = userEvent.setup();
    const dashboard = {
      [LEVELS[0].id]: {
        user: { best: 6, percentile: 90 },
        global: {
          best: 6,
          average: 8.4,
          completions: 12,
          best_score_log: ["f", "s", "l", "d", "t", "."],
        },
      },
    };
    const mockRpc = vi.fn(async (fn: string) => {
      if (fn === "get_player_dashboard") {
        return { data: dashboard, error: null };
      }
      return {
        data: [
          { score: 6, count: 8 },
          { score: 8, count: 4 },
        ],
        error: null,
      };
    });
    vi.mocked(getSupabaseClient).mockReturnValue({
      rpc: mockRpc,
    } as unknown as SupabaseClient<Database>);

    renderWithProviders(<LevelSelector />);

    const statsButtons = await screen.findAllByRole("button", {
      name: /view stats/i,
    });
    await user.click(statsButtons[0]);

    const statsTitles = await screen.findAllByText("LEVEL 1 STATS");
    expect(statsTitles.length).toBeGreaterThan(0);
    expect(screen.getByText("8.4")).toBeInTheDocument();

    const statsCard =
      statsTitles[0].closest("div")?.parentElement?.parentElement;
    expect(statsCard).not.toBeNull();
    if (!statsCard) return;

    await user.click(
      within(statsCard).getByRole("button", { name: /close stats/i }),
    );
    expect(useGameStore.getState().currentLevel).toBe(LEVELS[0].id);
  });

  it("allows collapsing the active level's own category", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LevelSelector />);

    const activeSummary = screen
      .getByText(/deletion & insertion/i)
      .closest("summary");
    const activeDetails = activeSummary?.closest("details");
    expect(activeSummary).not.toBeNull();
    expect(activeDetails).toHaveAttribute("open");

    if (!activeSummary) return;
    await user.click(activeSummary);
    expect(activeDetails).not.toHaveAttribute("open");
  });
});
