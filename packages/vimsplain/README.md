# vimsplain

[![npm version](https://img.shields.io/npm/v/vimsplain)](https://www.npmjs.com/package/vimsplain)
[![npm downloads](https://img.shields.io/npm/dm/vimsplain)](https://www.npmjs.com/package/vimsplain)
[![CI](https://github.com/oller/vimgym/actions/workflows/ci.yml/badge.svg)](https://github.com/oller/vimgym/actions/workflows/ci.yml)
[![Mutation Testing](https://github.com/oller/vimgym/actions/workflows/mutation-testing.yml/badge.svg)](https://github.com/oller/vimgym/actions/workflows/mutation-testing.yml)
[![license](https://img.shields.io/npm/l/vimsplain)](https://github.com/oller/vimgym/blob/main/packages/vimsplain/README.md#license)

A TypeScript parser and interpreter for Vim keystroke sequences. Translates raw Vim commands including basic motions, text objects, visual mode, search, and insert modes into structured explanations or human-readable summaries. Perfect for building interactive learning tools, editor plugins, or keyboard shortcut analyzers.

Used to power the "Motion Log" feature of [VimGym](https://vim-gym.netlify.app/) - an interactive Vim training game.

```ts
import { explainSequence, summarizeSequence } from "vimsplain";

// 1. Basic Motions & Operators
summarizeSequence("ddp");
// "delete line, then paste after cursor"

// 2. Text Objects & Visual Mode
explainSequence('da"');
// {
//   commands: [
//     { matched: 'da"', explanation: 'delete around ""' }
//   ],
//   remaining: ""
// }

explainSequence('vjd');
// {
//   commands: [
//     { matched: "v", explanation: "enter visual mode" },
//     { matched: "j", explanation: "move line down" },
//     { matched: "d", explanation: "delete selection" }
//   ],
//   remaining: ""
// }

// 3. Multi-Mode Sequences (Search, Operators, Insert Mode)
explainSequence('/target[Enter]cwnew[Esc]');
// {
//   commands: [
//     { matched: "/target", explanation: 'search forward for "target"' },
//     { matched: "cw",      explanation: 'change word forward' },
//     { matched: "new",     explanation: 'type "new"' },
//     { matched: "[Esc]",   explanation: 'exit insert mode' }
//   ],
//   remaining: ""
// }
```

## Install

```bash
npm install vimsplain
# or
pnpm add vimsplain
```

## API

### `explainSequence(input: string): ExplainResult`

Parses a Vim keystroke sequence and returns structured explanations for each command.

Handles five parsing modes:

- **Normal mode** - motions, operators, text objects
- **Insert mode** - after `i`, `a`, `cw`, etc., accumulates typed text until `[Esc]`
- **Visual mode** - after `v`, `V`, or `[C-v]`, supports visual selection operators
- **Search mode** - after `/` or `?`, accumulates pattern until `[Enter]`
- **Ex mode** - after `:`, accumulates command until `[Enter]`

**Special key notation:** Encode special keys as bracketed strings: `[Esc]`, `[Enter]`, `[Backspace]`, `[Delete]`, `[Up]`, `[Down]`, `[Left]`, `[Right]`, `[C-r]`, `[C-w]`, `[C-o]`, `[C-i]`, `[C-d]`, `[C-u]`, `[C-f]`, `[C-b]`, `[C-v]`, `[C-c]`, `[C-e]`, `[C-y]`.

Use the exported `SPECIAL_KEYS` constants to avoid typos:

```ts
import { SPECIAL_KEYS, explainSequence } from "vimsplain";

explainSequence(`ihello${SPECIAL_KEYS.ESCAPE}`);
// commands: [
//   { matched: "i",     explanation: "insert before cursor" },
//   { matched: "hello", explanation: 'type "hello"' },
//   { matched: "[Esc]", explanation: "exit insert mode" }
// ]
```

### `formatExplanation(result: ExplainResult): string`

Formats an `ExplainResult` as a human-readable multi-line string.

```ts
import { explainSequence, formatExplanation } from "vimsplain";

const result = explainSequence("ggdG");
console.log(formatExplanation(result));
// gg: go to start of file
// dG: delete to end of file
```

### `summarizeSequence(input: string): string`

Parses a sequence and returns a plain English summary joined by `", then "`.

```ts
import { summarizeSequence } from "vimsplain";

summarizeSequence("yyp");
// "yank line, then paste after cursor"
```

## Types

```ts
type ExplainedCommand = {
  matched: string;      // The matched keystroke(s)
  explanation: string;  // Human-readable explanation
};

type ExplainResult = {
  commands: ExplainedCommand[];
  remaining: string;    // Any unmatched trailing input
};

type VimMode =
  | "Normal"
  | "Insert"
  | "Visual"
  | "VisualLine"
  | "VisualBlock"
  | "Command"
  | "Search";

type ParsingContext = {
  remaining: string;
  commands: ExplainedCommand[];
  activeMode: VimMode;
  insertBuffer: string;
  exBuffer: string;
  searchBuffer: string;
  searchDirection: "/" | "?";
};

type CommandDefinition = {
  pattern: RegExp;
  description: string;
  isMotion: boolean;
  expectsMotion?: boolean;
};
```

## Constants

```ts
import {
  MODIFIER_KEY_MAP,
  SPECIAL_KEYS,
  VISUAL_G_OPERATORS,
  VISUAL_OPERATORS,
} from "vimsplain";

SPECIAL_KEYS.ESCAPE      // "[Esc]"
SPECIAL_KEYS.ENTER       // "[Enter]"
SPECIAL_KEYS.BACKSPACE   // "[Backspace]"
SPECIAL_KEYS.DELETE      // "[Delete]"
SPECIAL_KEYS.ARROW_UP    // "[Up]"
SPECIAL_KEYS.ARROW_DOWN  // "[Down]"
SPECIAL_KEYS.ARROW_LEFT  // "[Left]"
SPECIAL_KEYS.ARROW_RIGHT // "[Right]"
SPECIAL_KEYS.CTRL_R      // "[C-r]"
SPECIAL_KEYS.CTRL_W      // "[C-w]"
SPECIAL_KEYS.CTRL_O      // "[C-o]"
SPECIAL_KEYS.CTRL_I      // "[C-i]"
SPECIAL_KEYS.CTRL_D      // "[C-d]"
SPECIAL_KEYS.CTRL_U      // "[C-u]"
SPECIAL_KEYS.CTRL_F      // "[C-f]"
SPECIAL_KEYS.CTRL_B      // "[C-b]"
SPECIAL_KEYS.CTRL_V      // "[C-v]"
SPECIAL_KEYS.CTRL_C      // "[C-c]"
SPECIAL_KEYS.CTRL_E      // "[C-e]"
SPECIAL_KEYS.CTRL_Y      // "[C-y]"

// Modifier combination mapping
MODIFIER_KEY_MAP["ctrl+r"] // "[C-r]"

// Visual mode operator mappings (keystroke -> explanation)
VISUAL_OPERATORS.d    // "delete selection"
VISUAL_G_OPERATORS.c  // "toggle comment selection"
```

## Supported Commands

<!-- COMMANDS_TABLE_START -->

| Keystroke | Description |
|-----------|-------------|
| `N` | move $1 chars right |
| ` ` | move char right |
| `"_dd` | delete line (discard) |
| `"_dNw` | delete $1 word(s) (discard) |
| `"+yy` | yank line to system clipboard |
| `"+p` | paste from system clipboard after cursor |
| `"+P` | paste from system clipboard before cursor |
| `"ayy` | yank line into register '$1' |
| `"add` | delete line into register '$1' |
| `"ap` | paste from register '$1' after cursor |
| `"aP` | paste from register '$1' before cursor |
| `d$` | delete to end of line |
| `d0` | delete to start of line |
| `d^` | delete to first non-blank |
| `dgg` | delete to start of file |
| `dG` | delete to end of file |
| `Ndw` | delete $1 words forward |
| `dNw` | delete $1 word(s) forward |
| `Ndb` | delete $1 words backward |
| `dNb` | delete $1 word(s) backward |
| `Nde` | delete to end of $1 words |
| `dNe` | delete to end of $1 word(s) |
| `Ndj` | delete $1 lines down |
| `dNj` | delete $1 line(s) down |
| `Ndk` | delete $1 lines up |
| `dNk` | delete $1 line(s) up |
| `dfX` | delete through '$1' |
| `dFX` | delete back through '$1' |
| `dtX` | delete till '$1' |
| `dTX` | delete back till '$1' |
| `dd` | delete line |
| `Ndd` | delete $1 lines |
| `D` | delete to end of line |
| `c$` | change to end of line |
| `c0` | change to start of line |
| `c^` | change to first non-blank |
| `Ncw` | change $1 words forward |
| `cNw` | change $1 word(s) forward |
| `Ncb` | change $1 words backward |
| `cNb` | change $1 word(s) backward |
| `Nce` | change to end of $1 words |
| `cNe` | change to end of $1 word(s) |
| `cfX` | change through '$1' |
| `cFX` | change back through '$1' |
| `ctX` | change till '$1' |
| `cTX` | change back till '$1' |
| `Ncc` | change $1 lines |
| `cc` | change entire line |
| `NC` | change $1 lines to end of line |
| `C` | change to end of line |
| `NS` | substitute $1 lines |
| `S` | substitute entire line |
| `Ns` | substitute $1 characters and enter insert mode |
| `s` | substitute character and enter insert mode |
| `y$` | yank to end of line |
| `y0` | yank to start of line |
| `y^` | yank to first non-blank |
| `Nyw` | yank $1 words forward |
| `yNw` | yank $1 word(s) forward |
| `yfX` | yank through '$1' |
| `yFX` | yank back through '$1' |
| `ytX` | yank till '$1' |
| `yTX` | yank back till '$1' |
| `yy` | yank line |
| `Y` | yank line |
| `Nyy` | yank $1 lines |
| `Nciw` | change $1 inner words |
| `ciw` | change inner word |
| `Ncaw` | change $1 words (with space) |
| `caw` | change a word (with space) |
| `ci"` | change inside "" |
| `ca"` | change around "" |
| `ci'` | change inside '' |
| `ca'` | change around '' |
| `ci(` | change inside () |
| `ci)` | change inside () |
| `ca(` | change around () |
| `ca)` | change around () |
| `ci[` | change inside [] |
| `ci]` | change inside [] |
| `ca[` | change around [] |
| `ca]` | change around [] |
| `ci{` | change inside {} |
| `ci}` | change inside {} |
| `ca{` | change around {} |
| `ca}` | change around {} |
| `cit` | change inside tag |
| `cat` | change around tag |
| `cis` | change inside sentence |
| `cas` | change around sentence |
| `cip` | change inside paragraph |
| `cap` | change around paragraph |
| `Ndiw` | delete $1 inner words |
| `diw` | delete inner word |
| `Ndaw` | delete $1 words (with space) |
| `daw` | delete a word (with space) |
| `di"` | delete inside "" |
| `da"` | delete around "" |
| `di'` | delete inside '' |
| `da'` | delete around '' |
| `di(` | delete inside () |
| `di)` | delete inside () |
| `da(` | delete around () |
| `da)` | delete around () |
| `di[` | delete inside [] |
| `di]` | delete inside [] |
| `da[` | delete around [] |
| `da]` | delete around [] |
| `di{` | delete inside {} |
| `di}` | delete inside {} |
| `da{` | delete around {} |
| `da}` | delete around {} |
| `dit` | delete inside tag |
| `dat` | delete around tag |
| `dis` | delete inside sentence |
| `das` | delete around sentence |
| `dip` | delete inside paragraph |
| `dap` | delete around paragraph |
| `Nyiw` | yank $1 inner words |
| `yiw` | yank inner word |
| `Nyaw` | yank $1 words (with space) |
| `yaw` | yank a word (with space) |
| `yi"` | yank inside "" |
| `ya"` | yank around "" |
| `yi'` | yank inside '' |
| `ya'` | yank around '' |
| `yi(` | yank inside () |
| `yi)` | yank inside () |
| `ya(` | yank around () |
| `ya)` | yank around () |
| `yi[` | yank inside [] |
| `yi]` | yank inside [] |
| `ya[` | yank around [] |
| `ya]` | yank around [] |
| `yi{` | yank inside {} |
| `yi}` | yank inside {} |
| `ya{` | yank around {} |
| `ya}` | yank around {} |
| `yit` | yank inside tag |
| `yat` | yank around tag |
| `yis` | yank inside sentence |
| `yas` | yank around sentence |
| `yip` | yank inside paragraph |
| `yap` | yank around paragraph |
| `Nviw` | select $1 inner words |
| `viw` | select inner word |
| `Nvaw` | select $1 words (with space) |
| `vaw` | select a word (with space) |
| `vi"` | select inside "" |
| `va"` | select around "" |
| `vi'` | select inside '' |
| `va'` | select around '' |
| `vi(` | select inside () |
| `va(` | select around () |
| `vi)` | select inside () |
| `va)` | select around () |
| `vi[` | select inside [] |
| `va[` | select around [] |
| `vi]` | select inside [] |
| `va]` | select around [] |
| `vi{` | select inside {} |
| `va{` | select around {} |
| `vi}` | select inside {} |
| `va}` | select around {} |
| `vit` | select inside tag |
| `vat` | select around tag |
| `vis` | select inside sentence |
| `vas` | select around sentence |
| `vip` | select inside paragraph |
| `vap` | select around paragraph |
| `ci<` | change inside <> |
| `ci>` | change inside <> |
| `ca<` | change around <> |
| `ca>` | change around <> |
| `di<` | delete inside <> |
| `di>` | delete inside <> |
| `da<` | delete around <> |
| `da>` | delete around <> |
| `yi<` | yank inside <> |
| `yi>` | yank inside <> |
| `ya<` | yank around <> |
| `ya>` | yank around <> |
| `vi<` | select inside <> |
| `vi>` | select inside <> |
| `va<` | select around <> |
| `va>` | select around <> |
| `ci`` | change inside `` |
| `ca`` | change around `` |
| `di`` | delete inside `` |
| `da`` | delete around `` |
| `yi`` | yank inside `` |
| `ya`` | yank around `` |
| `vi`` | select inside `` |
| `va`` | select around `` |
| `fX` | find '$1' forward |
| `FX` | find '$1' backward |
| `tX` | till '$1' forward |
| `TX` | till '$1' backward |
| `;` | repeat last f/t/F/T |
| `,` | repeat last f/t/F/T reverse |
| `Nw` | move $1 words forward |
| `w` | move word forward |
| `NW` | move $1 WORDS forward |
| `W` | move WORD forward |
| `Nb` | move $1 words backward |
| `b` | move word backward |
| `NB` | move $1 WORDS backward |
| `B` | move WORD backward |
| `Ne` | move to end of $1 words |
| `e` | move to end of word |
| `NE` | move to end of $1 WORDS |
| `E` | move to end of WORD |
| `ge` | move to end of previous word |
| `gE` | move to end of previous WORD |
| `0` | move to start of line |
| `$` | move to end of line |
| `^` | move to first non-blank |
| `_` | move to first non-blank |
| `Nj` | move $1 lines down |
| `j` | move line down |
| `Nk` | move $1 lines up |
| `k` | move line up |
| `Nh` | move $1 chars left |
| `h` | move char left |
| `Nl` | move $1 chars right |
| `l` | move char right |
| `gg` | go to start of file |
| `Ngg` | go to line $1 |
| `G` | go to end of file |
| `NG` | go to line $1 |
| `{` | move paragraph backward |
| `}` | move paragraph forward |
| `(` | move sentence backward |
| `)` | move sentence forward |
| `N[C-d]` | scroll down $1 lines |
| `[C-d]` | scroll down (half page) |
| `N[C-u]` | scroll up $1 lines |
| `[C-u]` | scroll up (half page) |
| `N[C-f]` | scroll forward $1 pages |
| `[C-f]` | scroll forward (full page) |
| `N[C-b]` | scroll backward $1 pages |
| `[C-b]` | scroll backward (full page) |
| `[C-e]` | scroll window down one line |
| `[C-y]` | scroll window up one line |
| `[C-c]` | cancel / return to normal mode |
| `i` | insert before cursor |
| `I` | insert at start of line |
| `a` | append after cursor |
| `A` | append at end of line |
| `o` | open line below |
| `O` | open line above |
| `Nx` | delete $1 chars |
| `x` | delete char under cursor |
| `X` | delete char before cursor |
| `rX` | replace with '$1' |
| `R` | enter replace mode |
| `~` | toggle case |
| `J` | join lines |
| `gJ` | join lines (no space) |
| `u` | undo |
| `U` | undo line |
| `[C-r]` | redo |
| `p` | paste after cursor |
| `P` | paste before cursor |
| `\.` | repeat last change |
| `v` | enter visual mode |
| `V` | enter visual line mode |
| `[C-v]` | enter visual block mode |
| `mX` | set mark '$1' |
| `'X` | go to mark '$1' (line) |
| ``X` | go to mark '$1' (exact) |
| `qa` | start recording macro '$1' |
| `q` | stop recording macro |
| `@@` | replay last macro |
| `@a` | play macro '$1' |
| `n` | next search match |
| `N` | previous search match |
| `*` | search word under cursor forward |
| `#` | search word under cursor backward |
| `%` | go to matching bracket |
| `zO` | open all folds recursively |
| `zR` | open all folds |
| `zM` | close all folds |
| `zo` | open fold |
| `zc` | close fold |
| `za` | toggle fold |
| `z=` | suggest spelling corrections |
| `zg` | add word to dictionary |
| `zw` | mark word as incorrect |
| `]s` | next misspelling |
| `[s` | previous misspelling |
| `zz` | center cursor line |
| `zt` | scroll cursor to top |
| `zb` | scroll cursor to bottom |
| `guNw` | lowercase $1 word(s) |
| `gUNw` | uppercase $1 word(s) |
| `guu` | lowercase line |
| `gUU` | uppercase line |
| `g~~` | toggle case line |
| `gcc` | toggle comment line |
| `gcNw` | toggle comment $1 word(s) forward |
| `gcNj` | toggle comment $1 line(s) down |
| `gcNk` | toggle comment $1 line(s) up |
| `gciw` | toggle comment inner word |
| `gcaw` | toggle comment a word |
| `gci(` | toggle comment inside () |
| `gca(` | toggle comment around () |
| `gc` | toggle comment selection |
| `=ap` | auto-indent paragraph |
| `=G` | auto-indent to end of file |
| `=%` | auto-indent to matching bracket |
| `=Nj` | auto-indent $1 line(s) down |
| `>>` | indent line |
| `<<` | dedent line |
| `>Nj` | indent $1 line(s) down |
| `<Nj` | dedent $1 line(s) down |
| `[C-w]s` | split window horizontally |
| `[C-w]v` | split window vertically |
| `[C-w]h` | move to window left |
| `[C-w]j` | move to window below |
| `[C-w]k` | move to window above |
| `[C-w]l` | move to window right |
| `[C-w]q` | close window |
| `[C-o]` | jump back |
| `[C-i]` | jump forward |
| `[Esc]` | return to normal mode |
| `[Enter]` | execute/confirm |
| `[Backspace]` | delete char left |
| `[Delete]` | delete char under cursor |
| `[Up]` | move up |
| `[Down]` | move down |
| `[Left]` | move left |
| `[Right]` | move right |
| `d` | delete char under cursor |

<!-- COMMANDS_TABLE_END -->

### Visual Mode Operators

<!-- VISUAL_COMMANDS_TABLE_START -->

| Keystroke | Description |
|-----------|-------------|
| `d` | delete selection |
| `D` | delete selection |
| `c` | change selection |
| `C` | change selection |
| `y` | yank selection |
| `Y` | yank selection |
| `x` | delete selection |
| `X` | delete selection |
| `s` | change selection |
| `S` | change selection |
| `~` | toggle case of selection |
| `>` | indent selection |
| `<` | dedent selection |
| `=` | auto-indent selection |
| `J` | join selection |
| `p` | paste over selection |
| `P` | paste over selection |
| `gc` | toggle comment selection |
| `gu` | lowercase selection |
| `gU` | uppercase selection |
| `g~` | toggle case of selection |
| `gq` | format selection |

<!-- VISUAL_COMMANDS_TABLE_END -->

## Contributing

Issues and PRs welcome. The command definitions live in `src/handlers/normal.ts` (as a `NORMAL_COMMANDS` array) and `src/handlers/visual.ts` (as `VISUAL_OPERATORS`). Adding new normal commands is a one-liner:

```ts
{ pattern: /^gf/, description: "go to file under cursor", isMotion: false }
```

After adding, removing, or renaming entries, regenerate the Supported Commands tables above:

```bash
pnpm gen:commands
# or from repo root:
pnpm --filter vimsplain gen:commands
```

This rewrites the tables between their respective `<!-- ..._TABLE_START -->` and `<!-- ..._TABLE_END -->` markers.

### Testing & Verification

All contributions must pass type checks, unit tests, coverage thresholds (enforced as a required CI status check before merging), and mutation tests:

```bash
pnpm test          # Run tests in watch mode
pnpm test:run      # Run tests once
pnpm test:coverage # Run tests with coverage (thresholds: >=90% lines & functions, >=80% branches)
pnpm test:mutate   # Run Stryker mutation tests
pnpm typecheck     # Type check (tsc --noEmit)
pnpm build         # Build dist/ with tsdown
```

From the monorepo root:

```bash
pnpm --filter vimsplain test:run
pnpm --filter vimsplain test:coverage
pnpm --filter vimsplain test:mutate   # or: pnpm test:mutate:vimsplain
pnpm --filter vimsplain build
pnpm --filter vimsplain typecheck
```

## Publishing a new version

This package is published from the [oller/vimgym](https://github.com/oller/vimgym) monorepo using [Changesets](https://github.com/changesets/changesets) and GitHub Actions.

To release a new version:

**1. Create a changeset** after making your changes to `packages/vimsplain/`:

```bash
pnpm changeset
```

Select `vimsplain`, choose the bump type (`patch` / `minor` / `major`), and write a short summary. Commit the generated `.changeset/*.md` file alongside your code changes.

**2. Open a PR and merge to `main`.** The Changesets bot will comment indicating a version bump is pending.

**3. The bot opens a "Version Packages" PR** that bumps `package.json`, updates `CHANGELOG.md`, and removes the consumed changeset file.

**4. Merge the "Version Packages" PR.** GitHub Actions publishes to npm automatically via OIDC trusted publishing - no tokens required.

You only need to run `pnpm changeset` when the `packages/vimsplain/` source changes. Changes to the vimgym app itself don't require a changeset.

## Acknowledgements

Inspired by [pafcu/vimsplain](https://github.com/pafcu/vimsplain), a Python script that parses Vim keystroke sequences using Vim's official `index.txt` help file.

## License

MIT
