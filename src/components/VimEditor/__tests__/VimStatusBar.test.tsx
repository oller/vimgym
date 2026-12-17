import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { VimStatusBar } from "../VimStatusBar";

describe("VimStatusBar", () => {
  it.each([
    ["normal", "bg-tokyo-night-turquoise/70"],
    ["insert", "bg-tokyo-night-sapphire/70"],
    ["INSERT", "bg-tokyo-night-sapphire/70"],
    ["visual", "bg-tokyo-night-peach/70"],
    ["replace", "bg-tokyo-night-lavender/70"],
  ])("renders %s mode with expected badge class", (mode, expectedClass) => {
    render(<VimStatusBar mode={mode} />);
    const badge = screen.getByText(mode);
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass(expectedClass);
  });
});
