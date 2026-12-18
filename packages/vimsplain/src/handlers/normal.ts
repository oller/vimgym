import type {
  CommandDefinition,
  ExplainedCommand,
  ParsingContext,
} from "../vimsplain.types.js";

/** Commands that enter insert mode */
export const INSERT_MODE_TRIGGERS: ReadonlySet<string> = new Set([
  "i", // insert before cursor
  "I", // insert at beginning of line
  "a", // append after cursor
  "A", // append at end of line
  "o", // open new line below
  "O", // open new line above
  "R", // enter replace mode
]);

/**
 * Command definitions for normal mode.
 * Order matters - more specific patterns should come first.
 */
// Stryker disable BooleanLiteral, Regex, ObjectLiteral
export const NORMAL_COMMANDS: readonly CommandDefinition[] = [
  // --- Space motion (same as l - move char right) ---
  {
    pattern: /^([1-9]\d*) /,
    description: "move $1 chars right",
    isMotion: true,
  },
  { pattern: /^ /, description: "move char right", isMotion: true },

  // --- Registers ---
  { pattern: /^"_dd/, description: "delete line (discard)", isMotion: false },
  {
    pattern: /^"_d([1-9]\d*)?w/,
    description: "delete $1 word(s) (discard)",
    isMotion: false,
  },
  {
    pattern: /^"\+yy/,
    description: "yank line to system clipboard",
    isMotion: false,
  },
  {
    pattern: /^"\+p/,
    description: "paste from system clipboard after cursor",
    isMotion: false,
  },
  {
    pattern: /^"\+P/,
    description: "paste from system clipboard before cursor",
    isMotion: false,
  },
  {
    pattern: /^"([a-z])yy/,
    description: "yank line into register '$1'",
    isMotion: false,
  },
  {
    pattern: /^"([a-z])dd/,
    description: "delete line into register '$1'",
    isMotion: false,
  },
  {
    pattern: /^"([a-z])p/,
    description: "paste from register '$1' after cursor",
    isMotion: false,
  },
  {
    pattern: /^"([a-z])P/,
    description: "paste from register '$1' before cursor",
    isMotion: false,
  },

  // --- Operators with motions (must come before simple motions) ---
  // Delete operators
  { pattern: /^d\$/, description: "delete to end of line", isMotion: false },
  { pattern: /^d0/, description: "delete to start of line", isMotion: false },
  {
    pattern: /^d\^/,
    description: "delete to first non-blank",
    isMotion: false,
  },
  { pattern: /^dgg/, description: "delete to start of file", isMotion: false },
  { pattern: /^dG/, description: "delete to end of file", isMotion: false },
  {
    pattern: /^([1-9]\d*)dw/,
    description: "delete $1 words forward",
    isMotion: false,
  },
  {
    pattern: /^d([1-9]\d*)?w/,
    description: "delete $1 word(s) forward",
    isMotion: false,
  },
  {
    pattern: /^([1-9]\d*)db/,
    description: "delete $1 words backward",
    isMotion: false,
  },
  {
    pattern: /^d([1-9]\d*)?b/,
    description: "delete $1 word(s) backward",
    isMotion: false,
  },
  {
    pattern: /^([1-9]\d*)de/,
    description: "delete to end of $1 words",
    isMotion: false,
  },
  {
    pattern: /^d([1-9]\d*)?e/,
    description: "delete to end of $1 word(s)",
    isMotion: false,
  },
  {
    pattern: /^([1-9]\d*)dj/,
    description: "delete $1 lines down",
    isMotion: false,
  },
  {
    pattern: /^d([1-9]\d*)?j/,
    description: "delete $1 line(s) down",
    isMotion: false,
  },
  {
    pattern: /^([1-9]\d*)dk/,
    description: "delete $1 lines up",
    isMotion: false,
  },
  {
    pattern: /^d([1-9]\d*)?k/,
    description: "delete $1 line(s) up",
    isMotion: false,
  },
  // Delete with find/till
  { pattern: /^df(.)/, description: "delete through '$1'", isMotion: false },
  {
    pattern: /^dF(.)/,
    description: "delete back through '$1'",
    isMotion: false,
  },
  { pattern: /^dt(.)/, description: "delete till '$1'", isMotion: false },
  { pattern: /^dT(.)/, description: "delete back till '$1'", isMotion: false },
  { pattern: /^dd/, description: "delete line", isMotion: false },
  {
    pattern: /^([1-9]\d*)dd/,
    description: "delete $1 lines",
    isMotion: false,
  },
  { pattern: /^D/, description: "delete to end of line", isMotion: false },

  // Change operators
  { pattern: /^c\$/, description: "change to end of line", isMotion: false },
  { pattern: /^c0/, description: "change to start of line", isMotion: false },
  {
    pattern: /^c\^/,
    description: "change to first non-blank",
    isMotion: false,
  },
  {
    pattern: /^([1-9]\d*)cw/,
    description: "change $1 words forward",
    isMotion: false,
  },
  {
    pattern: /^c([1-9]\d*)?w/,
    description: "change $1 word(s) forward",
    isMotion: false,
  },
  {
    pattern: /^([1-9]\d*)cb/,
    description: "change $1 words backward",
    isMotion: false,
  },
  {
    pattern: /^c([1-9]\d*)?b/,
    description: "change $1 word(s) backward",
    isMotion: false,
  },
  {
    pattern: /^([1-9]\d*)ce/,
    description: "change to end of $1 words",
    isMotion: false,
  },
  {
    pattern: /^c([1-9]\d*)?e/,
    description: "change to end of $1 word(s)",
    isMotion: false,
  },
  // Change with find/till
  { pattern: /^cf(.)/, description: "change through '$1'", isMotion: false },
  {
    pattern: /^cF(.)/,
    description: "change back through '$1'",
    isMotion: false,
  },
  { pattern: /^ct(.)/, description: "change till '$1'", isMotion: false },
  { pattern: /^cT(.)/, description: "change back till '$1'", isMotion: false },
  {
    pattern: /^([1-9]\d*)cc/,
    description: "change $1 lines",
    isMotion: false,
  },
  { pattern: /^cc/, description: "change entire line", isMotion: false },
  {
    pattern: /^([1-9]\d*)C/,
    description: "change $1 lines to end of line",
    isMotion: false,
  },
  { pattern: /^C/, description: "change to end of line", isMotion: false },
  {
    pattern: /^([1-9]\d*)S/,
    description: "substitute $1 lines",
    isMotion: false,
  },
  { pattern: /^S/, description: "substitute entire line", isMotion: false },
  {
    pattern: /^([1-9]\d*)s/,
    description: "substitute $1 characters and enter insert mode",
    isMotion: false,
  },
  {
    pattern: /^s/,
    description: "substitute character and enter insert mode",
    isMotion: false,
  },

  // Yank operators
  { pattern: /^y\$/, description: "yank to end of line", isMotion: false },
  { pattern: /^y0/, description: "yank to start of line", isMotion: false },
  { pattern: /^y\^/, description: "yank to first non-blank", isMotion: false },
  {
    pattern: /^([1-9]\d*)yw/,
    description: "yank $1 words forward",
    isMotion: false,
  },
  {
    pattern: /^y([1-9]\d*)?w/,
    description: "yank $1 word(s) forward",
    isMotion: false,
  },
  // Yank with find/till
  { pattern: /^yf(.)/, description: "yank through '$1'", isMotion: false },
  { pattern: /^yF(.)/, description: "yank back through '$1'", isMotion: false },
  { pattern: /^yt(.)/, description: "yank till '$1'", isMotion: false },
  { pattern: /^yT(.)/, description: "yank back till '$1'", isMotion: false },
  { pattern: /^yy/, description: "yank line", isMotion: false },
  { pattern: /^Y/, description: "yank line", isMotion: false },
  {
    pattern: /^([1-9]\d*)yy/,
    description: "yank $1 lines",
    isMotion: false,
  },

  // --- Text objects (inner and around) ---
  {
    pattern: /^([1-9]\d*)ciw/,
    description: "change $1 inner words",
    isMotion: false,
  },
  { pattern: /^ciw/, description: "change inner word", isMotion: false },
  {
    pattern: /^([1-9]\d*)caw/,
    description: "change $1 words (with space)",
    isMotion: false,
  },
  {
    pattern: /^caw/,
    description: "change a word (with space)",
    isMotion: false,
  },
  { pattern: /^ci"/, description: 'change inside ""', isMotion: false },
  { pattern: /^ca"/, description: 'change around ""', isMotion: false },
  { pattern: /^ci'/, description: "change inside ''", isMotion: false },
  { pattern: /^ca'/, description: "change around ''", isMotion: false },
  { pattern: /^ci\(/, description: "change inside ()", isMotion: false },
  { pattern: /^ci\)/, description: "change inside ()", isMotion: false },
  { pattern: /^ca\(/, description: "change around ()", isMotion: false },
  { pattern: /^ca\)/, description: "change around ()", isMotion: false },
  { pattern: /^ci\[/, description: "change inside []", isMotion: false },
  { pattern: /^ci\]/, description: "change inside []", isMotion: false },
  { pattern: /^ca\[/, description: "change around []", isMotion: false },
  { pattern: /^ca\]/, description: "change around []", isMotion: false },
  { pattern: /^ci\{/, description: "change inside {}", isMotion: false },
  { pattern: /^ci\}/, description: "change inside {}", isMotion: false },
  { pattern: /^ca\{/, description: "change around {}", isMotion: false },
  { pattern: /^ca\}/, description: "change around {}", isMotion: false },
  { pattern: /^cit/, description: "change inside tag", isMotion: false },
  { pattern: /^cat/, description: "change around tag", isMotion: false },
  { pattern: /^cis/, description: "change inside sentence", isMotion: false },
  { pattern: /^cas/, description: "change around sentence", isMotion: false },
  { pattern: /^cip/, description: "change inside paragraph", isMotion: false },
  { pattern: /^cap/, description: "change around paragraph", isMotion: false },

  {
    pattern: /^([1-9]\d*)diw/,
    description: "delete $1 inner words",
    isMotion: false,
  },
  { pattern: /^diw/, description: "delete inner word", isMotion: false },
  {
    pattern: /^([1-9]\d*)daw/,
    description: "delete $1 words (with space)",
    isMotion: false,
  },
  {
    pattern: /^daw/,
    description: "delete a word (with space)",
    isMotion: false,
  },
  { pattern: /^di"/, description: 'delete inside ""', isMotion: false },
  { pattern: /^da"/, description: 'delete around ""', isMotion: false },
  { pattern: /^di'/, description: "delete inside ''", isMotion: false },
  { pattern: /^da'/, description: "delete around ''", isMotion: false },
  { pattern: /^di\(/, description: "delete inside ()", isMotion: false },
  { pattern: /^di\)/, description: "delete inside ()", isMotion: false },
  { pattern: /^da\(/, description: "delete around ()", isMotion: false },
  { pattern: /^da\)/, description: "delete around ()", isMotion: false },
  { pattern: /^di\[/, description: "delete inside []", isMotion: false },
  { pattern: /^di\]/, description: "delete inside []", isMotion: false },
  { pattern: /^da\[/, description: "delete around []", isMotion: false },
  { pattern: /^da\]/, description: "delete around []", isMotion: false },
  { pattern: /^di\{/, description: "delete inside {}", isMotion: false },
  { pattern: /^di\}/, description: "delete inside {}", isMotion: false },
  { pattern: /^da\{/, description: "delete around {}", isMotion: false },
  { pattern: /^da\}/, description: "delete around {}", isMotion: false },
  { pattern: /^dit/, description: "delete inside tag", isMotion: false },
  { pattern: /^dat/, description: "delete around tag", isMotion: false },
  { pattern: /^dis/, description: "delete inside sentence", isMotion: false },
  { pattern: /^das/, description: "delete around sentence", isMotion: false },
  { pattern: /^dip/, description: "delete inside paragraph", isMotion: false },
  { pattern: /^dap/, description: "delete around paragraph", isMotion: false },

  {
    pattern: /^([1-9]\d*)yiw/,
    description: "yank $1 inner words",
    isMotion: false,
  },
  { pattern: /^yiw/, description: "yank inner word", isMotion: false },
  {
    pattern: /^([1-9]\d*)yaw/,
    description: "yank $1 words (with space)",
    isMotion: false,
  },
  { pattern: /^yaw/, description: "yank a word (with space)", isMotion: false },
  { pattern: /^yi"/, description: 'yank inside ""', isMotion: false },
  { pattern: /^ya"/, description: 'yank around ""', isMotion: false },
  { pattern: /^yi'/, description: "yank inside ''", isMotion: false },
  { pattern: /^ya'/, description: "yank around ''", isMotion: false },
  { pattern: /^yi\(/, description: "yank inside ()", isMotion: false },
  { pattern: /^yi\)/, description: "yank inside ()", isMotion: false },
  { pattern: /^ya\(/, description: "yank around ()", isMotion: false },
  { pattern: /^ya\)/, description: "yank around ()", isMotion: false },
  { pattern: /^yi\[/, description: "yank inside []", isMotion: false },
  { pattern: /^yi\]/, description: "yank inside []", isMotion: false },
  { pattern: /^ya\[/, description: "yank around []", isMotion: false },
  { pattern: /^ya\]/, description: "yank around []", isMotion: false },
  { pattern: /^yi\{/, description: "yank inside {}", isMotion: false },
  { pattern: /^yi\}/, description: "yank inside {}", isMotion: false },
  { pattern: /^ya\{/, description: "yank around {}", isMotion: false },
  { pattern: /^ya\}/, description: "yank around {}", isMotion: false },
  { pattern: /^yit/, description: "yank inside tag", isMotion: false },
  { pattern: /^yat/, description: "yank around tag", isMotion: false },
  { pattern: /^yis/, description: "yank inside sentence", isMotion: false },
  { pattern: /^yas/, description: "yank around sentence", isMotion: false },
  { pattern: /^yip/, description: "yank inside paragraph", isMotion: false },
  { pattern: /^yap/, description: "yank around paragraph", isMotion: false },

  // Visual mode text objects
  {
    pattern: /^([1-9]\d*)viw/,
    description: "select $1 inner words",
    isMotion: false,
  },
  { pattern: /^viw/, description: "select inner word", isMotion: false },
  {
    pattern: /^([1-9]\d*)vaw/,
    description: "select $1 words (with space)",
    isMotion: false,
  },
  {
    pattern: /^vaw/,
    description: "select a word (with space)",
    isMotion: false,
  },
  { pattern: /^vi"/, description: 'select inside ""', isMotion: false },
  { pattern: /^va"/, description: 'select around ""', isMotion: false },
  { pattern: /^vi'/, description: "select inside ''", isMotion: false },
  { pattern: /^va'/, description: "select around ''", isMotion: false },
  { pattern: /^vi\(/, description: "select inside ()", isMotion: false },
  { pattern: /^va\(/, description: "select around ()", isMotion: false },
  { pattern: /^vi\)/, description: "select inside ()", isMotion: false },
  { pattern: /^va\)/, description: "select around ()", isMotion: false },
  { pattern: /^vi\[/, description: "select inside []", isMotion: false },
  { pattern: /^va\[/, description: "select around []", isMotion: false },
  { pattern: /^vi\]/, description: "select inside []", isMotion: false },
  { pattern: /^va\]/, description: "select around []", isMotion: false },
  { pattern: /^vi\{/, description: "select inside {}", isMotion: false },
  { pattern: /^va\{/, description: "select around {}", isMotion: false },
  { pattern: /^vi\}/, description: "select inside {}", isMotion: false },
  { pattern: /^va\}/, description: "select around {}", isMotion: false },
  { pattern: /^vit/, description: "select inside tag", isMotion: false },
  { pattern: /^vat/, description: "select around tag", isMotion: false },
  { pattern: /^vis/, description: "select inside sentence", isMotion: false },
  { pattern: /^vas/, description: "select around sentence", isMotion: false },
  { pattern: /^vip/, description: "select inside paragraph", isMotion: false },
  { pattern: /^vap/, description: "select around paragraph", isMotion: false },

  // Angle bracket text objects
  { pattern: /^ci</, description: "change inside <>", isMotion: false },
  { pattern: /^ci>/, description: "change inside <>", isMotion: false },
  { pattern: /^ca</, description: "change around <>", isMotion: false },
  { pattern: /^ca>/, description: "change around <>", isMotion: false },
  { pattern: /^di</, description: "delete inside <>", isMotion: false },
  { pattern: /^di>/, description: "delete inside <>", isMotion: false },
  { pattern: /^da</, description: "delete around <>", isMotion: false },
  { pattern: /^da>/, description: "delete around <>", isMotion: false },
  { pattern: /^yi</, description: "yank inside <>", isMotion: false },
  { pattern: /^yi>/, description: "yank inside <>", isMotion: false },
  { pattern: /^ya</, description: "yank around <>", isMotion: false },
  { pattern: /^ya>/, description: "yank around <>", isMotion: false },
  { pattern: /^vi</, description: "select inside <>", isMotion: false },
  { pattern: /^vi>/, description: "select inside <>", isMotion: false },
  { pattern: /^va</, description: "select around <>", isMotion: false },
  { pattern: /^va>/, description: "select around <>", isMotion: false },
  // Backtick text objects
  { pattern: /^ci`/, description: "change inside ``", isMotion: false },
  { pattern: /^ca`/, description: "change around ``", isMotion: false },
  { pattern: /^di`/, description: "delete inside ``", isMotion: false },
  { pattern: /^da`/, description: "delete around ``", isMotion: false },
  { pattern: /^yi`/, description: "yank inside ``", isMotion: false },
  { pattern: /^ya`/, description: "yank around ``", isMotion: false },
  { pattern: /^vi`/, description: "select inside ``", isMotion: false },
  { pattern: /^va`/, description: "select around ``", isMotion: false },

  // --- Find and till ---
  { pattern: /^f(.)/, description: "find '$1' forward", isMotion: true },
  { pattern: /^F(.)/, description: "find '$1' backward", isMotion: true },
  { pattern: /^t(.)/, description: "till '$1' forward", isMotion: true },
  { pattern: /^T(.)/, description: "till '$1' backward", isMotion: true },
  { pattern: /^;/, description: "repeat last f/t/F/T", isMotion: true },
  { pattern: /^,/, description: "repeat last f/t/F/T reverse", isMotion: true },

  // --- Simple motions ---
  {
    pattern: /^([1-9]\d*)w/,
    description: "move $1 words forward",
    isMotion: true,
  },
  { pattern: /^w/, description: "move word forward", isMotion: true },
  {
    pattern: /^([1-9]\d*)W/,
    description: "move $1 WORDS forward",
    isMotion: true,
  },
  { pattern: /^W/, description: "move WORD forward", isMotion: true },
  {
    pattern: /^([1-9]\d*)b/,
    description: "move $1 words backward",
    isMotion: true,
  },
  { pattern: /^b/, description: "move word backward", isMotion: true },
  {
    pattern: /^([1-9]\d*)B/,
    description: "move $1 WORDS backward",
    isMotion: true,
  },
  { pattern: /^B/, description: "move WORD backward", isMotion: true },
  {
    pattern: /^([1-9]\d*)e/,
    description: "move to end of $1 words",
    isMotion: true,
  },
  { pattern: /^e/, description: "move to end of word", isMotion: true },
  {
    pattern: /^([1-9]\d*)E/,
    description: "move to end of $1 WORDS",
    isMotion: true,
  },
  { pattern: /^E/, description: "move to end of WORD", isMotion: true },
  {
    pattern: /^ge/,
    description: "move to end of previous word",
    isMotion: true,
  },
  {
    pattern: /^gE/,
    description: "move to end of previous WORD",
    isMotion: true,
  },

  // Line motions
  { pattern: /^0/, description: "move to start of line", isMotion: true },
  { pattern: /^\$/, description: "move to end of line", isMotion: true },
  { pattern: /^\^/, description: "move to first non-blank", isMotion: true },
  { pattern: /^_/, description: "move to first non-blank", isMotion: true },

  // Vertical motions
  {
    pattern: /^([1-9]\d*)j/,
    description: "move $1 lines down",
    isMotion: true,
  },
  { pattern: /^j/, description: "move line down", isMotion: true },
  { pattern: /^([1-9]\d*)k/, description: "move $1 lines up", isMotion: true },
  { pattern: /^k/, description: "move line up", isMotion: true },
  {
    pattern: /^([1-9]\d*)h/,
    description: "move $1 chars left",
    isMotion: true,
  },
  { pattern: /^h/, description: "move char left", isMotion: true },
  {
    pattern: /^([1-9]\d*)l/,
    description: "move $1 chars right",
    isMotion: true,
  },
  { pattern: /^l/, description: "move char right", isMotion: true },

  // File motions
  { pattern: /^gg/, description: "go to start of file", isMotion: true },
  { pattern: /^([1-9]\d*)gg/, description: "go to line $1", isMotion: true },
  { pattern: /^G/, description: "go to end of file", isMotion: true },
  { pattern: /^([1-9]\d*)G/, description: "go to line $1", isMotion: true },

  // Paragraph/sentence motions
  { pattern: /^\{/, description: "move paragraph backward", isMotion: true },
  { pattern: /^\}/, description: "move paragraph forward", isMotion: true },
  { pattern: /^\(/, description: "move sentence backward", isMotion: true },
  { pattern: /^\)/, description: "move sentence forward", isMotion: true },

  // Scrolling / paging motions
  {
    pattern: /^([1-9]\d*)\[C-d\]/,
    description: "scroll down $1 lines",
    isMotion: true,
  },
  {
    pattern: /^\[C-d\]/,
    description: "scroll down (half page)",
    isMotion: true,
  },
  {
    pattern: /^([1-9]\d*)\[C-u\]/,
    description: "scroll up $1 lines",
    isMotion: true,
  },
  {
    pattern: /^\[C-u\]/,
    description: "scroll up (half page)",
    isMotion: true,
  },
  {
    pattern: /^([1-9]\d*)\[C-f\]/,
    description: "scroll forward $1 pages",
    isMotion: true,
  },
  {
    pattern: /^\[C-f\]/,
    description: "scroll forward (full page)",
    isMotion: true,
  },
  {
    pattern: /^([1-9]\d*)\[C-b\]/,
    description: "scroll backward $1 pages",
    isMotion: true,
  },
  {
    pattern: /^\[C-b\]/,
    description: "scroll backward (full page)",
    isMotion: true,
  },
  {
    pattern: /^\[C-e\]/,
    description: "scroll window down one line",
    isMotion: true,
  },
  {
    pattern: /^\[C-y\]/,
    description: "scroll window up one line",
    isMotion: true,
  },
  {
    pattern: /^\[C-c\]/,
    description: "cancel / return to normal mode",
    isMotion: false,
  },

  // --- Insert mode triggers ---
  { pattern: /^i/, description: "insert before cursor", isMotion: false },
  { pattern: /^I/, description: "insert at start of line", isMotion: false },
  { pattern: /^a/, description: "append after cursor", isMotion: false },
  { pattern: /^A/, description: "append at end of line", isMotion: false },
  { pattern: /^o/, description: "open line below", isMotion: false },
  { pattern: /^O/, description: "open line above", isMotion: false },

  // --- Simple edits ---
  { pattern: /^([1-9]\d*)x/, description: "delete $1 chars", isMotion: false },
  { pattern: /^x/, description: "delete char under cursor", isMotion: false },
  { pattern: /^X/, description: "delete char before cursor", isMotion: false },
  { pattern: /^r(.)/, description: "replace with '$1'", isMotion: false },
  { pattern: /^R/, description: "enter replace mode", isMotion: false },
  { pattern: /^~/, description: "toggle case", isMotion: false },
  { pattern: /^J/, description: "join lines", isMotion: false },
  { pattern: /^gJ/, description: "join lines (no space)", isMotion: false },

  // --- Undo/redo ---
  { pattern: /^u/, description: "undo", isMotion: false },
  { pattern: /^U/, description: "undo line", isMotion: false },
  { pattern: /^\[C-r\]/, description: "redo", isMotion: false },

  // --- Put/paste ---
  { pattern: /^p/, description: "paste after cursor", isMotion: false },
  { pattern: /^P/, description: "paste before cursor", isMotion: false },

  // --- Repeat ---
  { pattern: /^\./, description: "repeat last change", isMotion: false },

  // --- Visual mode ---
  { pattern: /^v/, description: "enter visual mode", isMotion: false },
  { pattern: /^V/, description: "enter visual line mode", isMotion: false },
  {
    pattern: /^\[C-v\]/,
    description: "enter visual block mode",
    isMotion: false,
  },

  // --- Marks ---
  { pattern: /^m(.)/, description: "set mark '$1'", isMotion: false },
  { pattern: /^'(.)/, description: "go to mark '$1' (line)", isMotion: true },
  { pattern: /^`(.)/, description: "go to mark '$1' (exact)", isMotion: true },

  // --- Macros ---
  {
    pattern: /^q([a-z])/,
    description: "start recording macro '$1'",
    isMotion: false,
  },
  { pattern: /^q/, description: "stop recording macro", isMotion: false },
  { pattern: /^@@/, description: "replay last macro", isMotion: false },
  { pattern: /^@([a-z])/, description: "play macro '$1'", isMotion: false },

  // --- Search ---
  { pattern: /^n/, description: "next search match", isMotion: true },
  { pattern: /^N/, description: "previous search match", isMotion: true },
  {
    pattern: /^\*/,
    description: "search word under cursor forward",
    isMotion: true,
  },
  {
    pattern: /^#/,
    description: "search word under cursor backward",
    isMotion: true,
  },
  { pattern: /^%/, description: "go to matching bracket", isMotion: true },

  // --- Folding ---
  {
    pattern: /^zO/,
    description: "open all folds recursively",
    isMotion: false,
  },
  { pattern: /^zR/, description: "open all folds", isMotion: false },
  { pattern: /^zM/, description: "close all folds", isMotion: false },
  { pattern: /^zo/, description: "open fold", isMotion: false },
  { pattern: /^zc/, description: "close fold", isMotion: false },
  { pattern: /^za/, description: "toggle fold", isMotion: false },
  // --- Spell ---
  {
    pattern: /^z=/,
    description: "suggest spelling corrections",
    isMotion: false,
  },
  { pattern: /^zg/, description: "add word to dictionary", isMotion: false },
  { pattern: /^zw/, description: "mark word as incorrect", isMotion: false },
  { pattern: /^\]s/, description: "next misspelling", isMotion: true },
  { pattern: /^\[s/, description: "previous misspelling", isMotion: true },

  // --- Scroll ---
  { pattern: /^zz/, description: "center cursor line", isMotion: false },
  { pattern: /^zt/, description: "scroll cursor to top", isMotion: false },
  { pattern: /^zb/, description: "scroll cursor to bottom", isMotion: false },

  // --- Case change ---
  {
    pattern: /^gu([1-9]\d*)?w/,
    description: "lowercase $1 word(s)",
    isMotion: false,
  },
  {
    pattern: /^gU([1-9]\d*)?w/,
    description: "uppercase $1 word(s)",
    isMotion: false,
  },
  { pattern: /^guu/, description: "lowercase line", isMotion: false },
  { pattern: /^gUU/, description: "uppercase line", isMotion: false },
  { pattern: /^g~~/, description: "toggle case line", isMotion: false },

  // --- Comment ---
  { pattern: /^gcc/, description: "toggle comment line", isMotion: false },
  {
    pattern: /^gc([1-9]\d*)?w/,
    description: "toggle comment $1 word(s) forward",
    isMotion: false,
  },
  {
    pattern: /^gc([1-9]\d*)?j/,
    description: "toggle comment $1 line(s) down",
    isMotion: false,
  },
  {
    pattern: /^gc([1-9]\d*)?k/,
    description: "toggle comment $1 line(s) up",
    isMotion: false,
  },
  {
    pattern: /^gciw/,
    description: "toggle comment inner word",
    isMotion: false,
  },
  { pattern: /^gcaw/, description: "toggle comment a word", isMotion: false },
  {
    pattern: /^gci\(/,
    description: "toggle comment inside ()",
    isMotion: false,
  },
  {
    pattern: /^gca\(/,
    description: "toggle comment around ()",
    isMotion: false,
  },
  { pattern: /^gc/, description: "toggle comment selection", isMotion: false },

  // Extended indentation
  { pattern: /^=ap/, description: "auto-indent paragraph", isMotion: false },
  {
    pattern: /^=G/,
    description: "auto-indent to end of file",
    isMotion: false,
  },
  {
    pattern: /^=%/,
    description: "auto-indent to matching bracket",
    isMotion: false,
  },
  {
    pattern: /^=([1-9]\d*)?j/,
    description: "auto-indent $1 line(s) down",
    isMotion: false,
  },

  // --- Indent ---
  { pattern: /^>>/, description: "indent line", isMotion: false },
  { pattern: /^<</, description: "dedent line", isMotion: false },
  {
    pattern: /^>([1-9]\d*)?j/,
    description: "indent $1 line(s) down",
    isMotion: false,
  },
  {
    pattern: /^<([1-9]\d*)?j/,
    description: "dedent $1 line(s) down",
    isMotion: false,
  },

  // --- Window commands ---
  {
    pattern: /^\[C-w\]s/,
    description: "split window horizontally",
    isMotion: false,
  },
  {
    pattern: /^\[C-w\]v/,
    description: "split window vertically",
    isMotion: false,
  },
  { pattern: /^\[C-w\]h/, description: "move to window left", isMotion: false },
  {
    pattern: /^\[C-w\]j/,
    description: "move to window below",
    isMotion: false,
  },
  {
    pattern: /^\[C-w\]k/,
    description: "move to window above",
    isMotion: false,
  },
  {
    pattern: /^\[C-w\]l/,
    description: "move to window right",
    isMotion: false,
  },
  { pattern: /^\[C-w\]q/, description: "close window", isMotion: false },
  // --- Jump list ---
  { pattern: /^\[C-o\]/, description: "jump back", isMotion: true },
  { pattern: /^\[C-i\]/, description: "jump forward", isMotion: true },

  // --- Special keys (in normal mode) ---
  {
    pattern: /^\[Esc\]/,
    description: "return to normal mode",
    isMotion: false,
  },
  { pattern: /^\[Enter\]/, description: "execute/confirm", isMotion: false },
  {
    pattern: /^\[Backspace\]/,
    description: "delete char left",
    isMotion: false,
  },
  {
    pattern: /^\[Delete\]/,
    description: "delete char under cursor",
    isMotion: false,
  },
  { pattern: /^\[Up\]/, description: "move up", isMotion: true },
  { pattern: /^\[Down\]/, description: "move down", isMotion: true },
  { pattern: /^\[Left\]/, description: "move left", isMotion: true },
  { pattern: /^\[Right\]/, description: "move right", isMotion: true },

  // Fallback: bare operator keys (when no motion follows)
  { pattern: /^d/, description: "delete char under cursor", isMotion: false },
];
// Stryker restore BooleanLiteral, Regex, ObjectLiteral

/**
 * Parse a single command from the input string.
 * Returns the matched command and remaining input.
 */
function parseCommand(input: string): {
  command: ExplainedCommand;
  remaining: string;
  isKnown: boolean;
} {
  for (const cmd of NORMAL_COMMANDS) {
    const match = input.match(cmd.pattern);
    if (match) {
      let description = cmd.description;

      // Replace $1, $2, etc. with captured groups
      for (const [index, group] of match.slice(1).entries()) {
        const value = group || "1"; // Default to "1" for optional counts
        description = description.replace(`$${index + 1}`, value);
      }

      // Clean up "1 word(s)" -> "word" and pluralize ">1 word(s)" -> "words"
      description = description
        .replace(/\b1 (word|line|char|WORD)s?\(s\)/g, "$1")
        .replace(/\(s\)/g, "s");

      return {
        command: {
          matched: match[0],
          explanation: description,
        },
        remaining: input.slice(match[0].length),
        isKnown: true,
      };
    }
  }

  // Unknown command - return single character
  return {
    command: {
      matched: input[0],
      explanation: `unknown command '${input[0]}'`,
    },
    remaining: input.slice(1),
    isKnown: false,
  };
}

export function handleNormalMode(context: ParsingContext): void {
  // Check for ex command start
  if (context.activeMode === "Normal" && context.remaining[0] === ":") {
    context.activeMode = "Command";
    context.remaining = context.remaining.slice(1);
    context.exBuffer = "";
    return;
  }

  // Check for search start
  if (
    context.activeMode === "Normal" &&
    (context.remaining[0] === "/" || context.remaining[0] === "?")
  ) {
    context.activeMode = "Search";
    context.searchDirection = context.remaining[0] as "/" | "?";
    context.searchBuffer = "";
    context.remaining = context.remaining.slice(1);
    return;
  }

  const result = parseCommand(context.remaining);

  context.commands.push(result.command);
  const matched = result.command.matched;

  // Check if this known command enters insert mode
  if (
    result.isKnown &&
    (INSERT_MODE_TRIGGERS.has(matched) || /^(?:[1-9]\d*)?[cs]/i.test(matched))
  ) {
    context.activeMode = "Insert";
    context.remaining = result.remaining;
    context.insertBuffer = "";
    return;
  }

  // Check if this command enters visual mode
  if (
    matched === "v" ||
    matched === "V" ||
    matched === "[C-v]" ||
    (result.isKnown && /^(?:[1-9]\d*)?v[ia]/.test(matched))
  ) {
    let mode: "Visual" | "VisualLine" | "VisualBlock" = "Visual";
    if (matched === "V") mode = "VisualLine";
    if (matched === "[C-v]") mode = "VisualBlock";

    context.activeMode = mode;
    context.remaining = result.remaining;
    return;
  }

  context.remaining = result.remaining;
}
