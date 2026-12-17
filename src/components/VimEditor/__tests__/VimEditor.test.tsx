import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { renderWithRouter } from "../../../../tests/helpers/renderWithProviders";
import { LEVELS } from "../../../data/levels";
import { useGameStore } from "../../../store/useGameStore";
import { VimEditor } from "../VimEditor";

describe("VimEditor Integration", () => {
  beforeEach(() => {
    useGameStore.getState().setLevel(LEVELS[0].id);
  });

  it("handles normal mode delete and insert mode typing correctly", async () => {
    const user = userEvent.setup();
    renderWithRouter(<VimEditor />);

    const editor = await screen.findByRole("textbox");

    await user.click(editor);
    await user.keyboard("dd");
    expect(useGameStore.getState().currentText).toBe("");

    await user.keyboard("i");
    const longSentence =
      "The quick brown fox jumps over the lazy dog repeatedly.";
    await user.keyboard(longSentence);

    expect(useGameStore.getState().currentText).toBe(longSentence);
  });

  it("detects level completion and locks editor read-only afterward", async () => {
    const user = userEvent.setup();
    renderWithRouter(<VimEditor />);

    const editor = await screen.findByRole("textbox");
    await user.click(editor);
    await user.keyboard("ddi");

    const targetText = LEVELS[0].targetText;
    await user.keyboard(targetText);

    await waitFor(() => {
      expect(useGameStore.getState().currentText).toBe(targetText);
      expect(useGameStore.getState().isCompleted).toBe(true);
    });

    const completedCount = useGameStore.getState().history.length;
    await user.keyboard("extra");

    expect(useGameStore.getState().currentText).toBe(targetText);
    expect(useGameStore.getState().history.length).toBe(completedCount);
  });

  it("updates VimStatusBar mode on insert, escape, and visual transitions", async () => {
    const user = userEvent.setup();
    renderWithRouter(<VimEditor />);

    const editor = await screen.findByRole("textbox");
    await user.click(editor);

    expect(screen.getByText(/^normal$/i)).toBeInTheDocument();

    await user.keyboard("i");
    expect(screen.getByText(/^insert$/i)).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.getByText(/^normal$/i)).toBeInTheDocument();

    await user.keyboard("v");
    expect(screen.getByText(/^visual$/i)).toBeInTheDocument();
  });

  it("focuses editor on level change", async () => {
    renderWithRouter(<VimEditor />);

    const editor = await screen.findByRole("textbox");
    expect(editor).toHaveFocus();

    editor.blur();
    expect(editor).not.toHaveFocus();

    act(() => {
      useGameStore.getState().setLevel(LEVELS[1].id);
    });

    await waitFor(() => {
      const newEditor = screen.getByRole("textbox");
      expect(newEditor).toHaveFocus();
      expect(newEditor).not.toBe(editor);
    });
  });

  it("resets undo history on level change", async () => {
    const user = userEvent.setup();
    renderWithRouter(<VimEditor />);

    const editor = await screen.findByRole("textbox");
    await user.click(editor);

    await user.keyboard("dw");
    expect(useGameStore.getState().currentText).not.toBe(
      useGameStore.getState().startText,
    );

    act(() => {
      useGameStore.getState().setLevel("flip-ternary");
    });

    await waitFor(() => {
      expect(useGameStore.getState().currentText).toContain("const activity");
    });

    await user.keyboard("u");
    expect(useGameStore.getState().currentText).toContain("const activity");

    await user.keyboard("iTEST{Escape}");
    expect(useGameStore.getState().currentText).toContain("TEST");

    await user.keyboard("u");
    expect(useGameStore.getState().currentText).not.toContain("TEST");

    await user.keyboard("u");
    expect(useGameStore.getState().currentText).toContain("const activity");
  });
});
