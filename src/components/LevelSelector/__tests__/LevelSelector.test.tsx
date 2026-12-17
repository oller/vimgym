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

    const textObjectsBtn = screen.getByRole("button", {
      name: /text objects/i,
    });
    expect(textObjectsBtn).toHaveAttribute("aria-expanded", "true");

    await user.click(textObjectsBtn);
    expect(textObjectsBtn).toHaveAttribute("aria-expanded", "false");
    expect(
      JSON.parse(localStorage.getItem("vimgym:category-collapsed") ?? "[]"),
    ).toEqual(["Text Objects"]);
  });

  it("survives malformed localStorage data and auto-expands category when active level enters it", () => {
    localStorage.setItem("vimgym:category-collapsed", "{broken-json");
    const { unmount } = renderWithProviders(<LevelSelector />);
    expect(
      screen.getByRole("button", { name: /text objects/i }),
    ).toHaveAttribute("aria-expanded", "true");
    unmount();

    // Collapse "Text Objects" in storage, then navigate into a "Text Objects" level
    localStorage.setItem(
      "vimgym:category-collapsed",
      JSON.stringify(["Text Objects", "InvalidCategory"]),
    );
    renderWithProviders(<LevelSelector />);

    const textObjectsBtn = screen.getByRole("button", {
      name: /text objects/i,
    });
    expect(textObjectsBtn).toHaveAttribute("aria-expanded", "false");

    act(() => {
      useGameStore.getState().setLevel("quote-wrapping");
    });

    expect(textObjectsBtn).toHaveAttribute("aria-expanded", "true");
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

    const activeCategoryBtn = screen.getByRole("button", {
      name: /deletion & insertion/i,
    });
    expect(activeCategoryBtn).toHaveAttribute("aria-expanded", "true");

    await user.click(activeCategoryBtn);
    expect(activeCategoryBtn).toHaveAttribute("aria-expanded", "false");
  });
});
