import { SPECIAL_KEYS } from "../vimsplain.types.js";

export const EXIT_KEYS = [SPECIAL_KEYS.ESCAPE, SPECIAL_KEYS.CTRL_C] as const;

export const ARROW_KEYS = [
  SPECIAL_KEYS.ARROW_UP,
  SPECIAL_KEYS.ARROW_DOWN,
  SPECIAL_KEYS.ARROW_LEFT,
  SPECIAL_KEYS.ARROW_RIGHT,
] as const;

export const hasOwnKey = <T extends Record<string, unknown>>(
  obj: T,
  key: string,
): key is Extract<keyof T, string> => Object.hasOwn(obj, key);
