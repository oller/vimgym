import type { ParsingContext } from "../vimsplain.types.js";
import { SPECIAL_KEYS } from "../vimsplain.types.js";
import { handleNormalMode } from "./normal.js";

/** Visual mode operators that act on the selection */
export const VISUAL_OPERATORS: Record<string, string> = {
  d: "delete selection",
  D: "delete selection",
  c: "change selection",
  C: "change selection",
  y: "yank selection",
  Y: "yank selection",
  x: "delete selection",
  X: "delete selection",
  s: "change selection",
  S: "change selection",
  "~": "toggle case of selection",
  ">": "indent selection",
  "<": "dedent selection",
  "=": "auto-indent selection",
  J: "join selection",
  p: "paste over selection",
  P: "paste over selection",
};

/** Visual mode g-prefixed operators */
export const VISUAL_G_OPERATORS: Record<string, string> = {
  c: "toggle comment selection",
  u: "lowercase selection",
  U: "uppercase selection",
  "~": "toggle case of selection",
  q: "format selection",
};

export function handleVisualMode(context: ParsingContext): void {
  // Esc or Ctrl-C exits visual mode
  for (const exitKey of [SPECIAL_KEYS.ESCAPE, SPECIAL_KEYS.CTRL_C]) {
    if (context.remaining.startsWith(exitKey)) {
      context.commands.push({
        matched: exitKey,
        explanation: "return to normal mode",
      });
      context.activeMode = "Normal";
      context.remaining = context.remaining.slice(exitKey.length);
      return;
    }
  }

  // Pressing the same visual key toggles out of visual mode back to Normal
  const toggleKey =
    context.activeMode === "Visual"
      ? "v"
      : context.activeMode === "VisualLine"
        ? "V"
        : SPECIAL_KEYS.CTRL_V;
  if (context.remaining.startsWith(toggleKey)) {
    const modeLabel =
      context.activeMode === "Visual"
        ? "visual mode"
        : context.activeMode === "VisualLine"
          ? "visual line mode"
          : "visual block mode";
    context.commands.push({
      matched: toggleKey,
      explanation: `exit ${modeLabel}`,
    });
    context.activeMode = "Normal";
    context.remaining = context.remaining.slice(toggleKey.length);
    return;
  }

  // g-prefixed visual operators (gc, gu, gU, g~, gq)
  if (context.remaining[0] === "g") {
    const nextChar = context.remaining[1] ?? "";
    if (Object.hasOwn(VISUAL_G_OPERATORS, nextChar)) {
      const op = `g${nextChar}`;
      context.commands.push({
        matched: op,
        explanation: VISUAL_G_OPERATORS[nextChar] as string,
      });
      context.activeMode = "Normal";
      context.remaining = context.remaining.slice(op.length);
      return;
    }
  }

  // Visual block multi-line insert/append
  if (
    context.activeMode === "VisualBlock" &&
    (context.remaining[0] === "I" || context.remaining[0] === "A")
  ) {
    const op = context.remaining[0] as string;
    context.commands.push({
      matched: op,
      explanation:
        op === "I"
          ? "insert before block selection on each line"
          : "append after block selection on each line",
    });
    context.activeMode = "Insert";
    context.insertBuffer = "";
    context.remaining = context.remaining.slice(1);
    return;
  }

  // Swap selection endpoints without leaving visual mode (not an insert trigger)
  if (context.remaining[0] === "o") {
    context.commands.push({
      matched: "o",
      explanation: "swap selection endpoints",
    });
    context.remaining = context.remaining.slice(1);
    return;
  }

  // Single-char visual operators
  const firstChar = context.remaining[0] ?? "";
  if (Object.hasOwn(VISUAL_OPERATORS, firstChar)) {
    const isChangeOp =
      firstChar === "c" ||
      firstChar === "C" ||
      firstChar === "s" ||
      firstChar === "S";
    context.commands.push({
      matched: firstChar,
      explanation: VISUAL_OPERATORS[firstChar] as string,
    });

    if (isChangeOp) {
      context.activeMode = "Insert";
      context.insertBuffer = "";
    } else {
      context.activeMode = "Normal";
    }
    context.remaining = context.remaining.slice(1);
    return;
  }

  // Not an operator - parse as a motion (extends the selection)
  // Fall through to handleNormalMode
  handleNormalMode(context);
}
