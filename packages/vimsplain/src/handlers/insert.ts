import type { ParsingContext } from "../vimsplain.types.js";
import { SPECIAL_KEYS } from "../vimsplain.types.js";
import { ARROW_KEYS, EXIT_KEYS } from "./utils.js";

const INSERT_EDIT_KEYS = [
  [SPECIAL_KEYS.BACKSPACE, "delete character"],
  [SPECIAL_KEYS.DELETE, "delete char under cursor"],
  [SPECIAL_KEYS.ENTER, "new line"],
] as const;

function flushInsertBuffer(context: ParsingContext): void {
  if (context.insertBuffer.length > 0) {
    context.commands.push({
      matched: context.insertBuffer,
      explanation: `type "${context.insertBuffer}"`,
    });
    context.insertBuffer = "";
  }
}

export function handleInsertMode(context: ParsingContext): void {
  // Check for [Esc] or [C-c] to exit insert mode
  for (const exitKey of EXIT_KEYS) {
    if (context.remaining.startsWith(exitKey)) {
      flushInsertBuffer(context);
      context.commands.push({
        matched: exitKey,
        explanation: "exit insert mode",
      });
      context.activeMode = "Normal";
      context.remaining = context.remaining.slice(exitKey.length);
      return;
    }
  }

  // Check for [Backspace], [Delete], or [Enter] in insert mode
  for (const [key, explanation] of INSERT_EDIT_KEYS) {
    if (context.remaining.startsWith(key)) {
      flushInsertBuffer(context);
      context.commands.push({ matched: key, explanation });
      context.remaining = context.remaining.slice(key.length);
      return;
    }
  }

  // Check for arrow keys in insert mode (flush buffer and log motion)
  const arrowKey = ARROW_KEYS.find((key) => context.remaining.startsWith(key));

  if (arrowKey) {
    flushInsertBuffer(context);
    const direction = arrowKey.slice(1, -1).toLowerCase();
    context.commands.push({
      matched: arrowKey,
      explanation: `move ${direction}`,
    });
    context.remaining = context.remaining.slice(arrowKey.length);
    return;
  }

  // In insert mode, accumulate characters
  context.insertBuffer += context.remaining[0];
  context.remaining = context.remaining.slice(1);
}
