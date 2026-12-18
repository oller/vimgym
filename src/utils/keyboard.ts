import { MODIFIER_KEY_MAP, SPECIAL_KEYS } from "vimsplain";

type SpecialKey = (typeof SPECIAL_KEYS)[keyof typeof SPECIAL_KEYS];

const hasOwnKey = <T extends Record<string, unknown>>(
  obj: T,
  key: string,
): key is Extract<keyof T, string> => Object.hasOwn(obj, key);

/** Display mapping for special key sequences */
const SPECIAL_KEY_DISPLAY_MAP = {
  " ": "␣",
  "[Up]": "↑",
  "[Down]": "↓",
  "[Left]": "←",
  "[Right]": "→",
  "[Enter]": "↵",
  "[Esc]": "Esc",
  "[Backspace]": "⌫",
  "[Delete]": "Del",
  "[C-r]": "Ctrl+R",
  "[C-d]": "Ctrl+D",
  "[C-u]": "Ctrl+U",
  "[C-f]": "Ctrl+F",
  "[C-b]": "Ctrl+B",
  "[C-v]": "Ctrl+V",
  "[C-w]": "Ctrl+W",
  "[C-o]": "Ctrl+O",
  "[C-i]": "Ctrl+I",
  "[C-c]": "Ctrl+C",
  "[C-e]": "Ctrl+E",
  "[C-y]": "Ctrl+Y",
} as const satisfies Record<SpecialKey | " ", string>;

const DISPLAY_PATTERN = new RegExp(
  Object.keys(SPECIAL_KEY_DISPLAY_MAP)
    .map((key) => key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|"),
  "g",
);

/** Format a key sequence for display - replace spaces and specials with visible symbols */
export const formatKeyForDisplay = (key: string): string => {
  return key.replace(DISPLAY_PATTERN, (match) =>
    hasOwnKey(SPECIAL_KEY_DISPLAY_MAP, match)
      ? SPECIAL_KEY_DISPLAY_MAP[match]
      : match,
  );
};

const IGNORED_KEYS = new Set([
  "Shift",
  "Control",
  "Alt",
  "Meta",
  "CapsLock",
  "Tab",
  "Home",
  "End",
  "PageUp",
  "PageDown",
  "Insert",
  "Dead",
  "Process",
  "F1",
  "F2",
  "F3",
  "F4",
  "F5",
  "F6",
  "F7",
  "F8",
  "F9",
  "F10",
  "F11",
  "F12",
]);

const STANDALONE_SPECIAL_KEY_MAP = {
  Escape: SPECIAL_KEYS.ESCAPE,
  Enter: SPECIAL_KEYS.ENTER,
  Backspace: SPECIAL_KEYS.BACKSPACE,
  Delete: SPECIAL_KEYS.DELETE,
  ArrowUp: SPECIAL_KEYS.ARROW_UP,
  ArrowDown: SPECIAL_KEYS.ARROW_DOWN,
  ArrowLeft: SPECIAL_KEYS.ARROW_LEFT,
  ArrowRight: SPECIAL_KEYS.ARROW_RIGHT,
} as const satisfies Record<string, SpecialKey>;

/**
 * Normalizes a KeyboardEvent key into VimGym's internal representation.
 * Returns null if the key should be ignored (like modifier or non-Vim keys).
 */
export const normalizeKeydownEvent = (event: KeyboardEvent): string | null => {
  // Ignore key combinations with Meta (Cmd on macOS) or Alt (e.g. Cmd+R, Cmd+C, Alt+Tab)
  if (event.metaKey || event.altKey) {
    return null;
  }

  // Skip modifier and non-Vim function/navigation keys
  if (IGNORED_KEYS.has(event.key)) {
    return null;
  }

  if (event.ctrlKey) {
    const modifierKey = `ctrl+${event.key.toLowerCase()}`;
    return hasOwnKey(MODIFIER_KEY_MAP, modifierKey)
      ? MODIFIER_KEY_MAP[modifierKey]
      : null;
  }

  if (hasOwnKey(STANDALONE_SPECIAL_KEY_MAP, event.key)) {
    return STANDALONE_SPECIAL_KEY_MAP[event.key];
  }

  return event.key;
};

/** Map from vim's special key format to VimGym's internal representation */
const VIM_KEY_MAP = {
  "<Esc>": SPECIAL_KEYS.ESCAPE,
  "<CR>": SPECIAL_KEYS.ENTER,
  "<BS>": SPECIAL_KEYS.BACKSPACE,
  "<Del>": SPECIAL_KEYS.DELETE,
  "<Up>": SPECIAL_KEYS.ARROW_UP,
  "<Down>": SPECIAL_KEYS.ARROW_DOWN,
  "<Left>": SPECIAL_KEYS.ARROW_LEFT,
  "<Right>": SPECIAL_KEYS.ARROW_RIGHT,
  "<C-r>": SPECIAL_KEYS.CTRL_R,
  "<C-d>": SPECIAL_KEYS.CTRL_D,
  "<C-u>": SPECIAL_KEYS.CTRL_U,
  "<C-f>": SPECIAL_KEYS.CTRL_F,
  "<C-b>": SPECIAL_KEYS.CTRL_B,
  "<C-v>": SPECIAL_KEYS.CTRL_V,
  "<C-w>": SPECIAL_KEYS.CTRL_W,
  "<C-o>": SPECIAL_KEYS.CTRL_O,
  "<C-i>": SPECIAL_KEYS.CTRL_I,
  "<C-c>": SPECIAL_KEYS.CTRL_C,
  "<C-e>": SPECIAL_KEYS.CTRL_E,
  "<C-y>": SPECIAL_KEYS.CTRL_Y,
} as const satisfies Record<string, SpecialKey>;

/**
 * Normalizes a vim key string (from Vim.handleKey) into VimGym's internal
 * representation. Vim uses angle-bracket notation for special keys
 * (e.g. `<Esc>`, `<CR>`, `<C-r>`), which this function maps to our
 * bracket format (`[Esc]`, `[Enter]`, `[C-r]`).
 *
 * Returns null if the key should be ignored.
 */
export const normalizeVimKey = (vimKey: string): string | null => {
  // Map known vim special keys
  if (hasOwnKey(VIM_KEY_MAP, vimKey)) {
    return VIM_KEY_MAP[vimKey];
  }

  // Single printable characters pass through unchanged
  if (vimKey.length === 1) {
    return vimKey;
  }

  // Unknown multi-char sequences - ignore (e.g. unmapped modifier combos)
  return null;
};
