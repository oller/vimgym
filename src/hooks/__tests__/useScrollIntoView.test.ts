import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useScrollIntoView } from "../useScrollIntoView";

const mockScrollIntoView = vi.fn();
let rafCallbacks = new Map<number, () => void>();
let nextRafId = 1;

beforeEach(() => {
  vi.clearAllMocks();
  rafCallbacks = new Map();
  nextRafId = 1;
  vi.stubGlobal("requestAnimationFrame", (cb: () => void) => {
    const id = nextRafId++;
    rafCallbacks.set(id, cb);
    return id;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => {
    rafCallbacks.delete(id);
  });
  window.HTMLElement.prototype.scrollIntoView = mockScrollIntoView;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const flushRAF = () => {
  const firstFrame = [...rafCallbacks.values()];
  rafCallbacks.clear();
  for (const cb of firstFrame) cb();

  const secondFrame = [...rafCallbacks.values()];
  rafCallbacks.clear();
  for (const cb of secondFrame) cb();
};

describe("useScrollIntoView", () => {
  it("returns a ref", () => {
    const { result } = renderHook(() => useScrollIntoView(0));
    expect(result.current).toBeDefined();
    expect(result.current.current).toBeNull();
  });

  it("calls scrollIntoView when trigger changes", () => {
    const { result, rerender } = renderHook(
      ({ trigger }) => useScrollIntoView(trigger),
      {
        initialProps: { trigger: 0 },
      },
    );

    const div = document.createElement("div");
    result.current.current = div;

    rerender({ trigger: 1 });
    flushRAF();

    expect(mockScrollIntoView).toHaveBeenCalledExactlyOnceWith({
      behavior: "smooth",
      block: "nearest",
    });
  });

  it("does not call scrollIntoView when ref is null", () => {
    const { rerender } = renderHook(
      ({ trigger }) => useScrollIntoView(trigger),
      {
        initialProps: { trigger: 0 },
      },
    );

    rerender({ trigger: 1 });
    flushRAF();

    expect(mockScrollIntoView).not.toHaveBeenCalled();
  });

  it("uses custom options when provided", () => {
    const { result, rerender } = renderHook(
      ({ trigger, options }) => useScrollIntoView(trigger, options),
      {
        initialProps: {
          trigger: 0,
          options: {
            behavior: "auto",
            block: "start",
            inline: "center",
          } as const,
        },
      },
    );

    const div = document.createElement("div");
    result.current.current = div;

    rerender({
      trigger: 1,
      options: { behavior: "auto", block: "start", inline: "center" } as const,
    });
    flushRAF();

    expect(mockScrollIntoView).toHaveBeenCalledExactlyOnceWith({
      behavior: "auto",
      block: "start",
      inline: "center",
    });
  });

  it("calls scrollIntoView multiple times when trigger changes multiple times", () => {
    const { result, rerender } = renderHook(
      ({ trigger }) => useScrollIntoView(trigger),
      {
        initialProps: { trigger: 0 },
      },
    );

    const div = document.createElement("div");
    result.current.current = div;

    rerender({ trigger: 1 });
    flushRAF();

    rerender({ trigger: 2 });
    flushRAF();

    rerender({ trigger: 3 });
    flushRAF();

    expect(mockScrollIntoView).toHaveBeenCalledTimes(3);
  });

  it("does not re-scroll when rerendered with a new inline options object for the same trigger", async () => {
    const { result, rerender } = renderHook(
      ({ trigger, options }) => useScrollIntoView(trigger, options),
      {
        initialProps: {
          trigger: "level-1",
          options: { behavior: "smooth", block: "center" } as const,
        },
      },
    );

    result.current.current = document.createElement("div");
    await flushRAF();
    const initialCalls = mockScrollIntoView.mock.calls.length;

    rerender({
      trigger: "level-1",
      options: { behavior: "smooth", block: "center" } as const,
    });
    await flushRAF();

    expect(mockScrollIntoView).toHaveBeenCalledTimes(initialCalls);
  });

  it("cancels inner requestAnimationFrame when unmounted between frames", () => {
    const { result, rerender, unmount } = renderHook(
      ({ trigger }) => useScrollIntoView(trigger),
      { initialProps: { trigger: 0 } },
    );

    result.current.current = document.createElement("div");
    rerender({ trigger: 1 });

    // Run only frame 1, then unmount before frame 2 fires
    const frame1 = [...rafCallbacks.values()];
    rafCallbacks.clear();
    for (const cb of frame1) cb();

    unmount();

    const frame2 = [...rafCallbacks.values()];
    rafCallbacks.clear();
    for (const cb of frame2) cb();

    expect(mockScrollIntoView).not.toHaveBeenCalled();
  });
});
