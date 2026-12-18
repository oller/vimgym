import type { ParsingContext } from "../vimsplain.types.js";
import { SPECIAL_KEYS } from "../vimsplain.types.js";
import { EXIT_KEYS, hasOwnKey } from "./utils.js";

/** Known ex commands and their explanations */
const EX_COMMANDS = {
  w: "write file",
  q: "quit",
  wq: "write and quit",
  "q!": "force quit (discard changes)",
  "wq!": "force write and quit",
  x: "write and quit",
  e: "edit file",
  noh: "clear search highlights",
  nohl: "clear search highlights",
  "set nu": "show line numbers",
  "set nonu": "hide line numbers",
  "set rnu": "show relative line numbers",
  "set nornu": "hide relative line numbers",
} as const satisfies Record<string, string>;

export function explainExCommand(cmd: string): string {
  const trimmed = cmd.trim();
  if (hasOwnKey(EX_COMMANDS, trimmed)) {
    return EX_COMMANDS[trimmed];
  }
  if (/^s\//.test(trimmed)) {
    return "substitute";
  }
  return `run ex command '${trimmed}'`;
}

export function handleCommandMode(context: ParsingContext): void {
  // Check for [Esc] or [C-c] to cancel ex command
  for (const exitKey of EXIT_KEYS) {
    if (context.remaining.startsWith(exitKey)) {
      context.commands.push({
        matched: exitKey,
        explanation: "cancel command",
      });
      context.activeMode = "Normal";
      context.exBuffer = "";
      context.remaining = context.remaining.slice(exitKey.length);
      return;
    }
  }

  // Check for [Enter] to complete ex command
  if (context.remaining.startsWith(SPECIAL_KEYS.ENTER)) {
    const explanation = explainExCommand(context.exBuffer);
    context.commands.push({
      matched: `:${context.exBuffer}`,
      explanation,
    });
    context.exBuffer = "";
    context.activeMode = "Normal";
    context.remaining = context.remaining.slice(SPECIAL_KEYS.ENTER.length);
    return;
  }

  // Check for [Backspace] in ex command mode
  if (context.remaining.startsWith(SPECIAL_KEYS.BACKSPACE)) {
    context.exBuffer = context.exBuffer.slice(0, -1);
    context.remaining = context.remaining.slice(SPECIAL_KEYS.BACKSPACE.length);
    return;
  }

  // In ex mode, accumulate command characters
  context.exBuffer += context.remaining[0];
  context.remaining = context.remaining.slice(1);
}
