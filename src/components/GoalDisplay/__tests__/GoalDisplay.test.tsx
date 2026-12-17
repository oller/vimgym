import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { LEVELS } from "../../../data/levels";
import { useGameStore } from "../../../store/useGameStore";
import { GoalDisplay } from "../GoalDisplay";

describe("GoalDisplay", () => {
  beforeEach(() => {
    useGameStore.getState().setLevel(LEVELS[0].id);
    useGameStore.setState({ resetCount: 0 });
  });

  it("renders the current level number, total count, and description", () => {
    render(<GoalDisplay />);

    expect(
      screen.getByRole("heading", { name: `Level 1 of ${LEVELS.length}` }),
    ).toBeInTheDocument();
    expect(screen.getByText(LEVELS[0].description)).toBeInTheDocument();
  });

  it("shows 'Reset Level' while active and 'Retry Level' when completed", () => {
    const { rerender } = render(<GoalDisplay />);
    expect(
      screen.getByRole("button", { name: "Reset Level" }),
    ).toBeInTheDocument();

    act(() => {
      useGameStore.setState({ isCompleted: true });
    });
    rerender(<GoalDisplay />);

    expect(
      screen.getByRole("button", { name: "Retry Level" }),
    ).toBeInTheDocument();
  });

  it("resets the level when the reset button is clicked", async () => {
    const user = userEvent.setup();
    useGameStore.getState().addKeyStroke("d");
    useGameStore.getState().updateText(LEVELS[0].targetText);

    render(<GoalDisplay />);
    await user.click(screen.getByRole("button", { name: "Retry Level" }));

    const state = useGameStore.getState();
    expect(state.isCompleted).toBe(false);
    expect(state.history).toEqual([]);
    expect(state.currentText).toBe(LEVELS[0].startText);
    expect(state.resetCount).toBe(1);
  });
});
