// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LEVELS } from "../../data/levels";
import * as analytics from "../../lib/analytics";
import { useGameStore } from "../useGameStore";

describe("useGameStore", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useGameStore.getState().setLevel(LEVELS[0].id);
    useGameStore.setState({ resetCount: 0, isPoweredOff: false });
  });

  it("initializes with correct default values", () => {
    const state = useGameStore.getState();
    expect(state.currentText).toBe(LEVELS[0].startText);
    expect(state.targetText).toBe(LEVELS[0].targetText);
    expect(state.history).toEqual([]);
    expect(state.isCompleted).toBe(false);
  });

  it("updates text and checks completion", () => {
    const analyticsSpy = vi
      .spyOn(analytics, "submitCompletionAnalytics")
      .mockResolvedValue(undefined);
    const { updateText, addKeyStroke } = useGameStore.getState();

    addKeyStroke("x");
    addKeyStroke("x");

    updateText("incomplete text");
    expect(useGameStore.getState().isCompleted).toBe(false);
    expect(analyticsSpy).not.toHaveBeenCalled();

    updateText(LEVELS[0].targetText);

    const state = useGameStore.getState();
    expect(state.currentText).toBe(LEVELS[0].targetText);
    expect(state.isCompleted).toBe(true);
    expect(analyticsSpy).toHaveBeenCalledExactlyOnceWith(LEVELS[0].id, 2, [
      "x",
      "x",
    ]);
  });

  it("logs keystrokes", () => {
    const { addKeyStroke } = useGameStore.getState();
    addKeyStroke("h");
    addKeyStroke("j");

    expect(useGameStore.getState().history).toEqual(["h", "j"]);
  });

  it("resets level and increments resetCount", () => {
    const { updateText, addKeyStroke, resetLevel } = useGameStore.getState();

    addKeyStroke("a");
    updateText(LEVELS[0].targetText);
    expect(useGameStore.getState().isCompleted).toBe(true);

    resetLevel();

    const state = useGameStore.getState();
    expect(state.currentText).toBe(LEVELS[0].startText);
    expect(state.history).toEqual([]);
    expect(state.isCompleted).toBe(false);
    expect(state.resetCount).toBe(1);
  });

  it("switches to different level with correct text and resets state", () => {
    const { setLevel, addKeyStroke, updateText } = useGameStore.getState();

    addKeyStroke("d");
    addKeyStroke("w");
    updateText(LEVELS[0].targetText);

    expect(useGameStore.getState().isCompleted).toBe(true);
    expect(useGameStore.getState().currentLevel).toBe(LEVELS[0].id);

    setLevel(LEVELS[1].id);

    const state = useGameStore.getState();
    expect(state.currentLevel).toBe(LEVELS[1].id);
    expect(state.startText).toBe(LEVELS[1].startText);
    expect(state.targetText).toBe(LEVELS[1].targetText);
    expect(state.currentText).toBe(LEVELS[1].startText);
    expect(state.history).toEqual([]);
    expect(state.isCompleted).toBe(false);
  });

  it("ignores unknown level IDs in setLevel", () => {
    const { setLevel, addKeyStroke } = useGameStore.getState();
    addKeyStroke("x");

    setLevel("nonexistent-level");

    const state = useGameStore.getState();
    expect(state.currentLevel).toBe(LEVELS[0].id);
    expect(state.history).toEqual(["x"]);
  });

  it("toggles isPoweredOff via setPoweredOff", () => {
    expect(useGameStore.getState().isPoweredOff).toBe(false);

    useGameStore.getState().setPoweredOff(true);
    expect(useGameStore.getState().isPoweredOff).toBe(true);

    useGameStore.getState().setPoweredOff(false);
    expect(useGameStore.getState().isPoweredOff).toBe(false);
  });

  it("preserves leading indentation when checking visual-block-insert completion", () => {
    const spy = vi
      .spyOn(analytics, "submitCompletionAnalytics")
      .mockResolvedValue(undefined);
    const { setLevel, updateText } = useGameStore.getState();

    setLevel("visual-block-insert");
    updateText("name: John\n  age: 30\n  city: Paris");
    expect(useGameStore.getState().isCompleted).toBe(false);
    expect(spy).not.toHaveBeenCalled();

    updateText("  name: John\n  age: 30\n  city: Paris");
    expect(useGameStore.getState().isCompleted).toBe(true);
    expect(spy).toHaveBeenCalledTimes(1);

    // Subsequent edits while already completed do not re-submit analytics
    updateText("  name: John\n  age: 30\n  city: Paris\n");
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });
});
